import { Project, ProjectPhase, PhaseTask, RepoTreeItem } from '../types/project';
import { base64ToUtf8, utf8ToBase64 } from './github';
import { parsePhasesFromMarkdown, computeMvpProgress } from './mvpParser';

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
    if (repo.nameWithOwner.toLowerCase() === 'eozkahq/devbuildz') continue;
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
  token: string | undefined,
  repoFullName: string
): Promise<ProjectPhase[]> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github.v3+json'
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  // 1. Try GitHub Milestones + Issues
  try {
    const msRes = await fetch(
      `https://api.github.com/repos/${repoFullName}/milestones?state=all&per_page=100`,
      { headers }
    );

    if (msRes.ok) {
      const milestones = await msRes.json();
      if (Array.isArray(milestones) && milestones.length > 0) {
        const phases: ProjectPhase[] = await Promise.all(
          milestones.map(async (ms: any): Promise<ProjectPhase> => {
            const doneItems: PhaseTask[] = [];
            const pendingItems: PhaseTask[] = [];
            const msClosed = typeof ms.closed_issues === 'number' ? ms.closed_issues : 0;
            const msOpen = typeof ms.open_issues === 'number' ? ms.open_issues : 0;
            const msTotal = msClosed + msOpen;

            if (msTotal > 0) {
              try {
                const issuesRes = await fetch(
                  `https://api.github.com/repos/${repoFullName}/issues?state=all&milestone=${ms.number}&per_page=100`,
                  { headers }
                );
                if (issuesRes.ok) {
                  const issues = await issuesRes.json();
                  for (const iss of issues) {
                    if (iss.pull_request) continue;
                    const task: PhaseTask = {
                      id: `gh-${iss.number}`,
                      title: `#${iss.number} ${iss.title}`,
                      completed: iss.state === 'closed',
                      url: iss.html_url,
                      source: 'issue'
                    };
                    if (task.completed) doneItems.push(task);
                    else pendingItems.push(task);
                  }
                }
              } catch {
                // Fall back to milestone counts below
              }
            }

            const totalItems = doneItems.length + pendingItems.length;
            const progress = totalItems > 0
              ? Math.round((doneItems.length / totalItems) * 100)
              : msTotal > 0
              ? Math.round((msClosed / msTotal) * 100)
              : ms.state === 'closed' ? 100 : 0;

            const status: ProjectPhase['status'] =
              ms.state === 'closed' || (msTotal > 0 && progress === 100)
                ? 'completed'
                : progress > 0
                ? 'in_progress'
                : 'pending';

            return {
              name: ms.title,
              isMvp: /mvp|phase\s*1|milestone\s*1|core/i.test(ms.title),
              status,
              progress,
              doneItems,
              pendingItems,
              milestoneNumber: ms.number,
              url: ms.html_url
            };
          })
        );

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
 * Fetches the README.md content of a GitHub repository.
 */
export async function fetchRepoReadme(
  repoFullName: string,
  token?: string
): Promise<string | null> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github.v3+json'
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const res = await fetch(`https://api.github.com/repos/${repoFullName}/readme`, { headers });
    if (!res.ok) return null;
    const data = await res.json();
    if (data.content) {
      return base64ToUtf8(data.content.replace(/\n/g, ''));
    }
  } catch {
    // Ignore README fetch error
  }
  return null;
}

/**
 * Fetches directory contents (files & folders) from a GitHub repository.
 */
export async function fetchRepoDirectory(
  repoFullName: string,
  dirPath: string = '',
  token?: string
): Promise<RepoTreeItem[]> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github.v3+json'
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const cleanPath = dirPath.replace(/^\/+|\/+$/g, '');
  const url = cleanPath
    ? `https://api.github.com/repos/${repoFullName}/contents/${cleanPath}`
    : `https://api.github.com/repos/${repoFullName}/contents`;

  try {
    const res = await fetch(url, { headers });
    if (!res.ok) return [];
    const data = await res.json();
    if (!Array.isArray(data)) return [];

    return data
      .map((item: any): RepoTreeItem => ({
        name: item.name,
        path: item.path,
        type: item.type === 'dir' ? 'dir' : 'file',
        size: typeof item.size === 'number' ? item.size : undefined,
        htmlUrl: item.html_url
      }))
      .sort((a, b) => {
        if (a.type !== b.type) return a.type === 'dir' ? -1 : 1;
        return a.name.localeCompare(b.name);
      });
  } catch {
    return [];
  }
}

/**
 * Fetches a single text file's content from a GitHub repository.
 */
export async function fetchRepoFileContent(
  repoFullName: string,
  filePath: string,
  token?: string
): Promise<string> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github.v3+json'
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`https://api.github.com/repos/${repoFullName}/contents/${filePath}`, { headers });
  if (!res.ok) {
    throw new Error(`Failed to load ${filePath} (HTTP ${res.status}).`);
  }
  const data = await res.json();
  if (data.content) {
    return base64ToUtf8(data.content.replace(/\n/g, ''));
  }
  if (data.download_url) {
    const rawRes = await fetch(data.download_url);
    if (rawRes.ok) return await rawRes.text();
  }
  return '';
}

/**
 * Syncs phases, MVP progress, README, root files, and commit timestamp for a single project with a linkedRepo.
 */
export async function syncSingleProjectFromRepo(
  project: Project,
  token?: string,
  options?: { preserveCustomReadme?: boolean }
): Promise<Project> {
  if (!project.linkedRepo) return project;

  const headers: Record<string, string> = {
    Accept: 'application/vnd.github.v3+json'
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  let repoUrl = project.repoUrl || `https://github.com/${project.linkedRepo}`;
  let lastCommitAt = project.lastCommitAt;

  try {
    const repoRes = await fetch(`https://api.github.com/repos/${project.linkedRepo}`, { headers });
    if (repoRes.ok) {
      const repoData = await repoRes.json();
      repoUrl = repoData.html_url || repoUrl;
      lastCommitAt = repoData.pushed_at || lastCommitAt;
    }
  } catch {
    // Ignore repo metadata error
  }

  const [phases, repoReadme, repoFiles] = await Promise.all([
    fetchRepoPhases(token, project.linkedRepo),
    fetchRepoReadme(project.linkedRepo, token),
    fetchRepoDirectory(project.linkedRepo, '', token)
  ]);

  const mvpProgress = computeMvpProgress(phases);
  const nowIso = new Date().toISOString();

  const derivedStatus =
    mvpProgress === 100
      ? 'Completed'
      : (mvpProgress !== undefined && mvpProgress > 0) || phases.length > 0
      ? 'In Progress'
      : project.status;

  const isPlaceholderReadme =
    !project.readme ||
    project.readme.includes('This folder documents an idea and concept only.');

  const resolvedReadme =
    options?.preserveCustomReadme && !isPlaceholderReadme
      ? project.readme
      : repoReadme || project.readme;

  return {
    ...project,
    repoUrl,
    repoFiles: repoFiles.length > 0 ? repoFiles : project.repoFiles,
    readme: resolvedReadme,
    lastSyncedAt: nowIso,
    lastCommitAt,
    phases: phases.length > 0 ? phases : project.phases,
    mvpProgress: mvpProgress ?? project.mvpProgress,
    progress: mvpProgress ?? project.progress ?? 0,
    status: derivedStatus
  };
}

/**
 * Scans the authenticated user's GitHub account, matches repos to DevBuildz projects,
 * and computes phase-wise MVP progress for every linked project.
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
  const nowIso = new Date().toISOString();
  const updatedProjects: Project[] = [];

  for (const project of projects) {
    let linkedRepo = project.linkedRepo;
    let repoUrl = project.repoUrl;

    if (!linkedRepo) {
      const match = suggestMatchingRepo(project, repos);
      if (match && match.score >= 75) {
        linkedRepo = match.repo.nameWithOwner;
        repoUrl = match.repo.url;
        matchedCount += 1;
      }
    }

    if (linkedRepo) {
      const repoInfo = repoMap.get(linkedRepo.toLowerCase());
      onProgress?.(`Syncing ${linkedRepo}...`);
      const phases = await fetchRepoPhases(token, linkedRepo);
      const mvpProgress = computeMvpProgress(phases);
      syncedCount += 1;

      const derivedStatus =
        mvpProgress === 100
          ? 'Completed'
          : (mvpProgress !== undefined && mvpProgress > 0) || phases.length > 0
          ? 'In Progress'
          : project.status;

      updatedProjects.push({
        ...project,
        linkedRepo,
        repoUrl: repoUrl || repoInfo?.url || `https://github.com/${linkedRepo}`,
        lastSyncedAt: nowIso,
        lastCommitAt: repoInfo?.pushedAt || project.lastCommitAt,
        phases: phases.length > 0 ? phases : project.phases,
        mvpProgress: mvpProgress ?? project.mvpProgress,
        progress: mvpProgress ?? project.progress ?? 0,
        status: derivedStatus
      });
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
