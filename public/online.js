// Online league, optional. The game is offline first: everything works without it.
// Three ways to be online, tried in order:
//  1. "artifact": inside the Claude preview, scores go to the page's shared store (db capability).
//  2. "api": on the public site, scores go to /api/league (the server recomputes every score).
//  3. "none": offline. Challenge scores stay on this device.
import { dailyQuestions } from './daily.js';

const KEY = 'popper-league';
const loadMe = () => { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { return null; } };
const saveMe = v => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* private mode */ } };
const withTimeout = (p, ms) => Promise.race([p, new Promise(r => setTimeout(() => r(null), ms))]);
const WEEK = 7;

function apiLeague() {
  let me = loadMe(); if (me && me.kind !== 'api') me = null;
  const post = async body => { const r = await fetch('api/league', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }); const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || 'The league is not answering.'); return j; };
  return {
    kind: 'api', label: 'Online league',
    me: () => me,
    async join(name) { const j = await post({ op: 'join', name }); me = { kind: 'api', pid: j.pid, key: j.key, name: j.name }; saveMe(me); return me; },
    async board(day) { const r = await fetch(`api/league?day=${day}${me ? '&pid=' + me.pid : ''}`); if (!r.ok) throw new Error('The league is not answering.'); return r.json(); },
    async submit(day, answers) { if (!me) throw new Error('Join the league first.'); return post({ op: 'submit', pid: me.pid, key: me.key, day, answers }); },
  };
}

function artifactLeague(db, user, uid) {
  let me = loadMe(); if (me && (me.kind !== 'artifact' || me.uid !== uid)) me = null;
  const col = db.collection('league');
  const ref = db.doc('league/' + uid);
  let cache = null;
  async function all() { const snap = await col.get(); cache = snap.docs.filter(d => d.exists).map(d => ({ id: d.id, ...d.data() })); return cache; }
  function boards(day, rows) {
    const today = [], week = [];
    for (const p of rows) {
      const name = String(p.name || 'Player').slice(0, 20), days = p.days && typeof p.days === 'object' ? p.days : {};
      const t = days[day]; if (t && Number.isFinite(+t.score)) today.push({ name, score: +t.score, right: +t.right || 0, emoji: String(t.emoji || '').slice(0, 20), me: p.id === uid || undefined });
      let total = 0, n = 0; for (let d = day; d > day - WEEK && d > 0; d--) if (days[d] && Number.isFinite(+days[d].score)) { total += +days[d].score; n++; }
      if (n) week.push({ name, total, days: n, me: p.id === uid || undefined });
    }
    today.sort((a, b) => b.score - a.score); week.sort((a, b) => b.total - a.total || b.days - a.days);
    return { day, durable: true, today: today.slice(0, 100), week: week.slice(0, 50) };
  }
  return {
    kind: 'artifact', label: 'Online league (preview)',
    me: () => me,
    async join(name) {
      name = String(name || '').replace(/[^\p{L}\p{N} _.'-]/gu, '').trim().slice(0, 20);
      if (name.length < 2) throw new Error('Pick a nickname of 2 to 20 letters or digits.');
      const cur = await ref.get(); const body = cur.exists ? { ...cur.data() } : { days: {} };
      body.name = name; await ref.set(body);
      me = { kind: 'artifact', uid, name }; saveMe(me); return me;
    },
    async board(day) { return boards(day, await all()); },
    async submit(day, answers, result) {
      if (!me) throw new Error('Join the league first.');
      const cur = await ref.get(); const body = cur.exists ? JSON.parse(JSON.stringify(cur.data())) : { name: me.name, days: {} };
      body.days = body.days || {};
      const counted = !body.days[day];
      if (counted) {
        body.days[day] = { score: result.score, right: result.right, emoji: result.emoji };
        for (const k of Object.keys(body.days)) if (+k < day - 30) delete body.days[k];
        body.name = me.name; await ref.set(body);
      }
      return { score: body.days[day].score, right: body.days[day].right, counted, ...boards(day, await all()) };
    },
  };
}

const none = { kind: 'none', label: 'Offline', me: () => null, async join() { throw new Error('The league needs the online version of Popper.'); }, async board() { return null; }, async submit() { throw new Error('Offline'); } };

// Resolve which league this page can reach. Never blocks the game: callers render offline first.
export async function connectLeague() {
  if (window.claude?.use) {
    try {
      const db = await withTimeout(window.claude.use('db'), 10000);
      const user = db && await withTimeout(window.claude.use('user'), 4000);
      const uid = user && await user.id();
      if (db && uid) return artifactLeague(db, user, uid);
    } catch { /* fall through */ }
    return none;
  }
  try {
    const r = await withTimeout(fetch('api/league?day=1'), 5000);
    if (r && r.ok && Array.isArray((await r.json()).today)) return apiLeague();
  } catch { /* offline */ }
  return none;
}

export { dailyQuestions };
