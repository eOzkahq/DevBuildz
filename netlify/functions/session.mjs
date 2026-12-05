// Netlify Serverless Function: GitHub Session Check & DevBuildz User Registry
// Path: /.netlify/functions/session -> /api/github/session

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, x-backend-url, Cache-Control, Pragma',
  'Cache-Control': 'no-cache, no-store, must-revalidate',
  'Pragma': 'no-cache',
  'Expires': '0',
  'Content-Type': 'application/json; charset=utf-8'
};

function getRepoConfig() {
  const serverToken = (process.env.GITHUB_TOKEN || '').trim();
  let owner = (process.env.GITHUB_OWNER || 'eOzkahq').trim();
  if (owner.toLowerCase() === 'inksk-dozing' || owner.toLowerCase() === 'inkesk-dozing') {
    owner = 'eOzkahq';
  }
  const repo = (process.env.GITHUB_REPO || 'DevBuildz').trim();
  const branch = (process.env.GITHUB_BRANCH || 'main').trim();
  const oauthConfigured = Boolean((process.env.GITHUB_CLIENT_ID || '').trim());
  return { serverToken, owner, repo, branch, oauthConfigured };
}

function formatDevBuildzId(numId) {
  return `DBZ-${String(numId).padStart(4, '0')}`;
}

async function ensureDevBuildzUser(ghUser, { serverToken, owner, repo, branch }) {
  if (!serverToken) {
    return {
      id: ghUser.id,
      devbuildzId: `DBZ-GH-${ghUser.id}`,
      githubId: ghUser.id,
      username: ghUser.login,
      name: ghUser.name || ghUser.login,
      avatarUrl: ghUser.avatar_url
    };
  }

  const usersPath = 'data/users.json';
  let users = [];
  let sha = undefined;

  try {
    const getRes = await fetch(
      `https://api.github.com/repos/${owner}/${repo}/contents/${usersPath}?ref=${branch}`,
      {
        headers: {
          Accept: 'application/vnd.github.v3+json',
          Authorization: `Bearer ${serverToken}`,
          'User-Agent': 'DevBuildz-Netlify-Backend'
        },
        cache: 'no-store'
      }
    );

    if (getRes.ok) {
      const fileData = await getRes.json();
      sha = fileData.sha;
      if (fileData.content) {
        const decoded = Buffer.from(fileData.content.replace(/\n/g, ''), 'base64').toString('utf-8');
        const parsed = JSON.parse(decoded);
        if (Array.isArray(parsed)) {
          users = parsed;
        }
      }
    }
  } catch {
    // data/users.json may not exist yet
  }

  const now = new Date().toISOString();
  let existing = users.find(
    (u) => u.githubId === ghUser.id || (u.username && u.username.toLowerCase() === ghUser.login.toLowerCase())
  );

  let needsCommit = false;
  if (!existing) {
    const maxId = users.reduce((max, u) => (typeof u.id === 'number' && u.id > max ? u.id : max), 0);
    const nextId = maxId + 1;
    existing = {
      id: nextId,
      devbuildzId: formatDevBuildzId(nextId),
      githubId: ghUser.id,
      username: ghUser.login,
      name: ghUser.name || ghUser.login,
      avatarUrl: ghUser.avatar_url,
      createdAt: now,
      lastSeenAt: now
    };
    users.push(existing);
    needsCommit = true;
  } else {
    if (
      existing.username !== ghUser.login ||
      existing.avatarUrl !== ghUser.avatar_url ||
      existing.githubId !== ghUser.id
    ) {
      existing.username = ghUser.login;
      existing.avatarUrl = ghUser.avatar_url;
      existing.githubId = ghUser.id;
      existing.name = ghUser.name || ghUser.login;
      existing.lastSeenAt = now;
      needsCommit = true;
    }
  }

  if (needsCommit) {
    const payload = {
      message: `chore(users): register DevBuildz user ${existing.devbuildzId} (@${existing.username})`,
      content: Buffer.from(JSON.stringify(users, null, 2), 'utf-8').toString('base64'),
      branch
    };
    if (sha) payload.sha = sha;

    await fetch(`https://api.github.com/repos/${owner}/${repo}/contents/${usersPath}`, {
      method: 'PUT',
      headers: {
        Accept: 'application/vnd.github.v3+json',
        Authorization: `Bearer ${serverToken}`,
        'Content-Type': 'application/json',
        'User-Agent': 'DevBuildz-Netlify-Backend'
      },
      body: JSON.stringify(payload)
    }).catch(() => {});
  }

  return existing;
}

async function handleSession(authHeader) {
  const cfg = getRepoConfig();
  const userToken = (authHeader || '').replace(/^Bearer\s+/i, '').trim();

  if (!userToken) {
    return {
      status: 200,
      data: {
        authenticated: false,
        configured: Boolean(cfg.serverToken),
        oauthConfigured: cfg.oauthConfigured,
        owner: cfg.owner,
        repo: cfg.repo,
        branch: cfg.branch,
        backend: 'Netlify',
        message: 'Sign in with GitHub to link your account and get your DevBuildz ID.'
      }
    };
  }

  try {
    const ghRes = await fetch('https://api.github.com/user', {
      headers: {
        Accept: 'application/vnd.github.v3+json',
        Authorization: `Bearer ${userToken}`,
        'User-Agent': 'DevBuildz-Netlify-Backend'
      }
    });

    if (!ghRes.ok) {
      return {
        status: 200,
        data: {
          authenticated: false,
          configured: Boolean(cfg.serverToken),
          oauthConfigured: cfg.oauthConfigured,
          owner: cfg.owner,
          repo: cfg.repo,
          branch: cfg.branch,
          error: `GitHub token verification failed (HTTP ${ghRes.status}). Please sign in again.`
        }
      };
    }

    const userData = await ghRes.json();
    const dbzUser = await ensureDevBuildzUser(userData, cfg);

    return {
      status: 200,
      data: {
        authenticated: true,
        configured: Boolean(cfg.serverToken),
        oauthConfigured: cfg.oauthConfigured,
        username: userData.login,
        avatarUrl: userData.avatar_url,
        githubId: userData.id,
        devbuildzId: dbzUser.devbuildzId,
        owner: cfg.owner,
        repo: cfg.repo,
        branch: cfg.branch,
        shared: false,
        backend: 'Netlify'
      }
    };
  } catch (err) {
    return {
      status: 500,
      data: { error: err.message || 'Internal server error while verifying session.' }
    };
  }
}

// Netlify Functions v2 (Standard Web API)
export default async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  const authHeader = req.headers.get('authorization') || '';
  const result = await handleSession(authHeader);
  return new Response(JSON.stringify(result.data), {
    status: result.status,
    headers: CORS_HEADERS
  });
};

// Netlify Functions v1 (Legacy Lambda Fallback)
export const handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers: CORS_HEADERS, body: '' };
  }

  const authHeader = event.headers?.authorization || event.headers?.Authorization || '';
  const result = await handleSession(authHeader);
  return {
    statusCode: result.status,
    headers: CORS_HEADERS,
    body: JSON.stringify(result.data)
  };
};

export const config = {
  path: '/api/github/session'
};
