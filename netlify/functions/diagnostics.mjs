// Netlify Serverless Function: Safe Diagnostic Endpoint
// Path: /.netlify/functions/diagnostics -> /api/github/diagnostics
// NEVER returns the token value. Safe to expose publicly.

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Cache-Control': 'no-cache, no-store, must-revalidate',
  'Pragma': 'no-cache',
  'Content-Type': 'application/json; charset=utf-8'
};

async function runDiagnostics() {
  const tokenRaw = process.env.GITHUB_TOKEN || '';
  const token = tokenRaw.trim();
  let ownerRaw = process.env.GITHUB_OWNER || 'Inkesk-Dozing';
  if (ownerRaw.toLowerCase() === 'inksk-dozing') ownerRaw = 'Inkesk-Dozing';
  const repo = (process.env.GITHUB_REPO || 'DevBuildz').trim();
  const branch = (process.env.GITHUB_BRANCH || 'main').trim();

  const report = {
    timestamp: new Date().toISOString(),
    backend: {
      available: true,
      runtime: 'Netlify Functions',
      functionName: 'diagnostics'
    },
    token: {
      configured: token.length > 0,
      length: token.length,
      prefix: token.length >= 8 ? token.slice(0, 8) + '...' : '(empty)',
      // NEVER returning the actual token
    },
    config: {
      owner: ownerRaw,
      repo,
      branch
    },
    github: {
      authenticated: false,
      username: null,
      error: null
    }
  };

  if (!token) {
    report.github.error = 'GITHUB_TOKEN env var is empty or not set. Go to Netlify Dashboard → Site configuration → Environment variables and add GITHUB_TOKEN.';
    return report;
  }

  // Attempt GitHub auth without revealing token
  try {
    const ghRes = await fetch('https://api.github.com/user', {
      headers: {
        Accept: 'application/vnd.github.v3+json',
        Authorization: `Bearer ${token}`,
        'User-Agent': 'DevBuildz-Diagnostics'
      }
    });

    if (!ghRes.ok) {
      report.github.error = `GitHub API responded with HTTP ${ghRes.status}. Token may be expired, revoked, or lack required scopes.`;
    } else {
      const user = await ghRes.json();
      report.github.authenticated = true;
      report.github.username = user.login;
    }
  } catch (err) {
    report.github.error = `Network error reaching GitHub API: ${err.message}`;
  }

  // Verify repo access if authed
  if (report.github.authenticated) {
    try {
      const repoRes = await fetch(
        `https://api.github.com/repos/${ownerRaw}/${repo}`,
        {
          headers: {
            Accept: 'application/vnd.github.v3+json',
            Authorization: `Bearer ${token}`,
            'User-Agent': 'DevBuildz-Diagnostics'
          }
        }
      );
      report.github.repoAccessible = repoRes.ok;
      report.github.repoHttpStatus = repoRes.status;
    } catch (e) {
      report.github.repoAccessible = false;
      report.github.repoError = e.message;
    }
  }

  return report;
}

// Netlify Functions v2
export default async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }
  const report = await runDiagnostics();
  return new Response(JSON.stringify(report, null, 2), {
    status: 200,
    headers: CORS_HEADERS
  });
};

// Netlify Functions v1 (Legacy Fallback)
export const handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers: CORS_HEADERS, body: '' };
  }
  const report = await runDiagnostics();
  return {
    statusCode: 200,
    headers: CORS_HEADERS,
    body: JSON.stringify(report, null, 2)
  };
};

export const config = {
  path: '/api/github/diagnostics'
};
