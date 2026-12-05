// Knowledge-profile engine (no AI), v6: a Popperian loop instead of a quiz.
// Each concept is a problem: you write your own guess, pick the explanation closest to it, then reality answers.
// A right answer meets a counterexample; only answers that survive count as known.
// A refuted conjecture opens a new problem; if your new explanation survives, you learned it here.
// The profile is the tree of conjectures you held: survived, refuted (and by what), revised.
const KNOWN = new Set(['known', 'assumed', 'learned']);

export function newSession() {
  return { bg: null, states: {}, path: [], styles: {}, mis: [], revised: [], asked: 0, choices: {}, log: [], guesses: {} };
}

export function applyBackground(s, domain, i) {
  const o = domain.background.options[i]; s.bg = i;
  for (const id of o.assume) s.states[id] = 'assumed';
  s.styles[o.style] = (s.styles[o.style] || 0) + 1;
  // (B) Don't just trust the claim: one quick question on the hardest concept it covers.
  if (o.check) s.pendingCheck = o.check;
}

// Next concept: not yet placed, every prerequisite known. Shallowest first (y), so it climbs the graph.
export function nextNode(s, domain, max = 12) {
  if (s.asked >= max) return null;
  const ok = domain.nodes.filter(n => !s.states[n.id] && n.requires.every(r => KNOWN.has(s.states[r])) && domain.items[n.id]);
  ok.sort((a, b) => a.y - b.y);
  return ok[0] || null;
}

const nodeOf = (domain, id) => domain.nodes.find(n => n.id === id);
const probes = domain => domain.probes || domain.confirm || {};

// What to ask next. kind: check (background claim), probe (counterexample), retry (new problem after a
// refutation), main (next concept), style (how you reason, asked once at the end).
export function nextQuestion(s, domain, max = 12) {
  if (s.pendingCheck) return { node: nodeOf(domain, s.pendingCheck), item: domain.items[s.pendingCheck], kind: 'check' };
  if (s.pendingProbe) return { node: nodeOf(domain, s.pendingProbe), item: probes(domain)[s.pendingProbe], kind: 'probe' };
  if (s.pendingRetry) {
    const id = s.pendingRetry.node, it = domain.items[id];
    // The new problem keeps every explanation except the one reality just refuted.
    return { node: nodeOf(domain, id), item: { q: it.newProblem, reality: it.reality, options: it.options.filter(o => o.mis !== s.pendingRetry.held) }, kind: 'retry' };
  }
  const n = nextNode(s, domain, max);
  if (n) return { node: n, item: domain.items[n.id], kind: 'main' };
  // (D) Reasoning style gets its own question at the end, instead of being read only from knowledge answers.
  if (domain.styleQuestion && !s.styleAsked) return { node: { id: '_style', label: domain.styleQuestion.label }, item: domain.styleQuestion, kind: 'style' };
  return null;
}

const addStyle = (s, st, w = 1) => { s.styles[st] = (s.styles[st] || 0) + w; };

// Records an answer and returns what reality says: { verdict: survived|probe|refuted|open|learned|failed, reality }.
export function answer(s, nodeId, opt, idx, kind = 'main', domain = null, guess = '') {
  if (kind === 'style') {
    s.styleAsked = true; s.styleChoice = opt.style;
    addStyle(s, opt.style, domain?.styleQuestion?.weight || 3);
    return null;
  }
  s.asked++;
  const g = (guess || '').trim().slice(0, 200);
  if (g) (s.guesses[nodeId] = s.guesses[nodeId] || []).push(g);
  const entry = { node: nodeId, kind, guess: g, choice: opt.text, state: opt.state, mis: opt.mis || null };
  const pr = probes(domain || {})[nodeId];
  const item = kind === 'probe' ? pr : domain?.items?.[nodeId];
  entry.reality = item?.reality || ''; entry.evidence = item?.evidence || '';

  if (kind === 'probe') {
    s.pendingProbe = null;
    if (opt.state === 'known') { s.states[nodeId] = 'known'; addStyle(s, opt.style); entry.verdict = 'survived'; }
    else { s.states[nodeId] = 'partial'; entry.verdict = opt.state === 'mis' ? 'failed' : 'open'; if (opt.state === 'mis') s.mis.push(opt.mis); }
  } else if (kind === 'retry') {
    const held = s.pendingRetry.held; s.pendingRetry = null;
    if (opt.state === 'known') {
      // Conjecture refuted, new conjecture survives: learned here. The old belief moves from "held" to "revised".
      s.states[nodeId] = 'learned'; s.mis = s.mis.filter(m => m !== held); s.revised.push(held); addStyle(s, opt.style);
      entry.verdict = 'learned'; entry.revised = held;
    } else { entry.verdict = 'open'; }
  } else {
    // main or check
    if (kind === 'check') s.pendingCheck = null;
    s.path.push(nodeId);
    if (idx !== undefined) s.choices[nodeId] = idx;
    s.states[nodeId] = opt.state;
    if (kind === 'check') {
      const ok = opt.state === 'known';
      s.bgCheck = { node: nodeId, ok };
      if (!ok) for (const id of Object.keys(s.states)) if (s.states[id] === 'assumed') delete s.states[id];
    }
    if (opt.state === 'known') {
      addStyle(s, opt.style); entry.verdict = 'survived';
      if (kind === 'main' && pr) { s.states[nodeId] = 'partial'; s.pendingProbe = nodeId; entry.verdict = 'probe'; }
    } else if (opt.state === 'mis') {
      s.mis.push(opt.mis); entry.verdict = 'refuted';
      // (v6) A refutation is where learning starts: it opens a new problem instead of ending the branch.
      if (domain?.items?.[nodeId]?.newProblem) s.pendingRetry = { node: nodeId, held: opt.mis };
    } else entry.verdict = 'open';
  }
  s.log.push(entry);
  return { verdict: entry.verdict, reality: entry.reality };
}

// Frontier: concepts you're working on now (misconception, unsure, partly known), or the next ones you could reach.
export function frontier(states, domain) {
  return domain.nodes.filter(n => !KNOWN.has(states[n.id]) && n.requires.every(r => KNOWN.has(states[r]))).map(n => n.id);
}
export function stateOf(states, id) { return states === 'all' ? 'known' : (states[id] || 'unreached'); }
export function topStyle(styles) { return Object.entries(styles || {}).sort((a, b) => b[1] - a[1])[0]?.[0] || null; }

// The conjecture tree, grouped per concept, in the order you met them.
export function conjectureTree(s, domain) {
  const out = [];
  for (const e of s.log) {
    let g = out.find(x => x.node === e.node);
    if (!g) { g = { node: e.node, label: nodeOf(domain, e.node)?.label || e.node, steps: [] }; out.push(g); }
    g.steps.push(e);
  }
  for (const g of out) g.state = s.states[g.node];
  return out;
}

const vecState = (st, domain) => domain.nodes.map(n => { const v = stateOf(st, n.id); return KNOWN.has(v) ? 1 : v === 'partial' ? 0.5 : v === 'mis' ? -1 : 0; });
const vecStyle = (sty, domain) => Object.keys(domain.styles).map(k => (sty || {})[k] || 0);
const cos = (a, b) => { let d = 0, x = 0, y = 0; a.forEach((v, i) => { d += v * b[i]; x += v * v; y += b[i] * b[i]; }); return x && y ? d / Math.sqrt(x * y) : 0; };
const jac = (a, b) => { const A = new Set(a), B = new Set(b); const u = new Set([...A, ...B]); if (!u.size) return 0; let k = 0; A.forEach(v => B.has(v) && k++); return k / u.size; };
const label = (domain, id) => domain.nodes.find(n => n.id === id)?.label || id;
// The evidence that refutes a conjecture, in a few words (domain items carry an `evidence` phrase).
const misInfo = (domain, m) => { for (const [id, it] of Object.entries(domain.items)) if (it.options.some(o => o.mis === m)) return { id, evidence: it.evidence }; return null; };

// (E) Matching weights live in the domain file (domain.matching), so they can be tuned per domain without code.
export const DEFAULT_WEIGHTS = {
  peer: { map: 0.2, frontier: 0.3, journey: 0.2, sharedMis: 0.15, style: 0.1, path: 0.05 },
  guide: { covers: 0.55, style: 0.45 },
};
export function match(me, pool, domain) {
  const W = { peer: { ...DEFAULT_WEIGHTS.peer, ...(domain.matching?.peer || {}) }, guide: { ...DEFAULT_WEIGHTS.guide, ...(domain.matching?.guide || {}) } };
  const myF = frontier(me.states, domain), myTop = topStyle(me.styles);
  const peers = [], guides = [], others = [];
  for (const p of pool) {
    const theirF = p.states === 'all' ? [] : frontier(p.states, domain);
    const styleSim = cos(vecStyle(me.styles, domain), vecStyle(p.styles, domain));
    const reasons = [];
    if (p.role === 'guide') {
      const covers = myF.filter(id => stateOf(p.states, id) === 'known');
      if (!covers.length) continue;
      const score = W.guide.covers * (covers.length / Math.max(1, myF.length)) + W.guide.style * styleSim;
      reasons.push(`Knows ${covers.slice(0, 2).map(id => label(domain, id)).join(' and ')}, your next step`);
      if (myTop && topStyle(p.styles) === myTop) reasons.push(`Explains with ${domain.styles[myTop].toLowerCase()}, like you`);
      guides.push({ ...p, score, reasons });
    } else {
      const shared = myF.filter(id => theirF.includes(id));
      const sharedMis = (me.mis || []).filter(m => (p.mis || []).includes(m));
      // (v6) Conjecture journeys: you both believed it, and the same evidence changed both your minds.
      const sharedRev = (me.revised || []).filter(m => (p.revised || []).includes(m));
      // Half credit: you still hold what they revised (they've been where you are), or the other way round.
      const aheadOfMe = (me.mis || []).filter(m => (p.revised || []).includes(m));
      const behindMe = (me.revised || []).filter(m => (p.mis || []).includes(m));
      const pathSim = jac(me.path.slice(0, 4), (p.path || []).slice(0, 4));
      const score = W.peer.map * cos(vecState(me.states, domain), vecState(p.states, domain)) + W.peer.frontier * jac(myF, theirF)
        + W.peer.journey * Math.min(2, sharedRev.length + 0.5 * (aheadOfMe.length + behindMe.length)) + W.peer.sharedMis * Math.min(2, sharedMis.length)
        + W.peer.style * styleSim + W.peer.path * pathSim;
      for (const m of sharedRev) { const i = misInfo(domain, m); reasons.push(`Also believed "${m}", and changed their mind because of ${i?.evidence || 'the same evidence'}, like you`); }
      for (const m of aheadOfMe) reasons.push(`Used to believe "${m}" too, then changed their mind: has been where you are`);
      for (const m of behindMe) reasons.push(`Still believes "${m}", which you just revised: you could help`);
      if (sharedMis.length) reasons.push(`Also believes "${sharedMis[0]}" right now`);
      if (shared.length) reasons.push(`Same next problem: ${shared.slice(0, 2).map(id => label(domain, id)).join(', ')}`);
      if (myTop && topStyle(p.styles) === myTop) reasons.push(`Also thinks through ${domain.styles[myTop].toLowerCase()}`);
      if (!reasons.length) reasons.push('Similar overall map');
      peers.push({ ...p, score, reasons: reasons.slice(0, 3) });
      // (E) "Thinks differently": same frontier, different way of reasoning. Could explain it to you another way.
      const theirTop = topStyle(p.styles);
      if (shared.length && myTop && theirTop && theirTop !== myTop) others.push({ ...p, score: (1 - styleSim) + 0.3 * jac(myF, theirF), reasons: [`Same next problem (${shared.slice(0, 2).map(id => label(domain, id)).join(', ')}), but thinks through ${domain.styles[theirTop].toLowerCase()}: could explain it another way`] });
    }
  }
  const pct = x => Math.max(1, Math.min(99, Math.round(x * 100)));
  return {
    peers: peers.sort((a, b) => b.score - a.score).slice(0, 3).map(p => ({ ...p, pct: pct(p.score) })),
    guides: guides.sort((a, b) => b.score - a.score).slice(0, 3).map(p => ({ ...p, pct: pct(p.score) })),
    different: others.sort((a, b) => b.score - a.score).slice(0, 1).map(p => ({ ...p, pct: null })),
  };
}

// Which option a profile chose for a concept. Sample profiles without recorded choices get the option implied by
// their state and preferred style. "learned" profiles first chose the misconception they later revised.
export function choiceOf(p, nodeId, domain) {
  if (p.choices && p.choices[nodeId] !== undefined) return p.choices[nodeId];
  const st = stateOf(p.states, nodeId); const opts = domain.items[nodeId]?.options || [];
  if (st === 'learned') { const i = opts.findIndex(o => o.state === 'mis'); return i < 0 ? null : i; }
  const want = (st === 'assumed' || st === 'partial') ? 'known' : st;
  if (!['known', 'mis', 'unknown'].includes(want)) return null;
  const top = topStyle(p.styles);
  let i = opts.findIndex(o => o.state === want && o.style === top);
  if (i < 0) i = opts.findIndex(o => o.state === want);
  return i < 0 ? null : i;
}
