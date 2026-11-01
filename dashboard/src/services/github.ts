import { Project, Ecosystem } from '../types/project';

const REPO_OWNER = 'Inkesk-Dozing';
const REPO_NAME = 'DevBuildz';
const DEFAULT_BRANCH = 'main';
const STORAGE_KEY = 'devbuildz_gh_token';

// In-memory authentication state
let activeToken: string | null = null;
let activeUser: { login: string; avatar_url?: string } | null = null;

// Base64 UTF-8 helpers (browser safe)
export function utf8ToBase64(str: string): string {
  return window.btoa(unescape(encodeURIComponent(str)));
}

export function base64ToUtf8(str: string): string {
  return decodeURIComponent(escape(window.atob(str)));
}

/**
 * Initializes authentication by checking localStorage first, then local backend if present.
 */
export async function initGitHubSession(): Promise<{
  authenticated: boolean;
  username: string | null;
  avatarUrl?: string;
  token?: string | null;
}> {
  // 1. Check browser localStorage for saved token
  try {
    const savedToken = localStorage.getItem(STORAGE_KEY);
    if (savedToken && savedToken.trim()) {
      const cleanToken = savedToken.trim();
      const userRes = await fetch('https://api.github.com/user', {
        headers: {
          Accept: 'application/vnd.github.v3+json',
          Authorization: `Bearer ${cleanToken}`
        }
      });

      if (userRes.ok) {
        const userData = await userRes.json();
        activeToken = cleanToken;
        activeUser = { login: userData.login, avatar_url: userData.avatar_url };
        return {
          authenticated: true,
          username: userData.login,
          avatarUrl: userData.avatar_url,
          token: cleanToken
        };
      } else {
        // Token was revoked or invalid, remove stale entry
        localStorage.removeItem(STORAGE_KEY);
      }
    }
  } catch {
    // LocalStorage or network error
  }

  // 2. Check local dev backend (.env.local) if running locally
  try {
    const res = await fetch('./api/github/session').catch(() => fetch('/api/github/session'));
    if (res && res.ok) {
      const data = await res.json();
      if (data.authenticated && data.username) {
        activeUser = { login: data.username, avatar_url: data.avatarUrl };
        return {
          authenticated: true,
          username: data.username,
          avatarUrl: data.avatarUrl,
          token: null
        };
      }
    }
  } catch {
    // Static hosting (GitHub Pages) without local backend
  }

  activeToken = null;
  activeUser = null;
  return {
    authenticated: false,
    username: null
  };
}

/**
 * Verifies a GitHub Personal Access Token against the GitHub API and stores it.
 */
export async function verifyAndSetGitHubToken(
  token: string,
  remember: boolean = true
): Promise<{ login: string; avatar_url?: string }> {
  const cleanToken = token.trim();
  if (!cleanToken) {
    throw new Error('Please provide a valid GitHub Personal Access Token.');
  }

  // 1. Verify user identity
  const userRes = await fetch('https://api.github.com/user', {
    headers: {
      Accept: 'application/vnd.github.v3+json',
      Authorization: `Bearer ${cleanToken}`
    }
  });

  if (!userRes.ok) {
    if (userRes.status === 401) {
      throw new Error('Invalid token: GitHub rejected this Personal Access Token (401 Unauthorized).');
    }
    throw new Error(`GitHub authentication error (${userRes.status}).`);
  }

  const userData = await userRes.json();

  // 2. Verify repository write access
  const repoRes = await fetch(`https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}`, {
    headers: {
      Accept: 'application/vnd.github.v3+json',
      Authorization: `Bearer ${cleanToken}`
    }
  });

  if (!repoRes.ok) {
    throw new Error(`Access check failed (${repoRes.status}): This token cannot access ${REPO_OWNER}/${REPO_NAME}.`);
  }

  // Save token
  activeToken = cleanToken;
  activeUser = { login: userData.login, avatar_url: userData.avatar_url };

  if (remember) {
    try {
      localStorage.setItem(STORAGE_KEY, cleanToken);
    } catch {}
  }

  return activeUser;
}

/**
 * Disconnects the GitHub session and clears stored tokens.
 */
export function clearGitHubSession(): void {
  activeToken = null;
  activeUser = null;
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {}
}

/**
 * Returns current GitHub authentication state.
 */
export function getGitHubSession(): {
  authenticated: boolean;
  token: string | null;
  username: string | null;
  avatarUrl?: string;
} {
  return {
    authenticated: Boolean(activeToken || activeUser),
    token: activeToken,
    username: activeUser?.login || null,
    avatarUrl: activeUser?.avatar_url
  };
}

interface GitHubFileResponse {
  content: string;
  sha: string;
  path: string;
}

/**
 * Fetches a file from GitHub repository with cache-busting to ensure 100% fresh data.
 */
export async function getFileFromRepo(path: string): Promise<GitHubFileResponse> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github.v3+json'
  };
  if (activeToken) {
    headers['Authorization'] = `Bearer ${activeToken}`;
  }

  // 1. Try GitHub Contents API directly
  try {
    const res = await fetch(
      `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/contents/${path}?ref=${DEFAULT_BRANCH}&t=${Date.now()}`,
      { headers, cache: 'no-store' }
    );

    if (res.ok) {
      const data = await res.json();
      const rawContent = data.content ? base64ToUtf8(data.content.replace(/\n/g, '')) : '';
      return {
        content: rawContent,
        sha: data.sha,
        path: data.path
      };
    }
  } catch (err) {
    console.warn(`[Sync] Failed fetching ${path} from GitHub API:`, err);
  }

  // 2. Try raw.githubusercontent.com fallback with cache-busting
  try {
    const rawRes = await fetch(
      `https://raw.githubusercontent.com/${REPO_OWNER}/${REPO_NAME}/${DEFAULT_BRANCH}/${path}?t=${Date.now()}`,
      { cache: 'no-store' }
    );
    if (rawRes.ok) {
      const text = await rawRes.text();
      return {
        content: text,
        sha: '',
        path
      };
    }
  } catch {}

  throw new Error(`Failed to load ${path} from repository.`);
}

/**
 * Commits a file update directly to GitHub repository.
 * Automatically resolves the existing file's SHA if not provided.
 */
export async function putFileToRepo(
  path: string,
  content: string,
  commitMessage: string,
  sha?: string
): Promise<void> {
  // If local server is running with .env.local, use it
  if (!activeToken) {
    try {
      const localRes = await fetch('./api/github/file', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path, content, message: commitMessage, sha })
      });
      if (localRes.ok) {
        return;
      }
    } catch {}

    throw new Error('GitHub token not connected. Click "Connect GitHub" in the top bar to save changes.');
  }

  // 1. Resolve current file SHA from GitHub if not provided
  let currentSha = sha;
  if (!currentSha) {
    try {
      const getRes = await fetch(
        `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/contents/${path}?ref=${DEFAULT_BRANCH}&t=${Date.now()}`,
        {
          headers: {
            Accept: 'application/vnd.github.v3+json',
            Authorization: `Bearer ${activeToken}`
          },
          cache: 'no-store'
        }
      );
      if (getRes.ok) {
        const data = await getRes.json();
        if (data.sha) {
          currentSha = data.sha;
        }
      }
    } catch {
      // New file creation
    }
  }

  // 2. Commit update to GitHub API
  const base64Content = utf8ToBase64(content);
  const body: Record<string, any> = {
    message: commitMessage,
    content: base64Content,
    branch: DEFAULT_BRANCH
  };
  if (currentSha) {
    body['sha'] = currentSha;
  }

  const putRes = await fetch(
    `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/contents/${path}`,
    {
      method: 'PUT',
      headers: {
        Accept: 'application/vnd.github.v3+json',
        Authorization: `Bearer ${activeToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body)
    }
  );

  if (!putRes.ok) {
    const errorData = await putRes.json().catch(() => ({}));
    throw new Error(errorData.message || `Failed to commit ${path} to GitHub (HTTP ${putRes.status}).`);
  }

  // Optional: Also mirror locally if local server is active
  try {
    fetch('./api/github/file', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path, content, message: commitMessage })
    }).catch(() => {});
  } catch {}
}

/**
 * Persists a new project to GitHub repository.
 */
export async function persistNewProjectToGitHub(newProject: Project, allProjects: Project[]): Promise<void> {
  const session = getGitHubSession();
  if (!session.authenticated) {
    return;
  }

  const updatedProjectsList = [...allProjects, newProject].sort((a, b) => a.number - b.number);
  const projectsJson = JSON.stringify(updatedProjectsList, null, 2);

  // 1. Commit new README.md
  const readmePath = `${newProject.folder}/README.md`;
  await putFileToRepo(
    readmePath,
    newProject.readme,
    `docs: initialize Project ${newProject.number} ${newProject.folder}/`
  );

  // 2. Commit updated projects catalogue
  await putFileToRepo(
    'data/projects.json',
    projectsJson,
    `docs: add Project ${newProject.number} to project metadata catalogue`
  );
}

/**
 * Persists project edits directly to GitHub repository.
 */
export async function persistProjectUpdateToGitHub(updatedProject: Project, allProjects: Project[]): Promise<void> {
  const session = getGitHubSession();
  if (!session.authenticated) {
    return;
  }

  const updatedProjectsList = allProjects.map((p) =>
    p.number === updatedProject.number ? updatedProject : p
  ).sort((a, b) => a.number - b.number);

  const projectsJson = JSON.stringify(updatedProjectsList, null, 2);

  // 1. Commit updated data/projects.json
  await putFileToRepo(
    'data/projects.json',
    projectsJson,
    `feat: update Project #${updatedProject.number} (${updatedProject.name}) metadata`
  );

  // 2. Update README.md if content exists
  if (updatedProject.readme) {
    const readmePath = `${updatedProject.folder}/README.md`;
    await putFileToRepo(
      readmePath,
      updatedProject.readme,
      `docs: update Project #${updatedProject.number} description and details`
    );
  }
}

/**
 * Persists a new ecosystem to GitHub repository.
 */
export async function persistNewEcosystemToGitHub(
  newEcosystem: Ecosystem,
  allEcosystems: Ecosystem[]
): Promise<void> {
  const session = getGitHubSession();
  if (!session.authenticated) return;

  const updatedList = [...allEcosystems, newEcosystem].sort((a, b) => a.id - b.id);
  const content = JSON.stringify(updatedList, null, 2);

  await putFileToRepo(
    'data/ecosystems.json',
    content,
    `feat: create ecosystem #${newEcosystem.id} (${newEcosystem.name})`
  );
}

/**
 * Persists an ecosystem edit to GitHub repository.
 */
export async function persistEcosystemUpdateToGitHub(
  updatedEcosystem: Ecosystem,
  allEcosystems: Ecosystem[]
): Promise<void> {
  const session = getGitHubSession();
  if (!session.authenticated) return;

  const updatedList = allEcosystems.map((e) =>
    e.id === updatedEcosystem.id ? updatedEcosystem : e
  ).sort((a, b) => a.id - b.id);
  const content = JSON.stringify(updatedList, null, 2);

  await putFileToRepo(
    'data/ecosystems.json',
    content,
    `feat: update ecosystem #${updatedEcosystem.id} (${updatedEcosystem.name})`
  );
}

/**
 * Persists an ecosystem deletion to GitHub repository.
 */
export async function persistEcosystemDeletionToGitHub(
  deletedId: number,
  remainingEcosystems: Ecosystem[]
): Promise<void> {
  const session = getGitHubSession();
  if (!session.authenticated) return;

  const content = JSON.stringify(remainingEcosystems, null, 2);
  await putFileToRepo(
    'data/ecosystems.json',
    content,
    `feat: delete ecosystem #${deletedId}`
  );
}
