// Netlify Serverless Function: GitHub File Read/Write Operations
// Path: /.netlify/functions/file -> /api/github/file

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, x-backend-url, Cache-Control, Pragma',
  'Cache-Control': 'no-cache, no-store, must-revalidate',
  'Pragma': 'no-cache',
  'Expires': '0',
  'Content-Type': 'application/json; charset=utf-8'
};

function sanitizePath(rawPath) {
  if (!rawPath) return '';
  return rawPath
    .replace(/^[\/\\]+/, '')
    .replace(/\.\.[\/\\]/g, '')
    .replace(/\\/g, '/');
}

async function handleGet(pathParam, authHeader) {
  const serverToken = (process.env.GITHUB_TOKEN || '').trim();
  const userToken = (authHeader || '').replace(/^Bearer\s+/i, '').trim();
  const token = serverToken || userToken;
  let owner = (process.env.GITHUB_OWNER || 'eOzkahq').trim();
  if (owner.toLowerCase() === 'inksk-dozing' || owner.toLowerCase() === 'inkesk-dozing') owner = 'eOzkahq';
  const repo = (process.env.GITHUB_REPO || 'DevBuildz').trim();
  const branch = (process.env.GITHUB_BRANCH || 'main').trim();

  if (!token) {
    return {
      status: 401,
      data: { error: 'GITHUB_TOKEN is not configured on Netlify backend.' }
    };
  }

  const cleanPath = sanitizePath(pathParam);
  if (!cleanPath) {
    return {
      status: 400,
      data: { error: 'Missing or invalid "path" query parameter.' }
    };
  }

  try {
    const ghRes = await fetch(
      `https://api.github.com/repos/${owner}/${repo}/contents/${cleanPath}?ref=${branch}`,
      {
        headers: {
          Accept: 'application/vnd.github.v3+json',
          Authorization: `Bearer ${token}`,
          'User-Agent': 'DevBuildz-Netlify-Backend'
        },
        cache: 'no-store'
      }
    );

    if (!ghRes.ok) {
      const errData = await ghRes.json().catch(() => ({}));
      return {
        status: ghRes.status,
        data: { error: errData.message || `Failed to fetch file (HTTP ${ghRes.status})` }
      };
    }

    const data = await ghRes.json();
    const content = data.content
      ? Buffer.from(data.content.replace(/\n/g, ''), 'base64').toString('utf-8')
      : '';

    return {
      status: 200,
      data: { content, sha: data.sha, path: data.path }
    };
  } catch (err) {
    return {
      status: 500,
      data: { error: err.message || 'Error communicating with GitHub API.' }
    };
  }
}

async function handlePut(payload, authHeader) {
  const serverToken = (process.env.GITHUB_TOKEN || '').trim();
  const userToken = (authHeader || '').replace(/^Bearer\s+/i, '').trim();
  const token = serverToken || userToken;
  let owner = (process.env.GITHUB_OWNER || 'eOzkahq').trim();
  if (owner.toLowerCase() === 'inksk-dozing' || owner.toLowerCase() === 'inkesk-dozing') owner = 'eOzkahq';
  const repo = (process.env.GITHUB_REPO || 'DevBuildz').trim();
  const branch = (process.env.GITHUB_BRANCH || 'main').trim();

  if (!token) {
    return {
      status: 401,
      data: { error: 'GITHUB_TOKEN is not configured on Netlify backend.' }
    };
  }

  if (userToken) {
    const verifyRes = await fetch('https://api.github.com/user', {
      headers: {
        Accept: 'application/vnd.github.v3+json',
        Authorization: `Bearer ${userToken}`,
        'User-Agent': 'DevBuildz-Netlify-Backend'
      }
    });
    if (!verifyRes.ok) {
      return {
        status: 401,
        data: { error: 'Invalid GitHub user session. Please sign in again.' }
      };
    }
  }

  const { path: rawPath, content, message, sha } = payload || {};
  const cleanPath = sanitizePath(rawPath);

  if (!cleanPath || content === undefined || !message) {
    return {
      status: 400,
      data: { error: 'Missing path, content, or message in request body.' }
    };
  }

  const base64Content = Buffer.from(content, 'utf-8').toString('base64');
  const ghPayload = {
    message,
    content: base64Content,
    branch
  };

  // 1. Resolve SHA if not provided by caller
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
            'User-Agent': 'DevBuildz-Netlify-Backend'
          },
          cache: 'no-store'
        }
      );
      if (checkRes.ok) {
        const existingData = await checkRes.json();
        if (existingData.sha) {
          ghPayload.sha = existingData.sha;
        }
      }
    } catch {
      // New file creation if lookup fails or file not found
    }
  }

  // 2. Commit update to GitHub
  try {
    const ghRes = await fetch(
      `https://api.github.com/repos/${owner}/${repo}/contents/${cleanPath}`,
      {
        method: 'PUT',
        headers: {
          Accept: 'application/vnd.github.v3+json',
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
          'User-Agent': 'DevBuildz-Netlify-Backend'
        },
        body: JSON.stringify(ghPayload)
      }
    );

    if (!ghRes.ok) {
      const errData = await ghRes.json().catch(() => ({}));
      return {
        status: ghRes.status,
        data: { error: errData.message || `Failed to commit to GitHub (HTTP ${ghRes.status})` }
      };
    }

    const data = await ghRes.json();
    return {
      status: 200,
      data: { success: true, commit: data.commit, content: data.content }
    };
  } catch (err) {
    return {
      status: 500,
      data: { error: err.message || 'Error sending commit to GitHub API.' }
    };
  }
}

// Netlify Functions v2 (Standard Web API)
export default async (req, context) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: CORS_HEADERS
    });
  }

  const url = new URL(req.url);
  const authHeader = req.headers.get('authorization') || '';

  if (req.method === 'GET') {
    const pathParam = url.searchParams.get('path');
    const result = await handleGet(pathParam, authHeader);
    return new Response(JSON.stringify(result.data), {
      status: result.status,
      headers: CORS_HEADERS
    });
  }

  if (req.method === 'PUT' || req.method === 'POST') {
    let payload = {};
    try {
      payload = await req.json();
    } catch {
      return new Response(JSON.stringify({ error: 'Invalid JSON payload.' }), {
        status: 400,
        headers: CORS_HEADERS
      });
    }

    const result = await handlePut(payload, authHeader);
    return new Response(JSON.stringify(result.data), {
      status: result.status,
      headers: CORS_HEADERS
    });
  }

  return new Response(JSON.stringify({ error: `Method ${req.method} not allowed.` }), {
    status: 405,
    headers: CORS_HEADERS
  });
};

// Netlify Functions v1 (Legacy Lambda Fallback)
export const handler = async (event, context) => {
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 204,
      headers: CORS_HEADERS,
      body: ''
    };
  }

  const authHeader = event.headers?.authorization || event.headers?.Authorization || '';

  if (event.httpMethod === 'GET') {
    const pathParam = event.queryStringParameters?.path;
    const result = await handleGet(pathParam, authHeader);
    return {
      statusCode: result.status,
      headers: CORS_HEADERS,
      body: JSON.stringify(result.data)
    };
  }

  if (event.httpMethod === 'PUT' || event.httpMethod === 'POST') {
    let payload = {};
    try {
      payload = JSON.parse(event.body || '{}');
    } catch {
      return {
        statusCode: 400,
        headers: CORS_HEADERS,
        body: JSON.stringify({ error: 'Invalid JSON payload.' })
      };
    }

    const result = await handlePut(payload, authHeader);
    return {
      statusCode: result.status,
      headers: CORS_HEADERS,
      body: JSON.stringify(result.data)
    };
  }

  return {
    statusCode: 405,
    headers: CORS_HEADERS,
    body: JSON.stringify({ error: `Method ${event.httpMethod} not allowed.` })
  };
};

export const config = {
  path: "/api/github/file"
};

