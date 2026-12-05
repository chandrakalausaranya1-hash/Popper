// Spaced repetition, in the background (the SM-2 method behind Anki): every fact you meet in a run or a daily
// challenge becomes a memory card. A card comes back just before you would forget it: tomorrow, then in a few days,
// then weeks. Right and certain pushes it further away; wrong brings it back tomorrow. All on this device.
import { predictQ, refutesQ } from './daily.js';
import { setsOf } from './game-engine.js';

const KEY = 'popper-srs';
const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; } };
const save = o => { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch { /* storage full or blocked */ } };
// The learner's own calendar day (reviews follow local midnight, not UTC).
export const localDay = (t = Date.now()) => Math.floor((t - new Date(t).getTimezoneOffset() * 6e4) / 864e5);
export const cardId = (deckId, setId, expId, kind) => [deckId, setId, expId, kind].join('|');
export const MAX_PER_SESSION = 20;

// Answer + confidence -> SM-2 quality (0-5), like Anki's Again / Hard / Good / Easy buttons, but graded for you.
export function gradeFrom(ok, conf) { return !ok ? 1 : conf === 'sure' ? 5 : conf === 'fair' ? 4 : 3; }
export const GRADE_NAME = { 1: 'Again', 3: 'Hard', 4: 'Good', 5: 'Easy' };

// SM-2: interval 1 day, then 6, then previous x ease. Ease starts at 2.5, moves with each grade, never below 1.3.
// (Anki tweaks: "Hard" grows the interval only 1.2x, "Easy" gets a 1.3x bonus, a lapse lowers ease by 0.2.)
export function schedule(card, q, today) {
  const c = { reps: 0, ivl: 0, ease: 2.5, lapses: 0, ...card };
  if (q < 3) { c.reps = 0; c.ivl = 1; c.lapses++; c.ease = Math.max(1.3, c.ease - 0.2); }
  else {
    c.ease = Math.max(1.3, c.ease + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)));
    if (c.reps === 0) c.ivl = q === 5 ? 3 : 1;
    else if (c.reps === 1) c.ivl = q === 3 ? 3 : q === 5 ? 8 : 6;
    else c.ivl = Math.round(c.ivl * (q === 3 ? 1.2 : q === 5 ? c.ease * 1.3 : c.ease));
    c.ivl = Math.min(365, Math.max(1, c.ivl)); c.reps++;
  }
  c.due = today + c.ivl; c.last = today; c.lastQ = q;
  return c;
}

// Add (or refresh) a card after the learner met that fact. New cards are scheduled from how it went.
// A card that is not due yet only moves if they got it wrong again (a lapse brings it back tomorrow).
export function meet({ deckId, setId, expId, kind }, q, today = localDay()) {
  const all = load(), id = cardId(deckId, setId, expId, kind), old = all[id];
  let isNew = false;
  if (!old) { all[id] = schedule({ id, deckId, setId, expId, kind, added: today }, q, today); isNew = true; }
  else if (q < 3 || old.due <= today) all[id] = schedule(old, q, today);
  save(all);
  return isNew;
}

// After a run: one "predict" card per experiment, plus a "what does it refute?" card when the experiment refutes something.
// Quality: your bold bet survived = Good, hedged = Hard, your theory was refuted = Again.
export function meetRun(deck, s, today = localDay()) {
  let added = 0;
  for (const r of s.log) {
    const e = deck.experiments[r.exp]; if (!e) continue;
    const q = r.survived ? (r.level >= 3 ? 4 : 3) : 1;
    const base = { deckId: deck.id, setId: deck.setId || 'a', expId: e.id };
    if (meet({ ...base, kind: 'predict' }, q, today)) added++;
    const ids = Object.keys(deck.theories).filter(t => !deck.theories[t].custom);
    const dead = ids.filter(t => e.predicts[t] !== e.result).length, alive = ids.length - dead;
    if (dead && alive >= 2 && meet({ ...base, kind: 'refutes' }, q, today)) added++;
  }
  return added;
}

export function stats(today = localDay()) {
  const cards = Object.values(load());
  const due = cards.filter(c => c.due <= today).length;
  const later = cards.filter(c => c.due > today).map(c => c.due);
  return { total: cards.length, due, mature: cards.filter(c => c.ivl >= 21).length, next: later.length ? Math.min(...later) - today : null };
}

// Due cards, oldest first, turned into questions. decks: every deck the player has, built-in and imported.
export function dueQuestions(decks, today = localDay(), max = MAX_PER_SESSION) {
  const byId = {}; for (const d of decks) if (!byId[d.id]) byId[d.id] = d;
  const r = Math.random;
  const out = [];
  for (const c of Object.values(load()).filter(c => c.due <= today).sort((a, b) => a.due - b.due || a.added - b.added)) {
    const d = byId[c.deckId]; if (!d) continue;
    const st = setsOf(d).find(x => x.id === c.setId); if (!st) continue;
    const i = st.experiments.findIndex(x => x.id === c.expId); if (i < 0) continue;
    const sub = { id: d.id, deckId: d.id, setId: st.id, short: d.short || d.title, theories: d.theories, experiments: st.experiments };
    const q = c.kind === 'refutes' ? refutesQ(r, sub, i) : predictQ(r, sub, i);
    if (q) out.push({ card: c, q });
    if (out.length >= max) break;
  }
  return out;
}
export const inDays = n => (n <= 0 ? 'today' : n === 1 ? 'tomorrow' : `in ${n} days`);
