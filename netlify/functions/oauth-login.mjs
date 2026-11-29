// Netlify Serverless Function: GitHub OAuth Login Redirect
// Path: /.netlify/functions/oauth-login -> /api/auth/github/login

import crypto from 'node:crypto';

export default async (req) => {
  const clientId = (process.env.GITHUB_CLIENT_ID || '').trim();
  if (!clientId) {
    return new Response(
      JSON.stringify({
        error: 'GITHUB_CLIENT_ID is not configured on Netlify backend.',
        setupInstruction: 'Set GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET in Netlify environment variables.'
      }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json; charset=utf-8' }
      }
    );
  }

  const reqUrl = new URL(req.url);
  const returnTo = reqUrl.searchParams.get('return_to') || reqUrl.origin;
  const callbackUrl =
    (process.env.OAUTH_REDIRECT_URI || '').trim() ||
    `${reqUrl.origin}/api/auth/github/callback`;

  const statePayload = Buffer.from(
    JSON.stringify({
      nonce: crypto.randomBytes(12).toString('hex'),
      returnTo
    }),
    'utf-8'
  ).toString('base64url');

  const authorizeUrl = new URL('https://github.com/login/oauth/authorize');
  authorizeUrl.searchParams.set('client_id', clientId);
  authorizeUrl.searchParams.set('redirect_uri', callbackUrl);
  authorizeUrl.searchParams.set('scope', 'repo read:user');
  authorizeUrl.searchParams.set('prompt', 'select_account');
  authorizeUrl.searchParams.set('state', statePayload);

  return Response.redirect(authorizeUrl.toString(), 302);
};

export const config = {
  path: '/api/auth/github/login'
};
