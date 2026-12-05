export default async function handler(req, res) {
  const clientId = (process.env.GITHUB_CLIENT_ID || '').trim();
  const clientSecret = (process.env.GITHUB_CLIENT_SECRET || '').trim();
  const proto = req.headers['x-forwarded-proto'] || 'https';
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  const baseOrigin = `${proto}://${host}`;
  const reqUrl = new URL(req.url, baseOrigin);

  const code = reqUrl.searchParams.get('code');
  const rawState = reqUrl.searchParams.get('state') || '';
  const oauthError = reqUrl.searchParams.get('error');

  let returnTo = baseOrigin;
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
    return res.redirect(302, errRedirect.toString());
  }

  if (!code || !clientId || !clientSecret) {
    const errRedirect = new URL(returnTo);
    errRedirect.hash = `gh_oauth_error=${encodeURIComponent('Missing OAuth code or server client credentials.')}`;
    return res.redirect(302, errRedirect.toString());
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
      return res.redirect(302, errRedirect.toString());
    }

    const successRedirect = new URL(returnTo);
    const params = new URLSearchParams({
      gh_oauth_token: tokenData.access_token,
      gh_oauth_scope: tokenData.scope || 'repo,read:user'
    });
    successRedirect.hash = params.toString();
    return res.redirect(302, successRedirect.toString());
  } catch (err) {
    const errRedirect = new URL(returnTo);
    errRedirect.hash = `gh_oauth_error=${encodeURIComponent(err.message || 'OAuth exchange failed')}`;
    return res.redirect(302, errRedirect.toString());
  }
}
