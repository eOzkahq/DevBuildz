import { Project, ProjectPhase, PhaseTask } from '../types/project';
import { base64ToUtf8, utf8ToBase64 } from './github';
import { parsePhasesFromMarkdown, computeMvpProgress } from './mvpParser';

function computeOverallProgressLocal(phases: ProjectPhase[]): number | undefined {
  if (!phases || phases.length === 0) return undefined;
  let totalDone = 0;
  let totalTasks = 0;
  for (const phase of phases) {
    totalDone += phase.doneItems.length;
    totalTasks += phase.doneItems.length + phase.pendingItems.length;
  }
  if (totalTasks === 0) {
    return Math.round(phases.reduce((acc, p) => acc + p.progress, 0) / phases.length);
  }
  return Math.round((totalDone / totalTasks) * 100);
}

export interface GitHubRepoSummary {
  nameWithOwner: string;
  name: string;
  description: string | null;
  url: string;
  pushedAt: string;
  isPrivate: boolean;
  topics: string[];
  hasMilestones: boolean;
}

export interface SyncAccountResult {
  updatedProjects: Project[];
  repos: GitHubRepoSummary[];
  matchedCount: number;
  syncedCount: number;
  rateLimitRemaining?: number;
}

const GRAPHQL_QUERY = `
query ViewerRepos($cursor: String) {
  rateLimit {
    remaining
  }
  viewer {
    repositories(
      first: 100
      after: $cursor
      affiliations: [OWNER, COLLABORATOR, ORGANIZATION_MEMBER]
      orderBy: { field: PUSHED_AT, direction: DESC }
    ) {
      pageInfo {
        hasNextPage
        endCursor
      }
      nodes {
        nameWithOwner
        name
        description
        url
        pushedAt
        isPrivate
        repositoryTopics(first: 10) {
          nodes {
            topic {
              name
            }
          }
        }
        milestones(first: 5) {
          totalCount
        }
      }
    }
  }
}
`;

function normalizeSlug(str: string): string {
  return str
    .toLowerCase()
    .replace(/^\d+-/, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/**
 * Fetches all accessible repositories for the authenticated GitHub user via GraphQL.
 */
export async function fetchUserRepositories(token: string): Promise<{
  repos: GitHubRepoSummary[];
  rateLimitRemaining?: number;
}> {
  const repos: GitHubRepoSummary[] = [];
  let cursor: string | null = null;
  let hasNextPage = true;
  let rateLimitRemaining: number | undefined;
  let pageCount = 0;

  while (hasNextPage && pageCount < 3) {
    pageCount += 1;
    const res = await fetch('https://api.github.com/graphql', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      body: JSON.stringify({
        query: GRAPHQL_QUERY,
        variables: { cursor }
      })
    });

    if (!res.ok) {
      throw new Error(`GitHub GraphQL error (${res.status}). Ensure your OAuth token has 'repo' and 'read:user' scopes.`);
    }

    const json = await res.json();
    if (json.errors && json.errors.length > 0) {
      throw new Error(json.errors[0].message || 'GitHub GraphQL query failed.');
    }

    rateLimitRemaining = json.data?.rateLimit?.remaining;
    const repoConn = json.data?.viewer?.repositories;
    const nodes = repoConn?.nodes || [];

    for (const node of nodes) {
      if (!node) continue;
      repos.push({
        nameWithOwner: node.nameWithOwner,
        name: node.name,
        description: node.description || null,
        url: node.url,
        pushedAt: node.pushedAt,
        isPrivate: Boolean(node.isPrivate),
        topics: (node.repositoryTopics?.nodes || [])
          .map((t: any) => t?.topic?.name)
          .filter(Boolean),
        hasMilestones: (node.milestones?.totalCount || 0) > 0
      });
    }

    hasNextPage = Boolean(repoConn?.pageInfo?.hasNextPage);
    cursor = repoConn?.pageInfo?.endCursor || null;
  }

  return { repos, rateLimitRemaining };
}

/**
 * Fuzzy-matches a DevBuildz catalog project against a list of GitHub repositories.
 */
export function suggestMatchingRepo(
  project: Project,
  repos: GitHubRepoSummary[]
): { repo: GitHubRepoSummary; score: number } | null {
  const folderSlug = normalizeSlug(project.folder);
  const nameSlug = normalizeSlug(project.name);
  const folderCompact = folderSlug.replace(/\s+/g, '');
  const nameCompact = nameSlug.replace(/\s+/g, '');

  let best: { repo: GitHubRepoSummary; score: number } | null = null;

  for (const repo of repos) {
    const repoSlug = normalizeSlug(repo.name);
    const repoCompact = repoSlug.replace(/\s+/g, '');

    let score = 0;
    if (repoCompact === folderCompact || repoCompact === nameCompact) {
      score = 100;
    } else if (
      (folderCompact.length >= 4 && repoCompact.includes(folderCompact)) ||
      (nameCompact.length >= 4 && repoCompact.includes(nameCompact))
    ) {
      score = 75;
    } else {
      const projectWords = new Set([...folderSlug.split(' '), ...nameSlug.split(' ')].filter(w => w.length >= 3));
      const repoWords = repoSlug.split(' ').filter(w => w.length >= 3);
      const overlap = repoWords.filter(w => projectWords.has(w)).length;
      if (overlap > 0 && projectWords.size > 0) {
        score = Math.round((overlap / projectWords.size) * 65);
      }
    }

    if (score >= 60 && (!best || score > best.score)) {
      best = { repo, score };
    }
  }

  return best;
}

/**
 * Extracts phase-wise MVP progress from a linked repository's Milestones & Issues,
 * falling back to MVP.md / ROADMAP.md / README.md checklists.
 */
export async function fetchRepoPhases(
  token: string,
  repoFullName: string
): Promise<ProjectPhase[]> {
  const headers = {
    Accept: 'application/vnd.github.v3+json',
    Authorization: `Bearer ${token}`
  };

  // 1. Try GitHub Milestones + Issues
  try {
    const msRes = await fetch(
      `https://api.github.com/repos/${repoFullName}/milestones?state=all&per_page=100`,
      { headers }
    );

    if (msRes.ok) {
      const rawMilestones = await msRes.json();
      const milestones = Array.isArray(rawMilestones)
        ? [...rawMilestones].sort((a, b) => a.title.localeCompare(b.title, undefined, { numeric: true }))
        : [];
      if (milestones.length > 0) {
        const phases: ProjectPhase[] = [];

        for (const ms of milestones) {
          const issuesRes = await fetch(
            `https://api.github.com/repos/${repoFullName}/issues?state=all&milestone=${ms.number}&per_page=100`,
            { headers }
          );

          const doneItems: PhaseTask[] = [];
          const pendingItems: PhaseTask[] = [];
          const pullRequests: PhaseTask[] = [];

          if (issuesRes.ok) {
            const issues = await issuesRes.json();
            for (const iss of issues) {
              const isPr = Boolean(iss.pull_request);
              const isMerged = Boolean(iss.pull_request?.merged_at);
              const rawBody = typeof iss.body === 'string' ? iss.body.trim() : '';
              const trimmedBody = rawBody.length > 600 ? `${rawBody.slice(0, 600)}...` : rawBody;
              const labels = Array.isArray(iss.labels)
                ? iss.labels.map((l: any) => (typeof l === 'string' ? l : l?.name)).filter(Boolean)
                : [];

              const task: PhaseTask = {
                id: `${isPr ? 'pr' : 'gh'}-${iss.number}`,
                title: `#${iss.number} ${iss.title}`,
                completed: iss.state === 'closed' || isMerged,
                url: iss.html_url,
                source: 'issue',
                kind: isPr ? 'pr' : 'issue',
                number: iss.number,
                state: isMerged ? 'merged' : (iss.state === 'closed' ? 'closed' : 'open'),
                body: trimmedBody || undefined,
                author: iss.user?.login || undefined,
                labels,
                createdAt: iss.created_at || undefined,
                updatedAt: iss.updated_at || undefined
              };

              if (isPr) {
                pullRequests.push(task);
              } else if (task.completed) {
                doneItems.push(task);
              } else {
                pendingItems.push(task);
              }
            }

            // Link PRs to issues when PR body/title references #<issueNumber>
            if (pullRequests.length > 0) {
              const allIssues = [...doneItems, ...pendingItems];
              for (const pr of pullRequests) {
                const haystack = `${pr.title} ${pr.body || ''}`;
                for (const issueItem of allIssues) {
                  if (issueItem.number && new RegExp(`#${issueItem.number}\\b`).test(haystack)) {
                    issueItem.linkedPrs = issueItem.linkedPrs || [];
                    issueItem.linkedPrs.push(pr);
                  }
                }
              }
            }
          }

          const total = doneItems.length + pendingItems.length;
          const progress = total > 0
            ? Math.round((doneItems.length / total) * 100)
            : ms.state === 'closed' ? 100 : 0;

          const status: ProjectPhase['status'] =
            ms.state === 'closed' || progress === 100
              ? 'completed'
              : progress > 0
              ? 'in_progress'
              : 'pending';

          phases.push({
            name: ms.title,
            isMvp: /mvp|phase\s*1|milestone\s*1|core/i.test(ms.title),
            status,
            progress,
            doneItems,
            pendingItems,
            pullRequests,
            milestoneNumber: ms.number,
            url: ms.html_url
          });
        }

        if (phases.length > 0) {
          return phases;
        }
      }
    }
  } catch {
    // Fall through to Markdown fallback
  }

  // 2. Fallback: parse MVP.md -> ROADMAP.md -> README.md
  const candidates = ['MVP.md', 'ROADMAP.md', 'README.md'];
  for (const filePath of candidates) {
    try {
      const fileRes = await fetch(
        `https://api.github.com/repos/${repoFullName}/contents/${filePath}`,
        { headers }
      );
      if (fileRes.ok) {
        const data = await fileRes.json();
        const markdown = data.content ? base64ToUtf8(data.content.replace(/\n/g, '')) : '';
        const parsed = parsePhasesFromMarkdown(markdown, `https://github.com/${repoFullName}/blob/main/${filePath}`);
        if (parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // Try next file
    }
  }

  return [];
}

/**
 * Fetches repository metadata and README.md content from GitHub.
 */
export async function fetchRepoDetailsAndReadme(
  token: string,
  repoFullName: string
): Promise<{
  htmlUrl: string;
  description: string | null;
  pushedAt: string | null;
  readme: string | null;
}> {
  const headers = {
    Accept: 'application/vnd.github.v3+json',
    Authorization: `Bearer ${token}`
  };

  let htmlUrl = `https://github.com/${repoFullName}`;
  let description: string | null = null;
  let pushedAt: string | null = null;
  let readme: string | null = null;

  try {
    const repoRes = await fetch(`https://api.github.com/repos/${repoFullName}`, { headers, cache: 'no-store' });
    if (repoRes.ok) {
      const repoData = await repoRes.json();
      htmlUrl = repoData.html_url || htmlUrl;
      description = repoData.description || null;
      pushedAt = repoData.pushed_at || null;
    }
  } catch {}

  try {
    const readmeRes = await fetch(`https://api.github.com/repos/${repoFullName}/readme`, { headers, cache: 'no-store' });
    if (readmeRes.ok) {
      const readmeData = await readmeRes.json();
      if (readmeData.content) {
        readme = base64ToUtf8(readmeData.content.replace(/\n/g, ''));
      }
    }
  } catch {}

  return { htmlUrl, description, pushedAt, readme };
}

/**
 * Syncs a single project with its linked GitHub repository (README, metadata, milestones/phases).
 */
export async function syncSingleProjectWithRepo(
  project: Project,
  token: string,
  repoFullName: string
): Promise<Project> {
  const [details, phases] = await Promise.all([
    fetchRepoDetailsAndReadme(token, repoFullName),
    fetchRepoPhases(token, repoFullName)
  ]);

  const overallProgress = computeOverallProgressLocal(phases);
  const mvpProgress = computeMvpProgress(phases);
  const derivedStatus =
    overallProgress === 100
      ? 'Completed'
      : (overallProgress !== undefined && overallProgress > 0) || phases.length > 0
      ? 'In Progress'
      : project.status;

  return {
    ...project,
    linkedRepo: repoFullName,
    repoUrl: details.htmlUrl,
    description: project.description || details.description || project.description,
    readme: details.readme ?? project.readme,
    lastSyncedAt: new Date().toISOString(),
    lastCommitAt: details.pushedAt || project.lastCommitAt,
    phases: phases.length > 0 ? phases : project.phases,
    mvpProgress: mvpProgress ?? project.mvpProgress,
    progress: overallProgress ?? project.progress ?? 0,
    status: derivedStatus
  };
}

/**
 * Scans the authenticated user's GitHub account, matches repos to DevBuildz projects,
 * and computes phase-wise MVP progress + README for every linked project.
 */
export async function syncProjectsWithGitHubAccount(
  projects: Project[],
  token: string,
  onProgress?: (msg: string) => void
): Promise<SyncAccountResult> {
  onProgress?.('Scanning GitHub account repositories...');
  const { repos, rateLimitRemaining } = await fetchUserRepositories(token);
  const repoMap = new Map(repos.map(r => [r.nameWithOwner.toLowerCase(), r]));

  let matchedCount = 0;
  let syncedCount = 0;
  const updatedProjects: Project[] = [];

  for (const project of projects) {
    let linkedRepo = project.linkedRepo;

    if (!linkedRepo) {
      const match = suggestMatchingRepo(project, repos);
      if (match && match.score >= 75) {
        linkedRepo = match.repo.nameWithOwner;
        matchedCount += 1;
      }
    }

    if (linkedRepo) {
      const repoInfo = repoMap.get(linkedRepo.toLowerCase());
      onProgress?.(`Syncing ${linkedRepo}...`);
      const syncedProj = await syncSingleProjectWithRepo(project, token, linkedRepo);
      if (repoInfo?.pushedAt && !syncedProj.lastCommitAt) {
        syncedProj.lastCommitAt = repoInfo.pushedAt;
      }
      syncedCount += 1;
      updatedProjects.push(syncedProj);
    } else {
      updatedProjects.push(project);
    }
  }

  return {
    updatedProjects,
    repos,
    matchedCount,
    syncedCount,
    rateLimitRemaining
  };
}

/**
 * Creates a new GitHub repository on the user's account with an initial MVP milestone and README.
 */
export async function createKickoffRepoForProject(
  token: string,
  project: Project
): Promise<{ linkedRepo: string; repoUrl: string; phases: ProjectPhase[] }> {
  const repoSlug = project.folder.replace(/^\d+-/, '') || `project-${project.number}`;
  const headers = {
    Accept: 'application/vnd.github.v3+json',
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json'
  };

  const createRes = await fetch('https://api.github.com/user/repos', {
    method: 'POST',
    headers,
    body: JSON.stringify({
      name: repoSlug,
      description: project.description || project.name,
      private: false,
      auto_init: false
    })
  });

  if (!createRes.ok) {
    const err = await createRes.json().catch(() => ({}));
    throw new Error(err.message || `Failed to create repository (${createRes.status}).`);
  }

  const repoData = await createRes.json();
  const fullName: string = repoData.full_name;
  const htmlUrl: string = repoData.html_url;

  // Create starter README.md
  const starterReadme = project.readme || `# ${project.name}\n\n${project.description}\n\n## Phase 1: MVP\n- [ ] Core architecture setup\n- [ ] Initial MVP implementation\n`;
  await fetch(`https://api.github.com/repos/${fullName}/contents/README.md`, {
    method: 'PUT',
    headers,
    body: JSON.stringify({
      message: `chore: initialize ${project.name} from DevBuildz`,
      content: utf8ToBase64(starterReadme)
    })
  });

  // Create Phase 1: MVP milestone
  let phases: ProjectPhase[] = [];
  const msRes = await fetch(`https://api.github.com/repos/${fullName}/milestones`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      title: 'Phase 1: MVP',
      description: `Initial MVP milestone for ${project.name}`
    })
  });

  if (msRes.ok) {
    const ms = await msRes.json();
    phases = [
      {
        name: ms.title,
        isMvp: true,
        status: 'pending',
        progress: 0,
        doneItems: [],
        pendingItems: [],
        milestoneNumber: ms.number,
        url: ms.html_url
      }
    ];
  }

  return { linkedRepo: fullName, repoUrl: htmlUrl, phases };
}
