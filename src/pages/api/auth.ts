// Login del CMS con GitHub (OAuth) – passo 1: reindirizza a GitHub.
// Variabili: GITHUB_OAUTH_CLIENT_ID, GITHUB_OAUTH_CLIENT_SECRET, CMS_ALLOWED_USERS
import type { APIRoute } from 'astro';
export const prerender = false;
const env = (k: string) => process.env[k] || (import.meta.env[k] as string | undefined) || '';

export const GET: APIRoute = ({ url }) => {
  const clientId = env('GITHUB_OAUTH_CLIENT_ID');
  if (!clientId) return new Response('Login del pannello non configurato: manca GITHUB_OAUTH_CLIENT_ID.', { status: 503 });
  const state = crypto.randomUUID();
  const gh = new URL('https://github.com/login/oauth/authorize');
  gh.searchParams.set('client_id', clientId);
  gh.searchParams.set('redirect_uri', new URL('/api/callback', url.origin).href);
  gh.searchParams.set('scope', url.searchParams.get('scope') || 'repo,user');
  gh.searchParams.set('state', state);
  const secure = url.protocol === 'https:' ? '; Secure' : '';
  return new Response(null, {
    status: 302,
    headers: {
      Location: gh.href,
      'Set-Cookie': `cms_oauth_state=${state}; Path=/api; HttpOnly; SameSite=Lax; Max-Age=600${secure}`,
      'Cache-Control': 'no-store',
    },
  });
};
