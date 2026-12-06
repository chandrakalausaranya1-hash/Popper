import { randomBytes } from 'node:crypto';
import { createRoom, hostKeyOf, append, read, exists, durable } from '../lib/store.js';

const hits = new Map();
function limited(ip) { const now = Date.now(); if (hits.size > 5000) hits.clear(); const a = (hits.get(ip) || []).filter(t => now - t < 10_000); a.push(now); hits.set(ip, a); return a.length > 60; }
const CODE_RE = /^[A-Z2-9]{4}$/;
const ACT = new Set(['join', 'conj', 'attack', 'defend', 'vote']);
const HOST_ACT = new Set(['phase']);
const newCode = () => Array.from(randomBytes(4), b => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b % 32]).join('');

export default async function handler(req, res) {
  const ip = (req.headers['x-forwarded-for'] || '').split(',')[0] || 'local';
  if (limited(ip)) return res.status(429).json({ error: 'slow down' });
  try {
    if (req.method === 'GET') {
      const url = new URL(req.url, 'http://x');
      const code = String(url.searchParams.get('code') || '').toUpperCase();
      const since = Math.min(100_000, Math.max(0, Number.parseInt(url.searchParams.get('since') || '0', 10) || 0));
      if (!CODE_RE.test(code)) return res.status(400).json({ error: 'bad code' });
      const list = await read(code, since);
      if (since === 0 && !list.length) return res.status(404).json({ error: 'no such room' });
      return res.status(200).json({ actions: list.map(x => typeof x === 'string' ? JSON.parse(x) : x), n: since + list.length, durable });
    }
    if (req.method !== 'POST') return res.status(405).json({ error: 'GET or POST' });
    let b = req.body;
    if (typeof b === 'string') { if (b.length > 20_000) return res.status(413).json({ error: 'too big' }); try { b = JSON.parse(b || '{}'); } catch { return res.status(400).json({ error: 'Bad JSON' }); } }
    if (!b || typeof b !== 'object') b = {};
    if (b.op === 'create') {
      const problem = String(b.problem || '').trim().slice(0, 200);
      if (!problem) return res.status(400).json({ error: 'problem required' });
      const hostKey = randomBytes(12).toString('hex');
      for (let i = 0; i < 6; i++) { const code = newCode(); if (await createRoom(code, hostKey, { t: 'create', problem })) return res.status(200).json({ code, hostKey, durable }); }
      return res.status(500).json({ error: 'could not create room' });
    }
    if (b.op === 'act') {
      const code = String(b.code || '').toUpperCase(); const a = (b.action && typeof b.action === 'object') ? b.action : {};
      if (!CODE_RE.test(code) || !(await exists(code))) return res.status(404).json({ error: 'no such room' });
      const isHost = typeof b.hostKey === 'string' && b.hostKey.length > 0 && b.hostKey === (await hostKeyOf(code));
      if (!(ACT.has(a.t) || (HOST_ACT.has(a.t) && isHost))) return res.status(403).json({ error: 'not allowed' });
      if (a.bot && !isHost) return res.status(403).json({ error: 'not allowed' });
      const clean = {};
      for (const k of ['t', 'pid', 'name', 'cid', 'aid', 'think', 'because', 'predict', 'wrongIf', 'text', 'v', 'phase', 'bot']) if (a[k] !== undefined) clean[k] = typeof a[k] === 'string' ? a[k].slice(0, 300) : !!a[k];
      const n = await append(code, clean);
      return res.status(200).json({ n });
    }
    return res.status(400).json({ error: 'unknown op' });
  } catch (e) { console.error(e); return res.status(500).json({ error: 'server error' }); }
}
