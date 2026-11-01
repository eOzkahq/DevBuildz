export default async function handler(req, res) {
  // CORS & Security headers
  const origin = req.headers.origin || '*';
  res.setHeader('Access-Control-Allow-Origin', origin);
  res.setHeader('Access-Control-Allow-Methods', 'GET, PUT, OPTIONS');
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

  const token = process.env.GITHUB_TOKEN || '';
  let owner = process.env.GITHUB_OWNER || 'Inkesk-Dozing';
  if (owner.toLowerCase() === 'inksk-dozing') owner = 'Inkesk-Dozing';
  const repo = process.env.GITHUB_REPO || 'DevBuildz';
  const branch = 'main';

  if (!token) {
    const err = { error: 'GITHUB_TOKEN environment secret is not configured on the hosted backend.' };
    if (typeof res.status === 'function') return res.status(500).json(err);
    res.writeHead(500, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify(err));
  }

  // 1. GET /api/github/file?path=...
  if (req.method === 'GET') {
    let filePath = req.query?.path;
    if (!filePath) {
      try {
        const u = new URL(req.url, 'http://localhost');
        filePath = u.searchParams.get('path');
      } catch {}
    }

    if (!filePath) {
      const err = { error: 'Missing path query parameter.' };
      if (typeof res.status === 'function') return res.status(400).json(err);
      res.writeHead(400, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify(err));
    }

    // Security: Only allow repo paths, prevent path traversal
    if (filePath.includes('..') || filePath.startsWith('/') || filePath.startsWith('\\')) {
      const err = { error: 'Invalid file path traversal attempt.' };
      if (typeof res.status === 'function') return res.status(403).json(err);
      res.writeHead(403, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify(err));
    }

    try {
      const ghRes = await fetch(
        `https://api.github.com/repos/${owner}/${repo}/contents/${filePath}?ref=${branch}`,
        {
          headers: {
            Accept: 'application/vnd.github.v3+json',
            Authorization: `Bearer ${token}`,
            'User-Agent': 'DevBuildz-Shared-Backend'
          }
        }
      );

      if (!ghRes.ok) {
        const errData = await ghRes.json().catch(() => ({}));
        const status = ghRes.status;
        const err = { error: errData.message || `Failed to fetch file (HTTP ${status})` };
        if (typeof res.status === 'function') return res.status(status).json(err);
        res.writeHead(status, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify(err));
      }

      const data = await ghRes.json();
      const content = data.content ? Buffer.from(data.content.replace(/\n/g, ''), 'base64').toString('utf-8') : '';
      const payload = { content, sha: data.sha, path: data.path };
      if (typeof res.status === 'function') return res.status(200).json(payload);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify(payload));
    } catch (err) {
      const errPayload = { error: err.message || 'Server error' };
      if (typeof res.status === 'function') return res.status(500).json(errPayload);
      res.writeHead(500, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify(errPayload));
    }
  }

  // 2. PUT /api/github/file
  if (req.method === 'PUT') {
    let body = req.body;
    if (typeof body === 'string') {
      try {
        body = JSON.parse(body);
      } catch {
        const err = { error: 'Invalid JSON request payload.' };
        if (typeof res.status === 'function') return res.status(400).json(err);
        res.writeHead(400, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify(err));
      }
    }

    const { path: filePath, content, message, sha } = body || {};
    if (!filePath || content === undefined || !message) {
      const err = { error: 'Missing path, content, or message in request body.' };
      if (typeof res.status === 'function') return res.status(400).json(err);
      res.writeHead(400, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify(err));
    }

    // Security: Only allow repo paths, prevent path traversal
    if (filePath.includes('..') || filePath.startsWith('/') || filePath.startsWith('\\')) {
      const err = { error: 'Invalid file path traversal attempt.' };
      if (typeof res.status === 'function') return res.status(403).json(err);
      res.writeHead(403, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify(err));
    }

    const base64Content = Buffer.from(content, 'utf-8').toString('base64');
    const ghPayload = {
      message,
      content: base64Content,
      branch
    };

    if (sha) {
      ghPayload.sha = sha;
    } else {
      try {
        const existingFileRes = await fetch(
          `https://api.github.com/repos/${owner}/${repo}/contents/${filePath}?ref=${branch}`,
          {
            headers: {
              Accept: 'application/vnd.github.v3+json',
              Authorization: `Bearer ${token}`,
              'User-Agent': 'DevBuildz-Shared-Backend'
            }
          }
        );
        if (existingFileRes.ok) {
          const existingData = await existingFileRes.json();
          if (existingData.sha) {
            ghPayload.sha = existingData.sha;
          }
        }
      } catch {
        // New file
      }
    }

    try {
      const ghRes = await fetch(
        `https://api.github.com/repos/${owner}/${repo}/contents/${filePath}`,
        {
          method: 'PUT',
          headers: {
            Accept: 'application/vnd.github.v3+json',
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
            'User-Agent': 'DevBuildz-Shared-Backend'
          },
          body: JSON.stringify(ghPayload)
        }
      );

      if (!ghRes.ok) {
        const errData = await ghRes.json().catch(() => ({}));
        const status = ghRes.status;
        const err = { error: errData.message || `Failed to commit file (HTTP ${status})` };
        if (typeof res.status === 'function') return res.status(status).json(err);
        res.writeHead(status, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify(err));
      }

      const data = await ghRes.json();
      const payload = { success: true, commit: data.commit, content: data.content };
      if (typeof res.status === 'function') return res.status(200).json(payload);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify(payload));
    } catch (err) {
      const errPayload = { error: err.message || 'Server error' };
      if (typeof res.status === 'function') return res.status(500).json(errPayload);
      res.writeHead(500, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify(errPayload));
    }
  }

  if (typeof res.status === 'function') return res.status(405).json({ error: 'Method not allowed' });
  res.writeHead(405, { 'Content-Type': 'application/json' });
  return res.end(JSON.stringify({ error: 'Method not allowed' }));
}
