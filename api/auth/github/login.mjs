import crypto from 'node:crypto';

export default async function handler(req, res) {
  const clientId = (process.env.GITHUB_CLIENT_ID || '').trim();
  if (!clientId) {
    return res.status(500).json({
      error: 'GITHUB_CLIENT_ID is not configured on Vercel backend.',
      setupInstruction: 'Set GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET in Vercel project environment variables.'
    });
  }

  const proto = req.headers['x-forwarded-proto'] || 'https';
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  const baseOrigin = `${proto}://${host}`;
  const reqUrl = new URL(req.url, baseOrigin);
  const returnTo = reqUrl.searchParams.get('return_to') || baseOrigin;
  const callbackUrl =
    (process.env.OAUTH_REDIRECT_URI || '').trim() ||
    `${baseOrigin}/api/auth/github/callback`;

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
  authorizeUrl.searchParams.set('state', statePayload);

  res.redirect(302, authorizeUrl.toString());
}
