import { Project, Ecosystem } from '../types/project';

const REPO_OWNER = 'Inkesk-Dozing';
const REPO_NAME = 'DevBuildz';
const DEFAULT_BRANCH = 'main';

// Strict in-memory storage only — NEVER persisted to browser storage or printed to logs
let inMemoryToken: string | null = null;
let inMemoryUser: { login: string; avatar_url?: string } | null = null;

interface BackendAuthSession {
  authenticated: boolean;
  configured: boolean;
  username: string | null;
  avatarUrl?: string;
  owner?: string;
  repo?: string;
  branch?: string;
}

let backendSession: BackendAuthSession | null = null;

// Base64 UTF-8 helpers (browser safe)
export function utf8ToBase64(str: string): string {
  return window.btoa(unescape(encodeURIComponent(str)));
}

export function base64ToUtf8(str: string): string {
  return decodeURIComponent(escape(window.atob(str)));
}

/**
 * Initializes authentication by checking the local secure backend server (.env.local).
 * Never exposes the raw token to the browser, storage, or network responses.
 */
export async function initGitHubSession(): Promise<{ authenticated: boolean; username: string | null; avatarUrl?: string }> {
  try {
    const res = await fetch('./api/github/session').catch(() => fetch('/api/github/session'));
    if (res.ok) {
      const data = await res.json();
      if (data.authenticated && data.username) {
        backendSession = {
          authenticated: true,
          configured: true,
          username: data.username,
          avatarUrl: data.avatarUrl,
          owner: data.owner || REPO_OWNER,
          repo: data.repo || REPO_NAME,
          branch: data.branch || DEFAULT_BRANCH
        };
        return {
          authenticated: true,
          username: data.username,
          avatarUrl: data.avatarUrl
        };
      }
    }
  } catch {
    // Backend API unreachable (e.g. static GitHub Pages hosting)
  }

  return {
    authenticated: Boolean(inMemoryToken),
    username: inMemoryUser?.login || null,
    avatarUrl: inMemoryUser?.avatar_url
  };
}

export async function verifyAndSetGitHubToken(token: string): Promise<{ login: string; avatar_url?: string }> {
  const cleanToken = token.trim();
  if (!cleanToken) {
    throw new Error('Please provide a valid GitHub Personal Access Token.');
  }

  // 1. Verify user
  const userRes = await fetch('https://api.github.com/user', {
    headers: {
      Accept: 'application/vnd.github.v3+json',
      Authorization: `Bearer ${cleanToken}`
    }
  });

  if (!userRes.ok) {
    if (userRes.status === 401) {
      throw new Error('Authentication failed: Invalid GitHub Personal Access Token.');
    }
    throw new Error(`GitHub API error (${userRes.status}): Failed to authenticate user.`);
  }

  const userData = await userRes.json();

  // 2. Verify repository access
  const repoRes = await fetch(`https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}`, {
    headers: {
      Accept: 'application/vnd.github.v3+json',
      Authorization: `Bearer ${cleanToken}`
    }
  });

  if (!repoRes.ok) {
    throw new Error(`Access check failed (${repoRes.status}): Your token does not have access to ${REPO_OWNER}/${REPO_NAME}.`);
  }

  inMemoryToken = cleanToken;
  inMemoryUser = { login: userData.login, avatar_url: userData.avatar_url };
  return inMemoryUser;
}

export function clearGitHubSession(): void {
  inMemoryToken = null;
  inMemoryUser = null;
  backendSession = null;
}

export function getGitHubSession(): { authenticated: boolean; token: string | null; username: string | null; avatarUrl?: string; isBackend?: boolean } {
  if (backendSession?.authenticated) {
    return {
      authenticated: true,
      token: null, // Keep token strictly on server
      username: backendSession.username,
      avatarUrl: backendSession.avatarUrl,
      isBackend: true
    };
  }
  return {
    authenticated: Boolean(inMemoryToken),
    token: inMemoryToken,
    username: inMemoryUser?.login || null,
    avatarUrl: inMemoryUser?.avatar_url,
    isBackend: false
  };
}

interface GitHubFileResponse {
  content: string;
  sha: string;
  path: string;
}

export async function getFileFromRepo(path: string): Promise<GitHubFileResponse> {
  // If backend session is active, route securely through the local backend connection
  if (backendSession?.authenticated) {
    try {
      const res = await fetch(`./api/github/file?path=${encodeURIComponent(path)}`)
        .catch(() => fetch(`/api/github/file?path=${encodeURIComponent(path)}`));
      
      if (res.ok) {
        const data = await res.json();
        return {
          content: data.content,
          sha: data.sha,
          path: data.path
        };
      }
    } catch {
      // Fallback to direct client API call
    }
  }

  const headers: Record<string, string> = {
    Accept: 'application/vnd.github.v3+json'
  };
  if (inMemoryToken) {
    headers['Authorization'] = `Bearer ${inMemoryToken}`;
  }

  const res = await fetch(`https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/contents/${path}?ref=${DEFAULT_BRANCH}`, {
    headers
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch file ${path} from repository (HTTP ${res.status}).`);
  }

  const data = await res.json();
  const rawContent = data.content ? base64ToUtf8(data.content.replace(/\n/g, '')) : '';
  return {
    content: rawContent,
    sha: data.sha,
    path: data.path
  };
}

export async function putFileToRepo(path: string, content: string, commitMessage: string, sha?: string): Promise<void> {
  // If backend session is active, commit securely through the local backend connection
  if (backendSession?.authenticated) {
    const res = await fetch('./api/github/file', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        path,
        content,
        message: commitMessage,
        sha
      })
    }).catch(() => fetch('/api/github/file', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        path,
        content,
        message: commitMessage,
        sha
      })
    }));

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.error || errorData.message || `Failed to commit ${path} (HTTP ${res.status}).`);
    }
    return;
  }

  if (!inMemoryToken) {
    throw new Error('GitHub token not connected. Please configure GITHUB_TOKEN in .env.local or connect with your Personal Access Token.');
  }

  const base64Content = utf8ToBase64(content);
  const body: Record<string, any> = {
    message: commitMessage,
    content: base64Content,
    branch: DEFAULT_BRANCH
  };
  if (sha) {
    body['sha'] = sha;
  }

  const res = await fetch(`https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/contents/${path}`, {
    method: 'PUT',
    headers: {
      Accept: 'application/vnd.github.v3+json',
      Authorization: `Bearer ${inMemoryToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body)
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.message || `Failed to commit ${path} (HTTP ${res.status}).`);
  }
}

export async function persistNewProjectToGitHub(newProject: Project, allProjects: Project[]): Promise<void> {
  const session = getGitHubSession();
  if (!session.authenticated) {
    throw new Error('GitHub token not connected. Please configure GITHUB_TOKEN in .env.local or connect your Personal Access Token.');
  }

  // 1. Commit new project's README.md
  const readmePath = `${newProject.folder}/README.md`;
  await putFileToRepo(
    readmePath,
    newProject.readme,
    `docs: initialize Project ${newProject.number} ${newProject.name}`
  );

  // 2. Fetch current data/projects.json sha if possible
  let projectsJsonSha: string | undefined;
  try {
    const currentJsonFile = await getFileFromRepo('data/projects.json');
    projectsJsonSha = currentJsonFile.sha;
  } catch {
    // If not found yet, no sha needed
  }

  // 3. Update data/projects.json
  const updatedProjects = [...allProjects.filter(p => p.number !== newProject.number), newProject].sort(
    (a, b) => a.number - b.number
  );

  await putFileToRepo(
    'data/projects.json',
    JSON.stringify(updatedProjects, null, 2),
    `docs: add Project ${newProject.number} to project metadata catalogue`,
    projectsJsonSha
  );
}

export async function persistProjectUpdateToGitHub(updatedProject: Project, allProjects: Project[]): Promise<void> {
  const session = getGitHubSession();
  if (!session.authenticated) {
    throw new Error('GitHub token not connected. Please configure GITHUB_TOKEN in .env.local or connect your Personal Access Token.');
  }

  // 1. Fetch current README.md sha
  const readmePath = `${updatedProject.folder}/README.md`;
  let readmeSha: string | undefined;
  try {
    const currentReadme = await getFileFromRepo(readmePath);
    readmeSha = currentReadme.sha;
  } catch {
    // Fresh file if none exists
  }

  // 2. Commit updated README.md
  await putFileToRepo(
    readmePath,
    updatedProject.readme,
    `docs: update Project ${updatedProject.number} ${updatedProject.name} documentation`,
    readmeSha
  );

  // 3. Fetch data/projects.json sha and update
  let projectsJsonSha: string | undefined;
  try {
    const currentJsonFile = await getFileFromRepo('data/projects.json');
    projectsJsonSha = currentJsonFile.sha;
  } catch {
    // Ignore
  }

  const updatedProjects = allProjects
    .map(p => (p.number === updatedProject.number ? updatedProject : p))
    .sort((a, b) => a.number - b.number);

  await putFileToRepo(
    'data/projects.json',
    JSON.stringify(updatedProjects, null, 2),
    `docs: update Project ${updatedProject.number} metadata`,
    projectsJsonSha
  );
}

export async function persistNewEcosystemToGitHub(newEco: Ecosystem, allEcos: Ecosystem[]): Promise<void> {
  const session = getGitHubSession();
  if (!session.authenticated) {
    throw new Error('GitHub token not connected. Please configure GITHUB_TOKEN in .env.local or connect your Personal Access Token.');
  }

  let ecosJsonSha: string | undefined;
  try {
    const currentJsonFile = await getFileFromRepo('data/ecosystems.json');
    ecosJsonSha = currentJsonFile.sha;
  } catch {
    // If not found yet, no sha needed
  }

  const updatedEcos = [...allEcos.filter(e => e.id !== newEco.id), newEco].sort((a, b) => a.id - b.id);

  await putFileToRepo(
    'data/ecosystems.json',
    JSON.stringify(updatedEcos, null, 2),
    `feat(ecosystem): create ecosystem ${newEco.name} (ID: ${newEco.id})`,
    ecosJsonSha
  );
}

export async function persistEcosystemUpdateToGitHub(updatedEco: Ecosystem, allEcos: Ecosystem[]): Promise<void> {
  const session = getGitHubSession();
  if (!session.authenticated) {
    throw new Error('GitHub token not connected. Please configure GITHUB_TOKEN in .env.local or connect your Personal Access Token.');
  }

  let ecosJsonSha: string | undefined;
  try {
    const currentJsonFile = await getFileFromRepo('data/ecosystems.json');
    ecosJsonSha = currentJsonFile.sha;
  } catch {
    // Ignore
  }

  const updatedEcos = allEcos.map(e => (e.id === updatedEco.id ? updatedEco : e)).sort((a, b) => a.id - b.id);

  await putFileToRepo(
    'data/ecosystems.json',
    JSON.stringify(updatedEcos, null, 2),
    `feat(ecosystem): update ecosystem ${updatedEco.name} (ID: ${updatedEco.id})`,
    ecosJsonSha
  );
}

export async function persistEcosystemDeletionToGitHub(deletedId: number, allEcos: Ecosystem[]): Promise<void> {
  const session = getGitHubSession();
  if (!session.authenticated) {
    throw new Error('GitHub token not connected. Please configure GITHUB_TOKEN in .env.local or connect your Personal Access Token.');
  }

  let ecosJsonSha: string | undefined;
  try {
    const currentJsonFile = await getFileFromRepo('data/ecosystems.json');
    ecosJsonSha = currentJsonFile.sha;
  } catch {
    // Ignore
  }

  const updatedEcos = allEcos.filter(e => e.id !== deletedId).sort((a, b) => a.id - b.id);

  await putFileToRepo(
    'data/ecosystems.json',
    JSON.stringify(updatedEcos, null, 2),
    `feat(ecosystem): remove ecosystem ID ${deletedId}`,
    ecosJsonSha
  );
}
