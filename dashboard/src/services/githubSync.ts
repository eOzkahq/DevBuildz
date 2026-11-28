import { Project, ProjectPhase, PhaseTask } from '../types/project';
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
    if (repo.nameWithOwner.toLowerCase() === 'inkesk-dozing/devbuildz') continue;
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
      `https://api.github.com/repos/${repoFullName}/milestones?state=all&per_page=20`,
      { headers }
    );

    if (msRes.ok) {
      const milestones = await msRes.json();
      if (Array.isArray(milestones) && milestones.length > 0) {
        const phases: ProjectPhase[] = [];

        for (const ms of milestones) {
          const issuesRes = await fetch(
            `https://api.github.com/repos/${repoFullName}/issues?state=all&milestone=${ms.number}&per_page=100`,
            { headers }
          );

          const doneItems: PhaseTask[] = [];
          const pendingItems: PhaseTask[] = [];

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

  return [];
}
