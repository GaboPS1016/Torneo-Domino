const COOKIE_NAME = 'domino_admin_session';
const SESSION_SECONDS = 8 * 60 * 60;
const encoder = new TextEncoder();

const json = (body, status = 200, headers = {}) => Response.json(body, {
  status,
  headers: { 'Cache-Control': 'no-store', ...headers }
});

function toBase64Url(bytes) {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function fromBase64Url(value) {
  const base64 = value.replace(/-/g, '+').replace(/_/g, '/');
  const binary = atob(base64 + '='.repeat((4 - base64.length % 4) % 4));
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

async function getKey(secret) {
  return crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
}

function getCookie(request) {
  const cookies = request.headers.get('Cookie') || '';
  const pair = cookies.split(';').map((part) => part.trim()).find((part) => part.startsWith(`${COOKIE_NAME}=`));
  return pair ? pair.slice(COOKIE_NAME.length + 1) : '';
}

async function hasSession(request, secret) {
  if (!secret) return false;
  const [payload, signature, extra] = getCookie(request).split('.');
  if (!payload || !signature || extra) return false;
  try {
    const key = await getKey(secret);
    const valid = await crypto.subtle.verify('HMAC', key, fromBase64Url(signature), encoder.encode(payload));
    if (!valid) return false;
    const claims = JSON.parse(new TextDecoder().decode(fromBase64Url(payload)));
    return Number.isFinite(claims.exp) && claims.exp > Date.now();
  } catch (_) {
    return false;
  }
}

export async function onRequestGet({ request, env }) {
  if (!env.ADMIN_PASSWORD || !env.SESSION_SECRET) return json({ error: 'auth_not_configured' }, 503);
  return json({ authenticated: await hasSession(request, env.SESSION_SECRET) });
}

export async function onRequestPost({ request, env }) {
  if (!env.ADMIN_PASSWORD || !env.SESSION_SECRET) return json({ error: 'auth_not_configured' }, 503);
  if (Number(request.headers.get('Content-Length') || 0) > 4096) return json({ error: 'payload_too_large' }, 413);
  let body;
  try { body = await request.json(); } catch (_) { return json({ error: 'invalid_json' }, 400); }
  const supplied = typeof body.password === 'string' ? body.password : '';
  const expected = env.ADMIN_PASSWORD;
  let mismatch = supplied.length ^ expected.length;
  const length = Math.max(supplied.length, expected.length);
  for (let index = 0; index < length; index += 1) mismatch |= (supplied.charCodeAt(index) || 0) ^ (expected.charCodeAt(index) || 0);
  if (mismatch !== 0) return json({ error: 'invalid_credentials' }, 401);

  const claims = toBase64Url(encoder.encode(JSON.stringify({ exp: Date.now() + SESSION_SECONDS * 1000 })));
  const key = await getKey(env.SESSION_SECRET);
  const signature = toBase64Url(new Uint8Array(await crypto.subtle.sign('HMAC', key, encoder.encode(claims))));
  const cookie = `${COOKIE_NAME}=${claims}.${signature}; HttpOnly; Secure; SameSite=Strict; Path=/api; Max-Age=${SESSION_SECONDS}`;
  return json({ authenticated: true }, 200, { 'Set-Cookie': cookie });
}
