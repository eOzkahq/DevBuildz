// Netlify Serverless Function: GitHub Session Check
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

async function handleSession() {
  const token = (process.env.GITHUB_TOKEN || '').trim();
  let owner = (process.env.GITHUB_OWNER || 'Inkesk-Dozing').trim();
  if (owner.toLowerCase() === 'inksk-dozing') {
    owner = 'Inkesk-Dozing';
  }
  const repo = (process.env.GITHUB_REPO || 'DevBuildz').trim();
  const branch = (process.env.GITHUB_BRANCH || 'main').trim();

  if (!token) {
    return {
      status: 200,
      data: {
        authenticated: false,
        configured: false,
        owner,
        repo,
        branch,
        setupInstruction: "Configure GITHUB_TOKEN in Netlify Site configuration -> Environment variables.",
        message: "GITHUB_TOKEN is not configured in Netlify environment variables."
      }
    };
  }

  try {
    const ghRes = await fetch('https://api.github.com/user', {
      headers: {
        Accept: 'application/vnd.github.v3+json',
        Authorization: `Bearer ${token}`,
        'User-Agent': 'DevBuildz-Netlify-Backend'
      }
    });

    if (!ghRes.ok) {
      return {
        status: 200,
        data: {
          authenticated: false,
          configured: true,
          owner,
          repo,
          branch,
          error: `GitHub token verification failed (HTTP ${ghRes.status}). Please check token permissions.`
        }
      };
    }

    const userData = await ghRes.json();
    return {
      status: 200,
      data: {
        authenticated: true,
        configured: true,
        username: userData.login,
        avatarUrl: userData.avatar_url,
        owner,
        repo,
        branch,
        shared: true,
        backend: "Netlify"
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
export default async (req, context) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: CORS_HEADERS
    });
  }

  const result = await handleSession();
  return new Response(JSON.stringify(result.data), {
    status: result.status,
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

  const result = await handleSession();
  return {
    statusCode: result.status,
    headers: CORS_HEADERS,
    body: JSON.stringify(result.data)
  };
};

export const config = {
  path: "/api/github/session"
};

