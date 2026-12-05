import { Project, Ecosystem, GitHubAuthMethod } from '../types/project';

const REPO_OWNER = 'eOzkahq';
const REPO_NAME = 'DevBuildz';
const DEFAULT_BRANCH = 'main';
const STORAGE_KEY = 'devbuildz_gh_token';
const AUTH_METHOD_KEY = 'devbuildz_gh_auth_method';
const AUTH_SCOPES_KEY = 'devbuildz_gh_scopes';

// In-memory authentication state
let activeToken: string | null = null;
let activeUser: { login: string; avatar_url?: string; id?: number; devbuildzId?: string } | null = null;
let activeAuthMethod: GitHubAuthMethod | undefined = undefined;
let activeScopes: string[] = [];
let activeBackendBaseUrl: string = '';
let isBackendConnected: boolean = false;

const BACKEND_CANDIDATES = [
  '', // Relative (/api/github/* on devbuildz.netlify.app or local server)
  'https://devbuildz.netlify.app' // Fallback for GitHub Pages or external access
];

async function syncUserWithBackend(token: string): Promise<{
  devbuildzId?: string;
  githubId?: number;
  backendConfigured?: boolean;
}> {
  for (const candidate of BACKEND_CANDIDATES) {
    try {
      const endpoint = candidate ? `${candidate}/api/github/session` : './api/github/session';
      const res = await fetch(endpoint, {
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token}`
        },
        cache: 'no-store'
      }).catch(() => (candidate ? null : fetch('/api/github/session', {
        headers: { Accept: 'application/json', Authorization: `Bearer ${token}` },
        cache: 'no-store'
      })));

      if (res && res.ok) {
        const data = await res.json();
        if (data.authenticated) {
          activeBackendBaseUrl = candidate;
          isBackendConnected = Boolean(data.configured);
          return {
            devbuildzId: data.devbuildzId,
            githubId: data.githubId,
            backendConfigured: Boolean(data.configured)
          };
        }
      }
    } catch {
      // Try next backend candidate
    }
  }
  return {};
}

// Base64 UTF-8 helpers (browser safe)
export function utf8ToBase64(str: string): string {
  return window.btoa(unescape(encodeURIComponent(str)));
}

export function base64ToUtf8(str: string): string {
  return decodeURIComponent(escape(window.atob(str)));
}

/**
 * Initiates 1-click GitHub OAuth login flow via Netlify or local dev server.
 */
export function startGitHubOAuthLogin(): void {
  const isLocalOrHostedBackend =
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1' ||
    window.location.hostname.endsWith('netlify.app') ||
    window.location.hostname.endsWith('vercel.app');
  const base = isLocalOrHostedBackend ? '' : 'https://devbuildz.netlify.app';
  const returnTo = encodeURIComponent(window.location.origin + window.location.pathname);
  window.location.href = `${base}/api/auth/github/login?return_to=${returnTo}`;
}

/**
 * Initializes authentication by checking OAuth callback hash, localStorage, then serverless backends.
 */
export async function initGitHubSession(): Promise<{
  authenticated: boolean;
  username: string | null;
  avatarUrl?: string;
  devbuildzId?: string;
  githubId?: number;
  token?: string | null;
  authMethod?: GitHubAuthMethod;
  scopes?: string[];
  oauthError?: string;
  shared?: boolean;
}> {
  // 0. Check for OAuth callback parameters in URL hash
  let oauthError: string | undefined;
  try {
    const rawHash = window.location.hash.replace(/^#/, '');
    if (rawHash.includes('gh_oauth_token=') || rawHash.includes('gh_oauth_error=')) {
      const hashParams = new URLSearchParams(rawHash);
      const oauthToken = hashParams.get('gh_oauth_token');
      const oauthScope = hashParams.get('gh_oauth_scope') || '';
      const errParam = hashParams.get('gh_oauth_error');

      // Clean sensitive params from URL bar
      window.history.replaceState(null, '', window.location.pathname + window.location.search);

      if (errParam) {
        oauthError = errParam;
      } else if (oauthToken) {
        localStorage.setItem(STORAGE_KEY, oauthToken);
        localStorage.setItem(AUTH_METHOD_KEY, 'oauth');
        localStorage.setItem(AUTH_SCOPES_KEY, oauthScope);
      }
    }
  } catch {
    // Ignore hash/localStorage errors
  }

  // 1. Check browser localStorage for saved token (OAuth or PAT)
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
        const savedMethod = (localStorage.getItem(AUTH_METHOD_KEY) as GitHubAuthMethod) || 'pat';
        const headerScopes = userRes.headers.get('x-oauth-scopes') || localStorage.getItem(AUTH_SCOPES_KEY) || '';
        const parsedScopes = headerScopes.split(/[,\s]+/).map(s => s.trim()).filter(Boolean);

        const backendInfo = await syncUserWithBackend(cleanToken);
        const devbuildzId = backendInfo.devbuildzId || `DBZ-GH-${userData.id}`;

        activeToken = cleanToken;
        activeUser = {
          login: userData.login,
          avatar_url: userData.avatar_url,
          id: userData.id,
          devbuildzId
        };
        activeAuthMethod = savedMethod;
        activeScopes = parsedScopes;
        return {
          authenticated: true,
          username: userData.login,
          avatarUrl: userData.avatar_url,
          devbuildzId,
          githubId: userData.id,
          token: cleanToken,
          authMethod: savedMethod,
          scopes: parsedScopes,
          shared: false
        };
      } else {
        // Token was revoked or invalid, remove stale entry
        localStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem(AUTH_METHOD_KEY);
        localStorage.removeItem(AUTH_SCOPES_KEY);
      }
    }
  } catch {
    // LocalStorage or network error
  }

  activeToken = null;
  activeUser = null;
  activeAuthMethod = undefined;
  activeScopes = [];
  isBackendConnected = false;
  return {
    authenticated: false,
    username: null,
    oauthError
  };
}

/**
 * Verifies a GitHub Personal Access Token against the GitHub API, registers DevBuildz ID, and stores it.
 */
export async function verifyAndSetGitHubToken(
  token: string,
  remember: boolean = true
): Promise<{ login: string; avatar_url?: string; id?: number; devbuildzId?: string }> {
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
  const backendInfo = await syncUserWithBackend(cleanToken);
  const devbuildzId = backendInfo.devbuildzId || `DBZ-GH-${userData.id}`;

  // Save token
  activeToken = cleanToken;
  activeUser = {
    login: userData.login,
    avatar_url: userData.avatar_url,
    id: userData.id,
    devbuildzId
  };
  activeAuthMethod = 'pat';
  const headerScopes = userRes.headers.get('x-oauth-scopes') || '';
  activeScopes = headerScopes.split(/[,\s]+/).map(s => s.trim()).filter(Boolean);

  if (remember) {
    try {
      localStorage.setItem(STORAGE_KEY, cleanToken);
      localStorage.setItem(AUTH_METHOD_KEY, 'pat');
      localStorage.setItem(AUTH_SCOPES_KEY, headerScopes);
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
  activeAuthMethod = undefined;
  activeScopes = [];
  isBackendConnected = false;
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(AUTH_METHOD_KEY);
    localStorage.removeItem(AUTH_SCOPES_KEY);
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
  devbuildzId?: string;
  githubId?: number;
  authMethod?: GitHubAuthMethod;
  scopes?: string[];
  shared?: boolean;
} {
  return {
    authenticated: Boolean(activeToken || activeUser),
    token: activeToken,
    username: activeUser?.login || null,
    avatarUrl: activeUser?.avatar_url,
    devbuildzId: activeUser?.devbuildzId,
    githubId: activeUser?.id,
    authMethod: activeAuthMethod,
    scopes: activeScopes,
    shared: isBackendConnected
  };
}

interface GitHubFileResponse {
  content: string;
  sha: string;
  path: string;
}

/**
 * Fetches a file from repository with cache-busting to ensure 100% fresh data.
 */
export async function getFileFromRepo(path: string): Promise<GitHubFileResponse> {
  // 1. Try serverless backend if connected
  if (isBackendConnected) {
    const endpointsToTry = [
      activeBackendBaseUrl ? `${activeBackendBaseUrl}/api/github/file?path=${encodeURIComponent(path)}` : null,
      `./api/github/file?path=${encodeURIComponent(path)}`,
      `/api/github/file?path=${encodeURIComponent(path)}`,
      `https://devbuildz.netlify.app/api/github/file?path=${encodeURIComponent(path)}`
    ].filter(Boolean) as string[];

    for (const url of endpointsToTry) {
      try {
        const res = await fetch(url, { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          return {
            content: data.content,
            sha: data.sha || '',
            path: data.path || path
          };
        }
      } catch {}
    }
  }

  // 2. Try GitHub Contents API directly if token is available
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github.v3+json'
  };
  if (activeToken) {
    headers['Authorization'] = `Bearer ${activeToken}`;
  }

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

  // 3. Try raw.githubusercontent.com fallback with cache-busting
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
  // 1. Prefer backend endpoint so any signed-in DevBuildz user can persist to the shared catalog
  const endpointsToTry = [
    activeBackendBaseUrl ? `${activeBackendBaseUrl}/api/github/file` : null,
    './api/github/file',
    '/api/github/file',
    'https://devbuildz.netlify.app/api/github/file'
  ].filter(Boolean) as string[];

  const backendHeaders: Record<string, string> = { 'Content-Type': 'application/json' };
  if (activeToken) {
    backendHeaders['Authorization'] = `Bearer ${activeToken}`;
  }

  for (const endpoint of endpointsToTry) {
    try {
      const backendRes = await fetch(endpoint, {
        method: 'PUT',
        headers: backendHeaders,
        body: JSON.stringify({ path, content, message: commitMessage, sha })
      });
      if (backendRes.ok) {
        return;
      }
    } catch {}
  }

  if (!activeToken) {
    throw new Error('Please sign in with GitHub to save changes to the DevBuildz catalog.');
  }

  // 2. Direct client-side commit if token is available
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
 * Persists a project deletion directly to GitHub repository.
 */
export async function persistProjectDeletionToGitHub(
  deletedProject: Project,
  remainingProjects: Project[]
): Promise<void> {
  const session = getGitHubSession();
  if (!session.authenticated) {
    return;
  }

  const sorted = [...remainingProjects].sort((a, b) => a.number - b.number);
  const projectsJson = JSON.stringify(sorted, null, 2);

  await putFileToRepo(
    'data/projects.json',
    projectsJson,
    `feat: delete Project #${deletedProject.number} (${deletedProject.name})`
  );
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
