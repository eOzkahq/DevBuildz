// Netlify Serverless Function: GitHub OAuth Callback
// Path: /.netlify/functions/oauth-callback -> /api/auth/github/callback

export default async (req) => {
  const clientId = (process.env.GITHUB_CLIENT_ID || '').trim();
  const clientSecret = (process.env.GITHUB_CLIENT_SECRET || '').trim();
  const reqUrl = new URL(req.url);

  const code = reqUrl.searchParams.get('code');
  const rawState = reqUrl.searchParams.get('state') || '';
  const oauthError = reqUrl.searchParams.get('error');

  let returnTo = reqUrl.origin;
  try {
    if (rawState) {
      const decoded = JSON.parse(Buffer.from(rawState, 'base64url').toString('utf-8'));
      if (decoded && typeof decoded.returnTo === 'string' && decoded.returnTo.startsWith('http')) {
        returnTo = decoded.returnTo;
      }
    }
  } catch {
    // Fallback to request origin
  }

  if (oauthError) {
    const errRedirect = new URL(returnTo);
    errRedirect.hash = `gh_oauth_error=${encodeURIComponent(oauthError)}`;
    return Response.redirect(errRedirect.toString(), 302);
  }

  if (!code || !clientId || !clientSecret) {
    const errRedirect = new URL(returnTo);
    errRedirect.hash = `gh_oauth_error=${encodeURIComponent('Missing OAuth code or server client credentials.')}`;
    return Response.redirect(errRedirect.toString(), 302);
  }

  try {
    const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        client_id: clientId,
        client_secret: clientSecret,
        code
      })
    });

    const tokenData = await tokenRes.json();
    if (!tokenRes.ok || !tokenData.access_token) {
      const msg = tokenData.error_description || tokenData.error || 'Failed to exchange OAuth code.';
      const errRedirect = new URL(returnTo);
      errRedirect.hash = `gh_oauth_error=${encodeURIComponent(msg)}`;
      return Response.redirect(errRedirect.toString(), 302);
    }

    const successRedirect = new URL(returnTo);
    const params = new URLSearchParams({
      gh_oauth_token: tokenData.access_token,
      gh_oauth_scope: tokenData.scope || 'repo,read:user'
    });
    successRedirect.hash = params.toString();
    return Response.redirect(successRedirect.toString(), 302);
  } catch (err) {
    const errRedirect = new URL(returnTo);
    errRedirect.hash = `gh_oauth_error=${encodeURIComponent(err.message || 'OAuth exchange failed')}`;
    return Response.redirect(errRedirect.toString(), 302);
  }
};

export const config = {
  path: '/api/auth/github/callback'
};
