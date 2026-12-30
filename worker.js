/**
 * Cloudflare Worker entrypoint:
 * - Handles GitHub OAuth (/auth and /callback) for Sveltia CMS (/admin/)
 * - Serves all static Astro assets from ./dist via env.ASSETS
 */

function renderOAuthResponse(status, content) {
  const payload = JSON.stringify(content);
  const html = `<!doctype html>
<html>
  <head><meta charset="utf-8" /><title>Authorizing...</title></head>
  <body>
    <script>
      (function () {
        function receiveMessage(e) {
          window.opener.postMessage(
            'authorization:github:${status}:' + ${JSON.stringify(payload)},
            e.origin
          );
          window.removeEventListener('message', receiveMessage, false);
          window.close();
        }
        window.addEventListener('message', receiveMessage, false);
        window.opener.postMessage('authorizing:github', '*');
      })();
    </script>
  </body>
</html>`;
  return new Response(html, {
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // 1. OAuth Step 1: Redirect to GitHub
    if (url.pathname === '/auth' || url.pathname === '/api/auth') {
      if (!env.GITHUB_CLIENT_ID) {
        return new Response('Missing GITHUB_CLIENT_ID secret in Cloudflare Worker.', { status: 500 });
      }
      const state = crypto.randomUUID();
      const redirectUri = `${url.origin}/callback`;
      const authUrl = new URL('https://github.com/login/oauth/authorize');
      authUrl.searchParams.set('client_id', env.GITHUB_CLIENT_ID);
      authUrl.searchParams.set('redirect_uri', redirectUri);
      authUrl.searchParams.set('scope', 'repo,user');
      authUrl.searchParams.set('state', state);
      return Response.redirect(authUrl.toString(), 302);
    }

    // 2. OAuth Step 2: Exchange code for access token
    if (url.pathname === '/callback' || url.pathname === '/api/callback') {
      const code = url.searchParams.get('code');
      if (!code) {
        return renderOAuthResponse('error', { error: 'Missing authorization code' });
      }
      if (!env.GITHUB_CLIENT_ID || !env.GITHUB_CLIENT_SECRET) {
        return renderOAuthResponse('error', { error: 'Missing GitHub OAuth credentials' });
      }

      try {
        const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            client_id: env.GITHUB_CLIENT_ID,
            client_secret: env.GITHUB_CLIENT_SECRET,
            code,
          }),
        });
        const data = await tokenRes.json();
        if (data.error || !data.access_token) {
          return renderOAuthResponse('error', { error: data.error_description || data.error || 'Token exchange failed' });
        }
        return renderOAuthResponse('success', {
          token: data.access_token,
          provider: 'github',
        });
      } catch (err) {
        return renderOAuthResponse('error', { error: err?.message || 'OAuth request failed' });
      }
    }

    // 3. Default: Serve static Astro build from ./dist
    return env.ASSETS.fetch(request);
  },
};
