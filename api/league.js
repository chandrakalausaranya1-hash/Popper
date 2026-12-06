// Online league (optional): daily understanding challenge scores and the "best understander" board.
// The server never trusts a score: it recomputes it from the answers with the same rules as the game.
import { randomBytes, createHash } from 'node:crypto';
import { dayNumber, scoreAnswers, dailyEmoji, N_QUESTIONS, CONF } from '../public/daily.js';
import * as db from '../lib/league-store.js';

const hits = new Map();
function limited(ip) { const now = Date.now(); if (hits.size > 5000) hits.clear(); const a = (hits.get(ip) || []).filter(t => now - t < 10_000); a.push(now); hits.set(ip, a); return a.length > 40; }
const hash = k => createHash('sha256').update(String(k)).digest('hex');
const PID_RE = /^[a-f0-9]{16}$/;
const cleanName = n => String(n || '').slice(0, 200).normalize('NFKC').replace(/[^\p{L}\p{N} _.'-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 20);
const WEEK = 7;

async function boards(day, me) {
  const today = await db.top(day, 100);
  const ids = new Set(today.map(x => x.pid));
  const week = new Map();
  for (let d = day; d > day - WEEK && d > 0; d--) {
    for (const x of await db.top(d, 200)) { const w = week.get(x.pid) || { pid: x.pid, total: 0, days: 0 }; w.total += x.score; w.days++; week.set(x.pid, w); ids.add(x.pid); }
  }
  const weekList = [...week.values()].sort((a, b) => b.total - a.total || b.days - a.days).slice(0, 50);
  const det = await db.details(day, today.slice(0, 100).map(x => x.pid));
  const nm = await db.names([...ids]);
  const tag = x => ({ name: nm[x.pid] || 'Player', me: x.pid === me || undefined });
  return {
    day, durable: db.durable,
    today: today.map(x => ({ ...tag(x), score: x.score, right: det[x.pid]?.right ?? null, emoji: det[x.pid]?.emoji || '' })),
    week: weekList.map(x => ({ ...tag(x), total: x.total, days: x.days })),
  };
}

export default async function handler(req, res) {
  const ip = (req.headers['x-forwarded-for'] || '').split(',')[0] || 'local';
  if (limited(ip)) return res.status(429).json({ error: 'slow down' });
  try {
    const url = new URL(req.url, 'http://x');
    const today = dayNumber();
    if (req.method === 'GET') {
      const day = Math.min(today, Math.max(1, Number.parseInt(url.searchParams.get('day') || today, 10) || today));
      const me = PID_RE.test(url.searchParams.get('pid') || '') ? url.searchParams.get('pid') : null;
      return res.status(200).json(await boards(day, me));
    }
    if (req.method !== 'POST') return res.status(405).json({ error: 'GET or POST' });
    let b = req.body;
    if (typeof b === 'string') { if (b.length > 20_000) return res.status(413).json({ error: 'too big' }); try { b = JSON.parse(b || '{}'); } catch { return res.status(400).json({ error: 'Bad JSON' }); } }
    if (!b || typeof b !== 'object') b = {};
    if (b.op === 'join') {
      const name = cleanName(b.name);
      if (name.length < 2) return res.status(400).json({ error: 'Pick a nickname of 2 to 20 letters or digits.' });
      const pid = randomBytes(8).toString('hex'), key = randomBytes(16).toString('hex');
      if (!(await db.addPlayer(pid, hash(key), name))) return res.status(500).json({ error: 'try again' });
      return res.status(200).json({ pid, key, name, durable: db.durable });
    }
    // Every other op proves who you are with the secret key you got when you joined.
    const pid = String(b.pid || '');
    if (!PID_RE.test(pid)) return res.status(400).json({ error: 'bad player' });
    const kh = await db.playerKey(pid);
    if (!kh || kh !== hash(String(b.key || '').slice(0, 64))) return res.status(403).json({ error: 'unknown player' });
    if (b.op === 'rename') {
      const name = cleanName(b.name);
      if (name.length < 2) { return res.status(400).json({ error: 'Pick a nickname of 2 to 20 letters or digits.' }); }
      await db.rename(pid, name); return res.status(200).json({ name });
    }
    if (b.op === 'submit') {
      const day = Number.parseInt(b.day, 10);
      if (!(day === today || day === today - 1)) return res.status(400).json({ error: 'That challenge is closed.' });
      const answers = (Array.isArray(b.answers) ? b.answers : []).slice(0, N_QUESTIONS).map(a => ({ choice: String(a?.choice || '').slice(0, 24), conf: CONF[a?.conf] ? a.conf : 'guess' }));
      if (answers.length !== N_QUESTIONS) return res.status(400).json({ error: 'answers missing' });
      const r = scoreAnswers(day, answers);
      const fresh = await db.submit(day, pid, r.score, { right: r.right, emoji: dailyEmoji(r.per) });
      const board = await boards(day, pid);
      return res.status(200).json({ score: r.score, right: r.right, counted: fresh, ...board });
    }
    return res.status(400).json({ error: 'unknown op' });
  } catch (e) { console.error(e); return res.status(500).json({ error: 'server error' }); }
}
