export default async function handler(req, res) {
  // CORS & Security headers
  const origin = req.headers.origin || '*';
  res.setHeader('Access-Control-Allow-Origin', origin);
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-backend-url, Cache-Control, Pragma');
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Max-Age', '86400');
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');

  if (req.method === 'OPTIONS') {
    if (typeof res.status === 'function') return res.status(204).end();
    res.writeHead(204);
    return res.end();
  }

  if (req.method !== 'GET') {
    if (typeof res.status === 'function') return res.status(405).json({ error: 'Method not allowed' });
    res.writeHead(405, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ error: 'Method not allowed' }));
  }

  const token = process.env.GITHUB_TOKEN || '';
  let owner = process.env.GITHUB_OWNER || 'Inkesk-Dozing';
  if (owner.toLowerCase() === 'inksk-dozing') owner = 'Inkesk-Dozing';
  const repo = process.env.GITHUB_REPO || 'DevBuildz';
  const branch = 'main';

  if (!token) {
    const payload = {
      authenticated: false,
      configured: false,
      owner,
      repo,
      message: 'GITHUB_TOKEN environment secret is not configured on the hosted backend.'
    };
    if (typeof res.status === 'function') return res.status(200).json(payload);
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify(payload));
  }

  try {
    const ghRes = await fetch('https://api.github.com/user', {
      headers: {
        Accept: 'application/vnd.github.v3+json',
        Authorization: `Bearer ${token}`,
        'User-Agent': 'DevBuildz-Shared-Backend'
      }
    });

    if (!ghRes.ok) {
      const payload = {
        authenticated: false,
        configured: true,
        owner,
        repo,
        error: `GitHub token verification failed (HTTP ${ghRes.status}).`
      };
      if (typeof res.status === 'function') return res.status(200).json(payload);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify(payload));
    }

    const user = await ghRes.json();
    const payload = {
      authenticated: true,
      configured: true,
      shared: true,
      username: user.login,
      avatarUrl: user.avatar_url,
      owner,
      repo,
      branch
    };
    if (typeof res.status === 'function') return res.status(200).json(payload);
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify(payload));
  } catch (err) {
    const errPayload = { error: err.message || 'Internal server error' };
    if (typeof res.status === 'function') return res.status(500).json(errPayload);
    res.writeHead(500, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify(errPayload));
  }
}
