const roundKeys = ['ronda1', 'octavos', 'cuartos', 'semifinales', 'final'];
const roundCounts = [16, 8, 4, 2, 1];
const noCache = { 'Cache-Control': 'no-store' };

const json = (body, status = 200) => Response.json(body, { status, headers: noCache });

function initialState() {
  const pairs = Array.from({ length: 32 }, (_, index) => `Pareja${String(index + 1).padStart(2, '0')}`);
  let number = 1;
  const matches = roundCounts.flatMap((count, roundIndex) => Array.from({ length: count }, (_, slot) => ({
    id: `P-${String(number++).padStart(2, '0')}`,
    round: roundKeys[roundIndex],
    slot,
    p1: roundIndex === 0 ? pairs[slot * 2] : null,
    p2: roundIndex === 0 ? pairs[slot * 2 + 1] : null,
    score1: null,
    score2: null,
    winner: null
  })));
  return { schemaVersion: 2, pairs, matches, published: false };
}

async function getOrCreate(db) {
  let row = await db.prepare('SELECT state_json, revision FROM tournament_state WHERE id = 1').first();
  if (!row) {
    const seed = initialState();
    await db.prepare('INSERT INTO tournament_state (id, state_json, revision) VALUES (1, ?, 1) ON CONFLICT(id) DO NOTHING')
      .bind(JSON.stringify(seed)).run();
    row = await db.prepare('SELECT state_json, revision FROM tournament_state WHERE id = 1').first();
  }
  return { state: JSON.parse(row.state_json), revision: row.revision };
}

function isValidState(state) {
  if (!state || typeof state !== 'object' || !Array.isArray(state.pairs) || !Array.isArray(state.matches)) return false;
  if (state.pairs.length !== 32 || state.matches.length !== 31 || typeof state.published !== 'boolean') return false;
  if (state.pairs.some((pair) => typeof pair !== 'string' || !pair.trim() || pair.trim().length > 40)) return false;
  if (new Set(state.pairs.map((pair) => pair.trim().toLocaleLowerCase())).size !== 32) return false;

  let id = 1;
  for (let roundIndex = 0; roundIndex < roundCounts.length; roundIndex += 1) {
    for (let slot = 0; slot < roundCounts[roundIndex]; slot += 1) {
      const match = state.matches[id - 1];
      if (!match || match.id !== `P-${String(id).padStart(2, '0')}` || match.round !== roundKeys[roundIndex] || match.slot !== slot) return false;
      for (const team of [match.p1, match.p2]) if (team !== null && (typeof team !== 'string' || team.length > 40)) return false;
      for (const score of [match.score1, match.score2]) if (score !== null && (!Number.isInteger(score) || score < 0 || score > 300)) return false;
      if (match.winner !== null && match.winner !== match.p1 && match.winner !== match.p2) return false;
      if (match.winner && (!match.p1 || !match.p2 || match.score1 === null || match.score2 === null || match.score1 === match.score2)) return false;
      id += 1;
    }
  }
  return true;
}

async function isAdmin(request, env) {
  if (!env.SESSION_SECRET) return false;
  const cookies = request.headers.get('Cookie') || '';
  const pair = cookies.split(';').map((part) => part.trim()).find((part) => part.startsWith('domino_admin_session='));
  if (!pair) return false;
  const token = pair.slice('domino_admin_session='.length);
  const [payload, signature, extra] = token.split('.');
  if (!payload || !signature || extra) return false;
  const fromBase64Url = (value) => {
    const base64 = value.replace(/-/g, '+').replace(/_/g, '/');
    const binary = atob(base64 + '='.repeat((4 - base64.length % 4) % 4));
    return Uint8Array.from(binary, (char) => char.charCodeAt(0));
  };
  try {
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(env.SESSION_SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']);
    const valid = await crypto.subtle.verify('HMAC', key, fromBase64Url(signature), new TextEncoder().encode(payload));
    if (!valid) return false;
    const claims = JSON.parse(new TextDecoder().decode(fromBase64Url(payload)));
    return Number.isFinite(claims.exp) && claims.exp > Date.now();
  } catch (_) {
    return false;
  }
}

export async function onRequestGet({ env }) {
  if (!env.DB) return json({ error: 'database_not_configured' }, 503);
  try { return json(await getOrCreate(env.DB)); }
  catch (error) {
    console.error('Error leyendo el torneo de D1:', error);
    return json({ error: 'database_error' }, 500);
  }
}

export async function onRequestPut({ request, env }) {
  if (!env.DB) return json({ error: 'database_not_configured' }, 503);
  if (!(await isAdmin(request, env))) return json({ error: 'unauthorized' }, 401);
  const contentLength = Number(request.headers.get('Content-Length') || 0);
  if (contentLength > 200_000) return json({ error: 'payload_too_large' }, 413);
  let state;
  try { state = await request.json(); } catch (_) { return json({ error: 'invalid_json' }, 400); }
  if (!isValidState(state)) return json({ error: 'invalid_tournament_state' }, 400);

  try {
    const result = await env.DB.prepare(`
      INSERT INTO tournament_state (id, state_json, revision) VALUES (1, ?, 1)
      ON CONFLICT(id) DO UPDATE SET state_json = excluded.state_json, revision = tournament_state.revision + 1
    `).bind(JSON.stringify(state)).run();
    const saved = await getOrCreate(env.DB);
    return json({ ...saved, success: Boolean(result.success) });
  } catch (error) {
    console.error('Error guardando el torneo en D1:', error);
    return json({ error: 'database_error' }, 500);
  }
}
