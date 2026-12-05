import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import type { Plugin } from 'vite';

const currentDir = import.meta.dirname || path.dirname(fileURLToPath(import.meta.url));

export interface EnvConfig {
  token: string;
  owner: string;
  repo: string;
  clientId: string;
  clientSecret: string;
  oauthRedirectUri: string;
  envExists: boolean;
  activeEnvPath?: string;
}

export function loadEnvConfig(baseDir: string = currentDir): EnvConfig {
  const rootDir = path.resolve(baseDir, '..');
  const envCandidates = [
    path.join(rootDir, '.env.local'),
    path.join(baseDir, '.env.local'),
    path.join(rootDir, '.env'),
    path.join(baseDir, '.env')
  ];

  let envExists = false;
  let activeEnvPath: string | undefined = undefined;
  const config: Record<string, string> = {};

  for (const envPath of envCandidates) {
    if (fs.existsSync(envPath)) {
      envExists = true;
      if (!activeEnvPath) activeEnvPath = envPath;
      try {
        const content = fs.readFileSync(envPath, 'utf-8');
        for (const line of content.split(/\r?\n/)) {
          const trimmed = line.trim();
          if (!trimmed || trimmed.startsWith('#')) continue;
          const eqIdx = trimmed.indexOf('=');
          if (eqIdx !== -1) {
            const key = trimmed.slice(0, eqIdx).trim();
            let val = trimmed.slice(eqIdx + 1).trim();
            if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
              val = val.slice(1, -1);
            }
            if (key && !(key in config)) {
              config[key] = val;
            }
          }
        }
      } catch {
        // Ignore read errors
      }
    }
  }

  const token = config['GITHUB_TOKEN'] || process.env.GITHUB_TOKEN || '';
  let owner = config['GITHUB_OWNER'] || process.env.GITHUB_OWNER || 'eOzkahq';
  if (owner.toLowerCase() === 'inksk-dozing' || owner.toLowerCase() === 'inkesk-dozing') {
    owner = 'eOzkahq';
  }
  const repo = config['GITHUB_REPO'] || process.env.GITHUB_REPO || 'DevBuildz';
  const clientId = (config['GITHUB_CLIENT_ID'] || process.env.GITHUB_CLIENT_ID || '').trim();
  const clientSecret = (config['GITHUB_CLIENT_SECRET'] || process.env.GITHUB_CLIENT_SECRET || '').trim();
  const oauthRedirectUri = (config['OAUTH_REDIRECT_URI'] || process.env.OAUTH_REDIRECT_URI || '').trim();

  return { token, owner, repo, clientId, clientSecret, oauthRedirectUri, envExists, activeEnvPath };
}

export function createGithubApiMiddleware(baseDir: string = currentDir) {
  return async (req: any, res: any, next: any) => {
    // CORS & Private Network Access support for cross-origin or GitHub Pages connections
    const origin = req.headers?.origin || '*';
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-backend-url, Cache-Control, Pragma');
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Private-Network', 'true');
    res.setHeader('Access-Control-Max-Age', '86400');

    if (req.method === 'OPTIONS') {
      res.writeHead(204);
      return res.end();
    }

    const rawUrl = req.url || '';

    // Handle local GitHub OAuth endpoints
    if (rawUrl.includes('/api/auth/github/')) {
      const host = req.headers?.host || 'localhost:5173';
      const proto = req.headers?.['x-forwarded-proto'] || 'http';
      const baseOrigin = `${proto}://${host}`;
      const parsedAuthUrl = new URL(rawUrl, baseOrigin);
      const { clientId, clientSecret, oauthRedirectUri } = loadEnvConfig(baseDir);

      if (parsedAuthUrl.pathname.endsWith('/api/auth/github/login')) {
        if (!clientId) {
          res.writeHead(500, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({
            error: 'GITHUB_CLIENT_ID is not configured in .env.local.',
            setupInstruction: 'Add GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET to .env.local.'
          }));
        }
        const returnTo = parsedAuthUrl.searchParams.get('return_to') || baseOrigin;
        const callbackUrl = oauthRedirectUri || `${baseOrigin}/api/auth/github/callback`;
        const statePayload = Buffer.from(
          JSON.stringify({ nonce: crypto.randomBytes(12).toString('hex'), returnTo }),
          'utf-8'
        ).toString('base64url');

        const authorizeUrl = new URL('https://github.com/login/oauth/authorize');
        authorizeUrl.searchParams.set('client_id', clientId);
        authorizeUrl.searchParams.set('redirect_uri', callbackUrl);
        authorizeUrl.searchParams.set('scope', 'repo read:user');
        authorizeUrl.searchParams.set('state', statePayload);

        res.writeHead(302, { Location: authorizeUrl.toString() });
        return res.end();
      }

      if (parsedAuthUrl.pathname.endsWith('/api/auth/github/callback')) {
        const code = parsedAuthUrl.searchParams.get('code');
        const rawState = parsedAuthUrl.searchParams.get('state') || '';
        const oauthError = parsedAuthUrl.searchParams.get('error');
        let returnTo = baseOrigin;
        try {
          if (rawState) {
            const decoded = JSON.parse(Buffer.from(rawState, 'base64url').toString('utf-8'));
            if (decoded?.returnTo && typeof decoded.returnTo === 'string') {
              returnTo = decoded.returnTo;
            }
          }
        } catch {}

        if (oauthError || !code || !clientId || !clientSecret) {
          const errRedirect = new URL(returnTo);
          errRedirect.hash = `gh_oauth_error=${encodeURIComponent(oauthError || 'Missing OAuth code or client credentials.')}`;
          res.writeHead(302, { Location: errRedirect.toString() });
          return res.end();
        }

        try {
          const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
            method: 'POST',
            headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
            body: JSON.stringify({ client_id: clientId, client_secret: clientSecret, code })
          });
          const tokenData = await tokenRes.json();
          if (!tokenRes.ok || !tokenData.access_token) {
            const errRedirect = new URL(returnTo);
            errRedirect.hash = `gh_oauth_error=${encodeURIComponent(tokenData.error_description || tokenData.error || 'OAuth exchange failed')}`;
            res.writeHead(302, { Location: errRedirect.toString() });
            return res.end();
          }

          const successRedirect = new URL(returnTo);
          successRedirect.hash = new URLSearchParams({
            gh_oauth_token: tokenData.access_token,
            gh_oauth_scope: tokenData.scope || 'repo,read:user'
          }).toString();
          res.writeHead(302, { Location: successRedirect.toString() });
          return res.end();
        } catch (err: any) {
          const errRedirect = new URL(returnTo);
          errRedirect.hash = `gh_oauth_error=${encodeURIComponent(err.message || 'OAuth exchange failed')}`;
          res.writeHead(302, { Location: errRedirect.toString() });
          return res.end();
        }
      }
    }

    if (!rawUrl.includes('/api/github/')) {
      return next();
    }

    // Always prevent caching of API responses
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');

    // Parse URL path and query
    const parsedUrl = new URL(rawUrl, 'http://localhost');
    const pathname = parsedUrl.pathname;

    // 1. GET /api/github/session
    if (req.method === 'GET' && pathname.endsWith('/api/github/session')) {
      const { token: serverToken, owner, repo, clientId, envExists } = loadEnvConfig(baseDir);
      const userToken = (req.headers?.authorization || '').replace(/^Bearer\s+/i, '').trim();

      if (!userToken) {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({
          authenticated: false,
          configured: Boolean(serverToken),
          oauthConfigured: Boolean(clientId),
          envExists,
          owner,
          repo,
          branch: 'main',
          message: 'Sign in with GitHub to link your account and get your DevBuildz ID.'
        }));
      }

      try {
        const ghRes = await fetch('https://api.github.com/user', {
          headers: {
            Accept: 'application/vnd.github.v3+json',
            Authorization: `Bearer ${userToken}`,
            'User-Agent': 'DevBuildz-Dashboard'
          }
        });

        if (!ghRes.ok) {
          res.writeHead(200, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({
            authenticated: false,
            configured: Boolean(serverToken),
            envExists: true,
            owner,
            repo,
            error: `GitHub token verification failed (HTTP ${ghRes.status}).`
          }));
        }

        const user = await ghRes.json();
        let devbuildzId = `DBZ-GH-${user.id}`;

        if (serverToken) {
          const usersPath = 'data/users.json';
          let users: any[] = [];
          let sha: string | undefined = undefined;
          try {
            const uRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/contents/${usersPath}?ref=main`, {
              headers: {
                Accept: 'application/vnd.github.v3+json',
                Authorization: `Bearer ${serverToken}`,
                'User-Agent': 'DevBuildz-Dashboard'
              }
            });
            if (uRes.ok) {
              const uData = await uRes.json();
              sha = uData.sha;
              const parsed = JSON.parse(Buffer.from(uData.content.replace(/\n/g, ''), 'base64').toString('utf-8'));
              if (Array.isArray(parsed)) users = parsed;
            }
          } catch {}

          const now = new Date().toISOString();
          let existing = users.find((u) => u.githubId === user.id || (u.username && u.username.toLowerCase() === user.login.toLowerCase()));
          let needsCommit = false;
          if (!existing) {
            const maxId = users.reduce((max, u) => (typeof u.id === 'number' && u.id > max ? u.id : max), 0);
            const nextId = maxId + 1;
            existing = {
              id: nextId,
              devbuildzId: `DBZ-${String(nextId).padStart(4, '0')}`,
              githubId: user.id,
              username: user.login,
              name: user.name || user.login,
              avatarUrl: user.avatar_url,
              createdAt: now,
              lastSeenAt: now
            };
            users.push(existing);
            needsCommit = true;
          } else if (existing.username !== user.login || existing.avatarUrl !== user.avatar_url || existing.githubId !== user.id) {
            existing.username = user.login;
            existing.avatarUrl = user.avatar_url;
            existing.githubId = user.id;
            existing.name = user.name || user.login;
            existing.lastSeenAt = now;
            needsCommit = true;
          }
          devbuildzId = existing.devbuildzId;

          if (needsCommit) {
            const payload: Record<string, any> = {
              message: `chore(users): register DevBuildz user ${existing.devbuildzId} (@${existing.username})`,
              content: Buffer.from(JSON.stringify(users, null, 2), 'utf-8').toString('base64'),
              branch: 'main'
            };
            if (sha) payload.sha = sha;
            await fetch(`https://api.github.com/repos/${owner}/${repo}/contents/${usersPath}`, {
              method: 'PUT',
              headers: {
                Accept: 'application/vnd.github.v3+json',
                Authorization: `Bearer ${serverToken}`,
                'Content-Type': 'application/json',
                'User-Agent': 'DevBuildz-Dashboard'
              },
              body: JSON.stringify(payload)
            }).catch(() => {});
          }
        }

        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({
          authenticated: true,
          configured: Boolean(serverToken),
          envExists: true,
          username: user.login,
          avatarUrl: user.avatar_url,
          githubId: user.id,
          devbuildzId,
          owner,
          repo,
          branch: 'main',
          shared: false,
          backendHost: req.headers?.host || 'localhost:5173'
        }));
      } catch (err: any) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ error: err.message || 'Internal server error' }));
      }
    }

    // 2. GET /api/github/file?path=...
    if (req.method === 'GET' && pathname.endsWith('/api/github/file')) {
      const { token: serverToken, owner, repo } = loadEnvConfig(baseDir);
      const userToken = (req.headers?.authorization || '').replace(/^Bearer\s+/i, '').trim();
      const token = serverToken || userToken;
      if (!token) {
        res.writeHead(401, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ error: 'No GitHub token configured in .env.local on server.' }));
      }

      const filePath = parsedUrl.searchParams.get('path');
      if (!filePath) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ error: 'Missing path parameter.' }));
      }

      try {
        const ghRes = await fetch(
          `https://api.github.com/repos/${owner}/${repo}/contents/${filePath}?ref=main`,
          {
            headers: {
              Accept: 'application/vnd.github.v3+json',
              Authorization: `Bearer ${token}`,
              'User-Agent': 'DevBuildz-Dashboard'
            }
          }
        );

        if (!ghRes.ok) {
          const errData = await ghRes.json().catch(() => ({}));
          res.writeHead(ghRes.status, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({ error: errData.message || `Failed to fetch file (HTTP ${ghRes.status})` }));
        }

        const data = await ghRes.json();
        const content = data.content ? Buffer.from(data.content.replace(/\n/g, ''), 'base64').toString('utf-8') : '';
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ content, sha: data.sha, path: data.path }));
      } catch (err: any) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ error: err.message || 'Internal server error' }));
      }
    }

    // 3. PUT /api/github/file
    if (req.method === 'PUT' && pathname.endsWith('/api/github/file')) {
      const { token: serverToken, owner, repo } = loadEnvConfig(baseDir);
      const userToken = (req.headers?.authorization || '').replace(/^Bearer\s+/i, '').trim();
      const token = serverToken || userToken;
      if (!token) {
        res.writeHead(401, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ error: 'No GitHub token configured in .env.local on server.' }));
      }

      let body = '';
      req.on('data', (chunk: any) => { body += chunk; });
      req.on('end', async () => {
        try {
          const payload = JSON.parse(body);
          const { path: filePath, content, message, sha } = payload;
          if (!filePath || content === undefined || !message) {
            res.writeHead(400, { 'Content-Type': 'application/json' });
            return res.end(JSON.stringify({ error: 'Missing path, content, or message in request body.' }));
          }

          const base64Content = Buffer.from(content, 'utf-8').toString('base64');
          const ghPayload: Record<string, any> = {
            message,
            content: base64Content,
            branch: 'main'
          };

          if (sha) {
            ghPayload.sha = sha;
          } else {
            try {
              const existingFileRes = await fetch(
                `https://api.github.com/repos/${owner}/${repo}/contents/${filePath}?ref=main`,
                {
                  headers: {
                    Accept: 'application/vnd.github.v3+json',
                    Authorization: `Bearer ${token}`,
                    'User-Agent': 'DevBuildz-Dashboard'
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
              // New file creation
            }
          }

          // Commit to GitHub repository
          const ghRes = await fetch(
            `https://api.github.com/repos/${owner}/${repo}/contents/${filePath}`,
            {
              method: 'PUT',
              headers: {
                Accept: 'application/vnd.github.v3+json',
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
                'User-Agent': 'DevBuildz-Dashboard'
              },
              body: JSON.stringify(ghPayload)
            }
          );

          if (!ghRes.ok) {
            const errData = await ghRes.json().catch(() => ({}));
            res.writeHead(ghRes.status, { 'Content-Type': 'application/json' });
            return res.end(JSON.stringify({ error: errData.message || `Failed to commit file (HTTP ${ghRes.status})` }));
          }

          const data = await ghRes.json();

          // CRITICAL FIX: Synchronously mirror the updated file to local repository disk
          // so local dashboard queries reflect the saved changes immediately!
          try {
            const rootDir = path.resolve(baseDir, '..');
            const targetLocalPath = path.resolve(rootDir, filePath);
            fs.mkdirSync(path.dirname(targetLocalPath), { recursive: true });
            fs.writeFileSync(targetLocalPath, content, 'utf-8');

            if (filePath.startsWith('data/')) {
              const filename = path.basename(filePath);
              const pubPath = path.resolve(baseDir, 'public', 'data', filename);
              const distPath = path.resolve(baseDir, 'dist', 'data', filename);
              fs.mkdirSync(path.dirname(pubPath), { recursive: true });
              fs.writeFileSync(pubPath, content, 'utf-8');
              if (fs.existsSync(path.dirname(distPath))) {
                fs.writeFileSync(distPath, content, 'utf-8');
              }
            }
          } catch (mirrorErr) {
            console.warn('[Sync] Local disk mirror warning:', mirrorErr);
          }

          res.writeHead(200, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({ success: true, commit: data.commit, content: data.content }));
        } catch (err: any) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({ error: err.message || 'Invalid JSON request payload.' }));
        }
      });
      return;
    }

    next();
  };
}

export function githubApiPlugin(): Plugin {
  return {
    name: 'github-api-plugin',
    configureServer(server) {
      server.middlewares.use(createGithubApiMiddleware(currentDir));
    },
    configurePreviewServer(server) {
      server.middlewares.use(createGithubApiMiddleware(currentDir));
    }
  };
}
