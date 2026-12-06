// Daily understanding challenge: the same 5 questions for everyone on a given day (UTC), built from the
// built-in decks only, so scores are comparable. Pure functions: the browser and the league server both use them,
// so the server can recompute a score from the answers instead of trusting it.
import quantum from './decks/double-slit.js';
import gr from './decks/general-relativity.js';
import ai from './decks/ai-chatbots.js';
import boxing from './decks/boxing.js';
import seasons from './decks/seasons.js';

export const DAILY_DECKS = [quantum, gr, ai, boxing, seasons];
// Every set of every built-in deck, as its own small deck: more variety in the daily questions.
export const subDecks = d => [{ id: 'a', experiments: d.experiments }, ...(d.sets || [])].map((st, k) => ({
  id: k ? `${d.id}-${st.id}` : d.id, deckId: d.id, setId: st.id || 'a', short: d.short || d.title, theories: d.theories, experiments: st.experiments }));
const DAILY_SUB = DAILY_DECKS.flatMap(subDecks);
export const EPOCH = Date.UTC(2026, 11, 1);
export const dayNumber = (t = Date.now()) => Math.max(1, Math.floor((t - EPOCH) / 864e5) + 1);

// Confidence is part of understanding: knowing what you know. Honest confidence scores best on average
// (Certain beats Fairly sure only if you are right more than 57% of the time; Fairly sure beats Guessing above 40%).
export const CONF = {
  guess: { label: 'Guessing', right: 40, wrong: 0 },
  fair: { label: 'Fairly sure', right: 70, wrong: -20 },
  sure: { label: 'Certain', right: 100, wrong: -60 },
};
export const CONF_KEYS = ['guess', 'fair', 'sure'];
export const N_QUESTIONS = 5;
export const MAX_SCORE = N_QUESTIONS * CONF.sure.right;

export function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const pick = (r, a) => a[Math.floor(r() * a.length)];
const shuffle = (r, a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const lc = t => t.replace(/^./, c => c.toLowerCase());

// Three kinds of question, all about understanding rather than recall:
// predict  - what will reality show? (before seeing it)
// refutes  - this is what reality showed: which theory does it knock down?
// survivor - after these facts, which theory still stands?
export function predictQ(r, d, i) {
  const e = d.experiments[i];
  const opts = shuffle(r, Object.keys(e.outcomes)).map(k => ({ id: k, text: e.outcomes[k].text }));
  return { type: 'predict', deck: d.id, deckId: d.deckId || d.id, setId: d.setId || 'a', expId: e.id, deckTitle: d.short, exp: i, title: e.title, prompt: e.setup, ask: e.question,
    options: opts, answer: e.result, explain: e.fact, source: e.evidence };
}
export function refutesQ(r, d, i) {
  const e = d.experiments[i], ids = Object.keys(d.theories);
  const dead = ids.filter(t => e.predicts[t] !== e.result), alive = ids.filter(t => e.predicts[t] === e.result);
  if (!dead.length || alive.length < 2) return null;
  const ans = pick(r, dead);
  const opts = shuffle(r, [ans, ...shuffle(r, alive).slice(0, 2)]).map(t => ({ id: t, text: `${d.theories[t].icon} ${d.theories[t].name}: ${d.theories[t].claim}` }));
  return { type: 'refutes', deck: d.id, deckId: d.deckId || d.id, setId: d.setId || 'a', expId: e.id, deckTitle: d.short, exp: i, title: e.title, prompt: `${e.setup} Result: ${e.outcomes[e.result].text}.`,
    ask: 'Which of these theories does this result refute?', options: opts, answer: ans,
    explain: `${d.theories[ans].name} predicted "${lc(e.outcomes[e.predicts[ans]].text)}". The others predicted what happened. ${e.fact}`, source: e.evidence };
}
function survivorQ(r, d, upto) {
  const ids = Object.keys(d.theories), ex = d.experiments.slice(0, upto + 1);
  const fits = t => ex.every(e => e.predicts[t] === e.result);
  const alive = ids.filter(fits), dead = ids.filter(t => !fits(t));
  if (!alive.length || dead.length < 2) return null;
  const ans = pick(r, alive);
  const wrong = shuffle(r, dead).slice(0, 2);
  const opts = shuffle(r, [ans, ...wrong]).map(t => ({ id: t, text: `${d.theories[t].icon} ${d.theories[t].name}: ${d.theories[t].claim}` }));
  const killer = t => { const k = ex.findIndex(e => e.predicts[t] !== e.result); return `${d.theories[t].name} fails "${ex[k].title}"`; };
  return { type: 'survivor', deck: d.id, deckTitle: d.short, exp: upto, title: `After ${ex.length} experiments`,
    prompt: 'Facts so far: ' + ex.map(e => `${e.title}: ${lc(e.outcomes[e.result].specific)}`).join(' · ') + '.',
    ask: 'Which theory still fits every one of these facts?', options: opts, answer: ans,
    explain: `${d.theories[ans].name} fits all of them. ${wrong.map(killer).join('; ')}.`, source: ex.map(e => e.evidence).join(' · ') };
}

export function dailyQuestions(day) {
  const r = rng(day * 2654435761);
  // Shuffle the small decks, then avoid two questions in a row from the same topic.
  const pool = shuffle(r, DAILY_SUB), decks = [];
  while (pool.length) { const k = pool.findIndex(x => x.deckId !== decks[decks.length - 1]?.deckId); decks.push(pool.splice(k < 0 ? 0 : k, 1)[0]); }
  const plan = ['predict', 'refutes', 'predict', 'survivor', 'boss'];
  const out = [], used = new Set();
  plan.forEach((kind, n) => {
    const d = decks[n % decks.length], m = d.experiments.length;
    for (let tries = 0; tries < 20; tries++) {
      let q = null;
      if (kind === 'predict') q = predictQ(r, d, Math.floor(r() * (m - 1)));
      else if (kind === 'boss') q = predictQ(r, d, m - 1);
      else if (kind === 'refutes') q = refutesQ(r, d, Math.floor(r() * m));
      else q = survivorQ(r, d, 1 + Math.floor(r() * (m - 1)));
      if (q && !used.has(q.type + q.deck + q.exp)) { used.add(q.type + q.deck + q.exp); out.push({ ...q, n, boss: kind === 'boss' }); return; }
    }
    const q = predictQ(r, d, n % m); out.push({ ...q, n });
  });
  return out;
}

// answers: [{ choice: optionId, conf: 'guess'|'fair'|'sure' }]
export function scoreAnswers(day, answers) {
  const qs = dailyQuestions(day);
  let score = 0, right = 0;
  const per = qs.map((q, i) => {
    const a = answers?.[i] || {}, c = CONF[a.conf] || CONF.guess;
    const ok = a.choice === q.answer;
    const pts = ok ? c.right : c.wrong;
    score += pts; if (ok) right++;
    return { ok, pts };
  });
  // A day never goes below zero: overconfidence costs points, but nobody ends a day in debt.
  return { score: Math.max(0, score), right, per, max: MAX_SCORE };
}

export const dailyEmoji = per => per.map(p => (p.ok ? (p.pts >= 100 ? '🟣' : '🟢') : p.pts < 0 ? '🔴' : '⚪')).join('');
