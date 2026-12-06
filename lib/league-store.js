// League storage: one sorted set of scores per day, one name per player.
// Uses Upstash Redis (Vercel Marketplace, free tier) when its env vars are set, otherwise memory
// (fine locally; on Vercel memory is per instance and is lost, so add Upstash for a real league).
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
export const durable = !!(URL_ && TOKEN);
const KEEP = 60 * 60 * 24 * 40; // keep daily boards 40 days

async function redis(cmds) {
  const r = await fetch(URL_ + '/pipeline', { method: 'POST', headers: { authorization: 'Bearer ' + TOKEN, 'content-type': 'application/json' }, body: JSON.stringify(cmds) });
  if (!r.ok) throw new Error('store ' + r.status);
  return (await r.json()).map(x => { if (x.error) { throw new Error(x.error); } return x.result; });
}
const mem = globalThis.__popperLeague || (globalThis.__popperLeague = { players: new Map(), days: new Map() });

export async function addPlayer(pid, keyHash, name) {
  if (durable) {
    const [ok] = await redis([['HSETNX', 'lg:keys', pid, keyHash]]);
    if (!ok) { return false; }
    await redis([['HSET', 'lg:names', pid, name]]);
    return true;
  }
  if (mem.players.has(pid)) { return false; }
  mem.players.set(pid, { keyHash, name });
  return true;
}
export async function playerKey(pid) {
  if (durable) return (await redis([['HGET', 'lg:keys', pid]]))[0];
  return mem.players.get(pid)?.keyHash || null;
}
export async function rename(pid, name) {
  if (durable) return redis([['HSET', 'lg:names', pid, name]]);
  const p = mem.players.get(pid);
  if (p) { p.name = name; }
}
// One score per player per day: the first one counts.
export async function submit(day, pid, score, detail) {
  if (durable) {
    const [added] = await redis([['ZADD', `lg:d:${day}`, 'NX', score, pid]]);
    if (added) await redis([['EXPIRE', `lg:d:${day}`, KEEP], ['HSET', `lg:x:${day}`, pid, JSON.stringify(detail)], ['EXPIRE', `lg:x:${day}`, KEEP]]);
    return !!added;
  }
  const d = mem.days.get(day) || new Map(); mem.days.set(day, d);
  if (d.has(pid)) { return false; }
  d.set(pid, { score, detail });
  return true;
}
// Top scores for a day: [{pid, score}]
export async function top(day, n = 100) {
  if (durable) {
    const [flat] = await redis([['ZRANGE', `lg:d:${day}`, 0, n - 1, 'REV', 'WITHSCORES']]);
    const out = [];
    for (let i = 0; i < (flat || []).length; i += 2) { out.push({ pid: flat[i], score: +flat[i + 1] }); }
    return out;
  }
  return [...(mem.days.get(day) || new Map())].map(([pid, v]) => ({ pid, score: v.score })).sort((a, b) => b.score - a.score).slice(0, n);
}
export async function details(day, pids) {
  if (!pids.length) return {};
  if (durable) { const [arr] = await redis([['HMGET', `lg:x:${day}`, ...pids]]); return Object.fromEntries(pids.map((p, i) => [p, arr?.[i] ? JSON.parse(arr[i]) : null])); }
  const d = mem.days.get(day) || new Map(); return Object.fromEntries(pids.map(p => [p, d.get(p)?.detail || null]));
}
export async function names(pids) {
  if (!pids.length) return {};
  if (durable) { const [arr] = await redis([['HMGET', 'lg:names', ...pids]]); return Object.fromEntries(pids.map((p, i) => [p, arr?.[i] || 'Player'])); }
  return Object.fromEntries(pids.map(p => [p, mem.players.get(p)?.name || 'Player']));
}
