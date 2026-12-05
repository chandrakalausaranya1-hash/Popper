// Popper game engine (no AI). Pure rules over an authored deck.
// Facts refute theories whatever you bet. Coins follow the theory (v3): if your card is refuted you lose,
// unless you hedged. Hedging keeps your coins and earns nothing; going bold risks more and pays more.

export const LEVELS = {
  1: { key: 'hedge', label: 'Hedge', mult: 1, win: 0, lose: 0 },
  3: { key: 'bold', label: 'Bold', mult: 3, win: 2, lose: 1 },
};
export const XP = { comebackFirst: 40, comebackLater: 20, ownFirst: 50, ownLater: 30, hint: 10, preciseSurvive: 10, bossSurvive: 30 };

export function newRun(deck) {
  // Remove player-written cards from a previous run.
  for (const [id, t] of Object.entries(deck.theories)) if (t.custom) { delete deck.theories[id]; deck.experiments.forEach(x => delete x.predicts[id]); }
  return { ownCount: 0,
    round: 0, coins: deck.startCoins, xp: 0, hand: [...deck.startHand], grave: [], patched: {}, stars: {},
    facts: [], log: [], bets: [], pendingRescue: null, comebackTries: 0, done: false,
  };
}

export const exp = (deck, s) => deck.experiments[s.round];
export const predictionOf = (deck, i, id) => deck.experiments[i].predicts[id];

// The three ways to state a theory's prediction for this experiment.
export function betTexts(deck, i, id) {
  const e = deck.experiments[i], o = e.outcomes[predictionOf(deck, i, id)];
  return { 1: e.vague, 3: o.text };
}
// Two levels (user's choice, Sat 18:42): Hedge (1) or Bold (3). An ad hoc rescue makes a theory hedge-only.
export const BET_LEVELS = [1, 3];
export const maxLevel = (s, id) => (s.patched[id] ? 1 : 3);

// Settle a bet. Returns what reality did, to the bet and to every theory in your hand.
export function settle(deck, s, id, level, stake) {
  const i = s.round, e = deck.experiments[i];
  level = level >= 3 ? 3 : 1; level = Math.min(level, maxLevel(s, id));
  stake = Math.max(0, Math.min(Math.round(stake), s.coins));
  const pred = predictionOf(deck, i, id), res = e.result;
  const survived0 = pred === res;
  const win = level === 1 ? true : survived0;
  const net = win ? stake * LEVELS[level].win : -Math.ceil(stake * LEVELS[level].lose);
  if (level > 1 && s.coins > 0) s.bets.push({ conf: stake / s.coins, win });
  s.coins += net;
  s.facts.push(i);
  const survived = pred === res;
  let xp = 0;
  if (survived && level > 1) s.stars[id] = (s.stars[id] || 0) + 1;
  if (survived && level === 3) xp += XP.preciseSurvive;
  if (survived && e.boss) xp += XP.bossSurvive;
  // Reality refutes every theory in your hand that predicted something else, not just the one you backed.
  const cracked = s.hand.filter(t => predictionOf(deck, i, t) !== res);
  s.hand = s.hand.filter(t => !cracked.includes(t));
  for (const t of cracked) s.grave.push({ id: t, by: i, predicted: predictionOf(deck, i, t) });
  s.pendingRescue = survived ? null : id;
  s.xp += xp;
  s.comebackTries = 0;
  const rec = { exp: i, played: id, level, stake, win, net, survived, cracked, xp, adhoc: false, comeback: null, comebackFails: [], interp: null };
  s.log.push(rec);
  return rec;
}

// Ad hoc rescue: keep the refuted theory with an excuse. It survives, but it may never bet as boldly again.
export function rescue(deck, s) {
  const id = s.pendingRescue; if (!id) return null;
  s.grave = s.grave.filter(g => !(g.id === id && g.by === s.round));
  s.hand.push(id); s.patched[id] = (s.patched[id] || 0) + 1; s.pendingRescue = null;
  const rec = s.log[s.log.length - 1]; rec.adhoc = true;
  return { id, excuse: deck.experiments[s.round].excuse, maxLevel: maxLevel(s, id) };
}

// New theories you could propose now: unlocked, not in your hand, not already refuted.
export function candidates(deck, s) {
  return Object.keys(deck.theories).filter(id => !deck.theories[id].custom && !s.hand.includes(id) && !s.grave.some(g => g.id === id) && (deck.theories[id].unlock ?? 99) <= s.round);
}

// Write your own theory card: commit now to a prediction for EVERY experiment, including the ones not seen yet.
// The facts seen so far check it at once; the future ones make it a bold, falsifiable bet.
export function createCustom(deck, s, { name, claim, predicts }) {
  const id = 'own' + (++s.ownCount);
  deck.theories[id] = { name: (name || 'My theory').slice(0, 28), claim: (claim || '').slice(0, 140), icon: '✍️', custom: true };
  deck.experiments.forEach((x, i) => { x.predicts[id] = predicts[i]; });
  return id;
}
// Safety net: when no unlocked card is left, reveal a locked card that fits every fact so far (worth less Insight).
export function hintCard(deck, s) {
  if (s.hand.length || candidates(deck, s).length) return null; // only when truly stuck
  return Object.keys(deck.theories).find(id => !deck.theories[id].custom && !s.hand.includes(id) && !s.grave.some(g => g.id === id)
    && s.facts.every(i => predictionOf(deck, i, id) === deck.experiments[i].result)) || null;
}

// Comeback: a new theory must fit every fact seen so far. The facts are the critics.
export function tryComeback(deck, s, id) {
  s.pendingRescue = null;
  const rec = s.log[s.log.length - 1];
  const checks = s.facts.map(i => ({ exp: i, ok: predictionOf(deck, i, id) === deck.experiments[i].result }));
  const bad = checks.find(c => !c.ok);
  if (bad) {
    s.grave.push({ id, by: bad.exp, predicted: predictionOf(deck, bad.exp, id), comeback: true });
    s.comebackTries++; rec.comebackFails.push(id);
    return { ok: false, checks, failedAt: bad.exp, xp: 0 };
  }
  const t = deck.theories[id], hint = (t.unlock ?? 99) > s.round && !t.custom;
  const xp = hint ? XP.hint : t.custom ? (s.comebackTries === 0 ? XP.ownFirst : XP.ownLater) : (s.comebackTries === 0 ? XP.comebackFirst : XP.comebackLater);
  s.hand.push(id); s.xp += xp; rec.comeback = id; rec.xp += xp; rec.own = !!t.custom; rec.hint = hint;
  return { ok: true, checks, failedAt: null, xp };
}

export function interpret(s, idx) { s.log[s.log.length - 1].interp = idx; }

export function nextRound(deck, s) {
  s.pendingRescue = null;
  s.round++;
  if (s.round >= deck.experiments.length) s.done = true;
  return !s.done;
}

// Calibration: 1 - Brier score of (share of coins staked) against (won or lost). 100% = your confidence matched reality.
export function calibration(s) {
  if (s.bets.length < 2) return null;
  const b = s.bets.reduce((a, x) => a + (x.conf - (x.win ? 1 : 0)) ** 2, 0) / s.bets.length;
  return Math.round((1 - b) * 100);
}

// One emoji per round: the bet, then a comeback or a patch.
export function shareLine(s) {
  return s.log.map(r => (r.level === 1 ? '🟡' : r.win ? '🟢' : '🔴') + (r.comeback ? (r.own ? '✍️' : '💡') : '') + (r.adhoc ? '🩹' : '')).join('');
}

// Thinkers like you: same theory lost to the same experiment, same comeback, same interpretation, similar calibration.
export function matchPlayers(deck, s, pool) {
  const name = id => deck.theories[id]?.name || id;
  const out = [];
  for (const p of pool) {
    let score = 0; const reasons = [];
    s.log.forEach((r, i) => {
      const q = p.rounds[i]; if (!q) return;
      const lost = r.cracked.includes(r.played) || !r.survived;
      if (lost && q.refuted && q.played === r.played) {
        score += 1.5;
        if (r.comeback && q.comeback === r.comeback) { score += 1.5; reasons.push({ w: 3, t: `Also lost ${name(r.played)} to experiment ${i + 1} and came back with ${name(r.comeback)}` }); }
        else reasons.push({ w: 2, t: `Also bet on ${name(r.played)} and lost it to experiment ${i + 1}` });
      } else if (r.comeback && q.comeback === r.comeback) { score += 1; reasons.push({ w: 1.5, t: `Also came back with ${name(r.comeback)} after experiment ${i + 1}` }); }
      if (r.adhoc && q.adhoc) { score += 1; reasons.push({ w: 1, t: `Also rescued a theory with an excuse in experiment ${i + 1}` }); }
      if (r.interp != null && q.interp === r.interp) {
        score += 1;
        reasons.push({ w: 1.2 + i * 0.01, t: `Same reading of experiment ${i + 1}: "${deck.experiments[i].interpretations[r.interp].text}"` });
      }
    });
    const c = calibration(s);
    if (c != null && p.calib != null) { const sim = 1 - Math.abs(c / 100 - p.calib); score += sim; if (sim > 0.85) reasons.push({ w: 0.5, t: 'Bets with similar confidence' }); }
    const max = s.log.length * 4 + 1;
    reasons.sort((a, b) => b.w - a.w);
    out.push({ ...p, score, pct: Math.max(1, Math.min(99, Math.round(score / max * 100))), reasons: reasons.slice(0, 2).map(r => r.t) });
  }
  return out.filter(p => p.reasons.length).sort((a, b) => b.score - a.score).slice(0, 4);
}

// Share of sample players who picked each interpretation, blended with the deck's authored share.
export function interpShares(deck, i, pool) {
  const e = deck.experiments[i];
  const counts = e.interpretations.map(x => x.share);
  return counts.map(c => Math.round(c / counts.reduce((a, b) => a + b, 0) * 100));
}

// ---------- Sets: a deck can carry several sets of experiments for the same theory cards.
export const setsOf = base => [{ id: 'a', name: base.setName || 'Set 1', experiments: base.experiments },
  ...(base.sets || []).map((x, i) => ({ id: x.id || 's' + (i + 2), name: x.name || `Set ${i + 2}`, experiments: x.experiments }))];
const activeCache = new WeakMap();
// The deck as played with set i: same theories, that set's experiments, sample players replayed through it.
export function activeDeck(base, i = 0) {
  const sets = setsOf(base); i = Math.max(0, Math.min(sets.length - 1, i | 0));
  let m = activeCache.get(base); if (!m) activeCache.set(base, m = []);
  if (!m[i]) {
    const st = sets[i];
    m[i] = { ...base, experiments: st.experiments, samples: i ? simulateSamples(base, st.experiments) : base.samples || [],
      setIndex: i, setId: st.id, setName: st.name, setCount: sets.length };
  }
  return m[i];
}
// Sample players (labelled samples) were authored for set 1. For another set, replay each one's habits through
// the same rules: they back the theory they liked if they still hold it, and come back with a card that fits the facts.
export function simulateSamples(deck, ex) {
  return (deck.samples || []).map((p, n) => {
    let hand = [...deck.startHand]; const grave = new Set(); const rounds = [];
    ex.forEach((e, i) => {
      const want = p.rounds[i] || {};
      const played = hand.includes(want.played) ? want.played : hand[n % Math.max(1, hand.length)];
      if (!played) { rounds.push({}); return; }
      const refuted = e.predicts[played] !== e.result;
      hand = hand.filter(t => { const ok = e.predicts[t] === e.result; if (!ok) grave.add(t); return ok; });
      let comeback = null;
      if (refuted) {
        const fitsAll = t => ex.slice(0, i + 1).every(x => x.predicts[t] === x.result);
        const cands = Object.keys(deck.theories).filter(t => !hand.includes(t) && !grave.has(t) && (deck.theories[t].unlock ?? 99) <= i);
        comeback = want.comeback && cands.includes(want.comeback) && fitsAll(want.comeback) ? want.comeback : cands.find(fitsAll) || null;
        if (comeback) hand.push(comeback);
      }
      const k = e.interpretations.length;
      rounds.push({ played, refuted, comeback, adhoc: false, interp: Number.isInteger(want.interp) ? want.interp % k : n % k });
    });
    return { ...p, rounds };
  });
}
