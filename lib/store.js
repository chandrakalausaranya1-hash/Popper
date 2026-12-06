// Room storage: an append-only list per room.
// Uses Upstash Redis (Vercel Marketplace, free) when its env vars are set, otherwise memory (fine for local tests,
// NOT reliable on Vercel because serverless instances don't share memory).
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
export const durable = !!(URL_ && TOKEN);
const TTL = 60 * 60 * 24;

async function redis(cmds) {
  const r = await fetch(URL_ + '/pipeline', { method: 'POST', headers: { authorization: 'Bearer ' + TOKEN, 'content-type': 'application/json' }, body: JSON.stringify(cmds) });
  if (!r.ok) throw new Error('store ' + r.status);
  const out = await r.json();
  return out.map(x => { if (x.error) { throw new Error(x.error); } return x.result; });
}

const mem = globalThis.__popperRooms || (globalThis.__popperRooms = new Map());

export async function createRoom(code, hostKey, first) {
  if (durable) {
    const [ok] = await redis([['SET', `room:${code}:host`, hostKey, 'NX', 'EX', TTL]]);
    if (ok !== 'OK') return false;
    await redis([['RPUSH', `room:${code}`, JSON.stringify(first)], ['EXPIRE', `room:${code}`, TTL]]);
    return true;
  }
  if (mem.has(code)) return false;
  mem.set(code, { host: hostKey, log: [JSON.stringify(first)] });
  return true;
}
export async function hostKeyOf(code) {
  if (durable) return (await redis([['GET', `room:${code}:host`]]))[0];
  return mem.get(code)?.host || null;
}
export async function append(code, action) {
  const v = JSON.stringify(action);
  if (durable) { const [n] = await redis([['RPUSH', `room:${code}`, v]]); return n; }
  const r = mem.get(code);
  if (!r) { return 0; }
  if (r.log.length >= 5000) { return r.log.length; }
  r.log.push(v);
  return r.log.length;
}
export async function read(code, since) {
  if (durable) return (await redis([['LRANGE', `room:${code}`, since, -1]]))[0] || [];
  return (mem.get(code)?.log || []).slice(since);
}
export async function exists(code) {
  if (durable) return (await redis([['EXISTS', `room:${code}`]]))[0] === 1;
  return mem.has(code);
}
