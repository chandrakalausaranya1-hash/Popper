// Conjecture Battles: shared, deterministic game logic (no AI). Used by every browser and by the server.
// The room is an append-only log of actions; everyone replays it to get the same state.

export const PHASES = ['lobby', 'conjecture', 'attack', 'verdict', 'results'];
const cut = (v, n) => String(v ?? '').trim().slice(0, n);

export function reduce(actions) {
  const s = { problem: '', phase: 'lobby', players: {}, conj: [], attacks: [], votes: {}, n: actions.length };
  for (const a of actions) {
    if (!a || typeof a !== 'object') continue;
    const p = a.pid && s.players[a.pid];
    switch (a.t) {
      case 'create': if (!s.problem) s.problem = cut(a.problem, 200); break;
      case 'phase': if (PHASES.includes(a.phase)) s.phase = a.phase; break;
      case 'join': if (a.pid && !p) s.players[a.pid] = { name: cut(a.name, 24) || 'Player', bot: !!a.bot }; break;
      case 'conj':
        if (p && (s.phase === 'conjecture' || s.phase === 'lobby') && a.cid && !s.conj.find(c => c.cid === a.cid))
          s.conj.push({ cid: a.cid, pid: a.pid, think: cut(a.think, 200), because: cut(a.because, 240), predict: cut(a.predict, 240), wrongIf: cut(a.wrongIf, 240) });
        break;
      case 'attack': {
        const c = s.conj.find(c => c.cid === a.cid);
        if (p && c && c.pid !== a.pid && s.phase === 'attack' && a.aid && !s.attacks.find(x => x.aid === a.aid))
          s.attacks.push({ aid: a.aid, cid: a.cid, pid: a.pid, text: cut(a.text, 280), defense: '' });
        break;
      }
      case 'defend': {
        const x = s.attacks.find(x => x.aid === a.aid); const c = x && s.conj.find(c => c.cid === x.cid);
        if (x && c && c.pid === a.pid && (s.phase === 'attack' || s.phase === 'verdict')) x.defense = cut(a.text, 280);
        break;
      }
      case 'vote': {
        const c = s.conj.find(c => c.cid === a.cid);
        if (p && c && c.pid !== a.pid && s.phase === 'verdict' && (a.v === 'survives' || a.v === 'refuted')) (s.votes[a.cid] ||= {})[a.pid] = a.v;
        break;
      }
    }
  }
  return s;
}

// Verdict and scoring. Popper rewards bold, testable ideas even when they fall, and refutations that land.
export function results(s) {
  const score = Object.fromEntries(Object.keys(s.players).map(pid => [pid, 0]));
  const verdicts = s.conj.map(c => {
    const v = Object.values(s.votes[c.cid] || {});
    const ref = v.filter(x => x === 'refuted').length, surv = v.filter(x => x === 'survives').length;
    const status = ref > surv ? 'refuted' : 'survives';
    const atk = s.attacks.filter(x => x.cid === c.cid);
    const testable = !!(c.predict && c.wrongIf);
    if (status === 'survives') score[c.pid] += 3 + atk.length; else score[c.pid] += 1;
    if (testable) score[c.pid] += 1;
    if (status === 'refuted') for (const x of atk) score[x.pid] = (score[x.pid] || 0) + 2;
    return { ...c, status, ref, surv, attacks: atk, testable };
  });
  const board = Object.entries(score).map(([pid, pts]) => ({ pid, name: s.players[pid]?.name || '?', pts })).sort((a, b) => b.pts - a.pts);
  return { verdicts, board };
}

// ---- rule engine: instant hints, no AI
const VAGUE = ['maybe', 'perhaps', 'probably', 'somehow', 'something', 'things', 'stuff', 'better', 'a lot', 'lots', 'many', 'some', 'kind of', 'sort of', 'good', 'bad', 'peut-être', 'truc', 'chose', 'beaucoup', 'mieux', 'bien', 'plusieurs'];
const ABSOLUTE = ['always', 'never', 'all', 'every', 'everyone', 'nobody', 'nothing', 'impossible', 'toujours', 'jamais', 'tous', 'tout le monde', 'personne', 'rien'];
const words = t => String(t || '').toLowerCase().match(/[\p{L}\d']+/gu) || [];
const overlap = (a, b) => { const A = new Set(words(a).filter(w => w.length > 3)), B = new Set(words(b).filter(w => w.length > 3)); if (!A.size || !B.size) return 0; let k = 0; A.forEach(w => B.has(w) && k++); return k / Math.min(A.size, B.size); };
const findWord = (t, list) => { const l = ' ' + String(t || '').toLowerCase().replace(/[^\p{L}\d' ]/gu, ' ') + ' '; return list.find(w => l.includes(' ' + w + ' ')); };

export function hints(c, problem = '') {
  const h = [];
  if (!c.think) return h;
  const v = findWord(c.think + ' ' + c.predict, VAGUE);
  if (v) h.push({ k: 'vague', msg: `"${v}" is vague. Make it measurable: how much, by when?` });
  const ab = findWord(c.think, ABSOLUTE);
  if (ab) h.push({ k: 'absolute', msg: `"${ab}" is a strong claim. One counterexample would sink it. Can you find one?` });
  if (c.because && overlap(c.think, c.because) > 0.6) h.push({ k: 'circular', msg: 'Your reason repeats your claim. That is circular: why is it true?' });
  if (problem && overlap(c.think, problem) > 0.7) h.push({ k: 'restated', msg: 'This restates the problem instead of solving it.' });
  if (!c.because) h.push({ k: 'because', msg: 'No reason given. An explanation says why.' });
  if (!c.predict) h.push({ k: 'predict', msg: 'No prediction. If you are right, what should we see?' });
  else if (!/\d/.test(c.predict) && words(c.predict).length < 6) h.push({ k: 'check', msg: 'How would anyone check this prediction? Add a number, a time or a test.' });
  if (!c.wrongIf) h.push({ k: 'wrongIf', msg: 'Your idea cannot fail yet. What would prove it wrong?' });
  return h;
}

export function quality(c, problem) { return Math.max(0, 100 - hints(c, problem).length * 18); }
