function setCors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-backend-url, Cache-Control, Pragma');
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
}

function sanitizePath(rawPath) {
  if (!rawPath) return '';
  return rawPath
    .replace(/^[\/\\]+/, '')
    .replace(/\.\.[\/\\]/g, '')
    .replace(/\\/g, '/');
}

function getRepoConfig() {
  const serverToken = (process.env.GITHUB_TOKEN || '').trim();
  let owner = (process.env.GITHUB_OWNER || 'eOzkahq').trim();
  if (owner.toLowerCase() === 'inksk-dozing' || owner.toLowerCase() === 'inkesk-dozing') owner = 'eOzkahq';
  const repo = (process.env.GITHUB_REPO || 'DevBuildz').trim();
  const branch = (process.env.GITHUB_BRANCH || 'main').trim();
  return { serverToken, owner, repo, branch };
}

export default async function handler(req, res) {
  setCors(res);
  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  const { serverToken, owner, repo, branch } = getRepoConfig();
  const userToken = (req.headers.authorization || '').replace(/^Bearer\s+/i, '').trim();
  const token = serverToken || userToken;

  if (!token) {
    return res.status(401).json({ error: 'GITHUB_TOKEN is not configured on Vercel backend.' });
  }

  if (req.method === 'GET') {
    const cleanPath = sanitizePath(req.query?.path);
    if (!cleanPath) {
      return res.status(400).json({ error: 'Missing or invalid "path" query parameter.' });
    }

    try {
      const ghRes = await fetch(
        `https://api.github.com/repos/${owner}/${repo}/contents/${cleanPath}?ref=${branch}`,
        {
          headers: {
            Accept: 'application/vnd.github.v3+json',
            Authorization: `Bearer ${token}`,
            'User-Agent': 'DevBuildz-Vercel-Backend'
          }
        }
      );

      if (!ghRes.ok) {
        const errData = await ghRes.json().catch(() => ({}));
        return res.status(ghRes.status).json({ error: errData.message || `Failed to fetch file (HTTP ${ghRes.status})` });
      }

      const data = await ghRes.json();
      const content = data.content
        ? Buffer.from(data.content.replace(/\n/g, ''), 'base64').toString('utf-8')
        : '';
      return res.status(200).json({ content, sha: data.sha, path: data.path });
    } catch (err) {
      return res.status(500).json({ error: err.message || 'Error communicating with GitHub API.' });
    }
  }

  if (req.method === 'PUT' || req.method === 'POST') {
    if (userToken) {
      const verifyRes = await fetch('https://api.github.com/user', {
        headers: {
          Accept: 'application/vnd.github.v3+json',
          Authorization: `Bearer ${userToken}`,
          'User-Agent': 'DevBuildz-Vercel-Backend'
        }
      });
      if (!verifyRes.ok) {
        return res.status(401).json({ error: 'Invalid GitHub user session. Please sign in again.' });
      }
    }

    const payload = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const { path: rawPath, content, message, sha } = payload;
    const cleanPath = sanitizePath(rawPath);

    if (!cleanPath || content === undefined || !message) {
      return res.status(400).json({ error: 'Missing path, content, or message in request body.' });
    }

    const base64Content = Buffer.from(content, 'utf-8').toString('base64');
    const ghPayload = { message, content: base64Content, branch };

    if (sha) {
      ghPayload.sha = sha;
    } else {
      try {
        const checkRes = await fetch(
          `https://api.github.com/repos/${owner}/${repo}/contents/${cleanPath}?ref=${branch}`,
          {
            headers: {
              Accept: 'application/vnd.github.v3+json',
              Authorization: `Bearer ${token}`,
              'User-Agent': 'DevBuildz-Vercel-Backend'
            }
          }
        );
        if (checkRes.ok) {
          const existingData = await checkRes.json();
          if (existingData.sha) ghPayload.sha = existingData.sha;
        }
      } catch {
        // New file creation
      }
    }

    try {
      const ghRes = await fetch(
        `https://api.github.com/repos/${owner}/${repo}/contents/${cleanPath}`,
        {
          method: 'PUT',
          headers: {
            Accept: 'application/vnd.github.v3+json',
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
            'User-Agent': 'DevBuildz-Vercel-Backend'
          },
          body: JSON.stringify(ghPayload)
        }
      );

      if (!ghRes.ok) {
        const errData = await ghRes.json().catch(() => ({}));
        return res.status(ghRes.status).json({ error: errData.message || `Failed to commit to GitHub (HTTP ${ghRes.status})` });
      }

      const data = await ghRes.json();
      return res.status(200).json({ success: true, commit: data.commit, content: data.content });
    } catch (err) {
      return res.status(500).json({ error: err.message || 'Error sending commit to GitHub API.' });
    }
  }

  return res.status(405).json({ error: `Method ${req.method} not allowed.` });
}
