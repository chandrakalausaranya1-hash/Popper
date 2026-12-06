import quantum from './decks/double-slit.js';
import ai from './decks/ai-chatbots.js';
import gr from './decks/general-relativity.js';
import boxing from './decks/boxing.js';
import { initDeckUI, userDecks, copyText } from './deck-ui.js';
import { initDaily } from './daily-ui.js';
import { initReview } from './review-ui.js';
import { meetRun, stats as memStats, inDays } from './srs.js';
import { LEVELS, BET_LEVELS, newRun, exp, betTexts, maxLevel, settle, rescue, candidates, hintCard, tryComeback, interpret, nextRound, calibration, shareLine, matchPlayers, predictionOf, activeDeck, setsOf } from './game-engine.js';
const BUILTIN = { quantum, gr, ai, boxing };
let DECKS = { ...BUILTIN, ...userDecks() };
// A deck can have several sets of experiments (same theory cards, new evidence). Runs rotate through them.
const SETKEY = 'popper-setnext';
const nextSets = () => { try { return JSON.parse(localStorage.getItem(SETKEY) || '{}'); } catch { return {}; } };
let deckKey = DECKS[location.hash.slice(1)] ? location.hash.slice(1) : 'quantum';
let setIdx = (nextSets()[deckKey] || 0) % setsOf(DECKS[deckKey]).length;
let deck = activeDeck(DECKS[deckKey], setIdx);

const $ = q => document.querySelector(q);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { /* none */ } } };
const T = id => deck.theories[id];
const wait = ms => new Promise(r => setTimeout(r, ms));

let s = null, phase = 'intro', chosen = null, level = 3, stake = 20;

// ---------- intro, daily framing, streak (stub: per device)
const dayNo = Math.max(1, Math.floor((Date.now() - Date.UTC(2026, 11, 1)) / 864e5) + 1);
$('#dailyNo').textContent = `Daily Experiment #${dayNo}`;
// Deck picker: same game, any deck. #ai or #quantum in the link preselects one.
function renderDecks() {
  const box = $('#decks'); box.innerHTML = '';
  for (const [k, d] of Object.entries(DECKS)) {
    const b = el('button', 'deckpick' + (k === deckKey ? ' on' : ''));
    b.append(el('small', '', (BUILTIN[k] ? '' : '📥 ') + (d.short || 'Quantum mechanics')), el('b', '', d.title), el('span', '', d.subtitle));
    b.onclick = () => selectDeck(k);
    box.append(b);
  }
  const add = el('button', 'deckpick add'); add.append(el('b', '', '＋ Add a deck'), el('span', '', 'Import one a friend shared, or make your own with an AI chatbot.'));
  add.onclick = () => deckUI.open('import'); box.append(add);
  const sets = setsOf(DECKS[deckKey]);
  $('#deckTitle').textContent = sets.length > 1 ? `Pick a deck. Each run is ${deck.experiments.length} real experiments, from ${sets.length} different sets.` : `Pick a deck. Each one is ${deck.experiments.length} real experiments.`;
  const sp = $('#setPick'); sp.innerHTML = ''; sp.hidden = sets.length < 2;
  if (sets.length > 1) {
    sp.append(el('span', 'muted tiny', 'Experiments:'));
    sets.forEach((st, i) => { const b = el('button', 'setchip' + (i === setIdx ? ' on' : ''), `Set ${i + 1} · ${st.name}`); b.onclick = () => { setIdx = i; deck = activeDeck(DECKS[deckKey], i); renderDecks(); renderMap(); }; sp.append(b); });
    sp.append(el('span', 'muted tiny', 'Same theory cards, new evidence. Runs take turns.'));
  }
}
function selectDeck(k) {
  if (!DECKS[k]) return;
  deckKey = k; setIdx = (nextSets()[k] || 0) % setsOf(DECKS[k]).length; deck = activeDeck(DECKS[k], setIdx);
  history.replaceState(null, '', '#' + k); renderDecks(); renderMap();
}
const deckUI = initDeckUI({
  getDeck: () => DECKS[deckKey],
  onAdded: k => { DECKS = { ...BUILTIN, ...userDecks() }; if (phase !== 'intro') { phase = 'intro'; $('#daily').hidden = true; $('#play').hidden = true; $('#end').hidden = true; $('#dock').hidden = true; $('#intro').hidden = false; } selectDeck(k); window.scrollTo(0, 0); },
  onRemoved: k => { DECKS = { ...BUILTIN, ...userDecks() }; if (!DECKS[deckKey]) selectDeck('quantum'); else { renderDecks(); renderMap(); } },
  toast: t => toast(t),
});
$('#shareDeckBtn').onclick = () => deckUI.open('share');
// Memory review (spaced repetition): due cards from every deck you have.
const review = initReview({
  enter: () => { phase = 'daily'; $('#intro').hidden = true; $('#play').hidden = true; $('#end').hidden = true; $('#dock').hidden = true; showTab('table'); },
  leave: () => { phase = 'intro'; $('#intro').hidden = false; window.scrollTo(0, 0); },
  getDecks: () => Object.values(DECKS),
});
// Daily understanding challenge + league (optional, online when available).
const daily = initDaily({
  toast: t => toast(t),
  enter: () => { phase = 'daily'; $('#intro').hidden = true; $('#play').hidden = true; $('#end').hidden = true; $('#dock').hidden = true; showTab('table'); },
  leave: () => { phase = 'intro'; $('#intro').hidden = false; review.renderCard(); window.scrollTo(0, 0); },
  showTab: t => showTab(t),
  copy: async (txt, box) => { if (await copyText(txt)) toast('Copied. Paste it anywhere.'); else { const r = document.createRange(); r.selectNodeContents(box); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); toast('Selected: press Ctrl/Cmd + C to copy'); } },
});
renderDecks();
const today = new Date().toISOString().slice(0, 10);
let streak = +(store.get('popper-streak') || 0);
const last = store.get('popper-last');
if (last !== today) { const y = new Date(Date.now() - 864e5).toISOString().slice(0, 10); streak = last === y ? streak : 0; }
$('#streak').textContent = streak ? `🔥 ${streak}-day streak` : '🔥 start a streak';

$('#startBtn').onclick = startRun;
document.querySelectorAll('#tabs button').forEach(b => b.onclick = () => showTab(b.dataset.tab));
function showTab(t) {
  document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === t));
  document.querySelectorAll('.tabsec').forEach(x => x.classList.toggle('on', x.id === 'tab-' + t));
  $('#dock').style.display = t === 'table' && phase !== 'intro' && phase !== 'end' ? '' : 'none';
  window.scrollTo(0, 0);
}
$('#graveBtn').onclick = () => { if (matchMedia('(min-width:1100px)').matches) $('#tab-tree').scrollIntoView({ behavior: 'smooth' }); else showTab('tree'); };

function startRun() {
  s = newRun(deck); phase = 'start'; shown = { coins: deck.startCoins, xp: 0 };
  $('#intro').hidden = true; $('#end').hidden = true; $('#daily').hidden = true; $('#play').hidden = false; $('#dock').hidden = false; $('#dock').style.display = '';
  renderStats(); renderHand(); renderSide();
  beginRound();
}

// ---------- round flow
function beginRound() {
  const e = exp(deck, s);
  const card = $('#expCard');
  card.classList.add('down');
  setTimeout(() => {
    $('#eTag').textContent = `Experiment ${s.round + 1} of ${deck.experiments.length}${deck.setCount > 1 ? ` · Set ${deck.setIndex + 1}` : ''}`;
    $('#eBoss').hidden = !e.boss;
    $('#eTitle').textContent = e.title; $('#eSetup').textContent = e.setup; $('#eQ').textContent = e.question;
    const chat = e.visual === 'chat';
    C.hidden = chat; $('#chat').hidden = !chat;
    if (chat) { $('#chat').innerHTML = ''; $('#chat').append(el('div', 'chatwait', 'Press Fire to run the experiment.')); } else drawLab(e, []);
    card.classList.remove('down');
  }, 380);
  renderStats(); renderSide();
  if (!s.hand.length) setTimeout(() => comebackPhase(true), 500);
  else choosePhase();
}

function choosePhase() {
  phase = 'choose'; chosen = null;
  const p = $('#panel'); p.innerHTML = '';
  const d = el('div', 'drop', 'Drag the theory you believe onto the table, or tap it.'); d.id = 'drop';
  p.append(d);
  if (!matchMedia('(min-width:1100px)').matches) window.scrollTo({ top: 0, behavior: 'smooth' });
  sub(s.round === 0 ? 'Pick the theory you would bet on. Each card makes its own prediction.' : `Experiment ${s.round + 1}. Which theory do you back now?`);
  renderHand();
}

function playTheory(id) {
  if (phase !== 'choose') return;
  chosen = id; phase = 'bet';
  level = maxLevel(s, id);
  stake = s.coins ? Math.max(Math.min(5, s.coins), Math.round(s.coins * 0.25 / 5) * 5) : 0;
  renderHand(); renderBet();
  sub(`${T(id).name} makes a prediction. How bold will you be, and how much will you stake?`);
}

function renderBet() {
  const p = $('#panel'); p.innerHTML = '';
  const row = el('div', 'betrow');
  row.append(bigCard(chosen));
  const right = el('div');
  const texts = betTexts(deck, s.round, chosen);
  const dial = el('div', 'dial');
  for (const lv of BET_LEVELS) {
    const b = el('button'); b.innerHTML = `${LEVELS[lv].mult}×<small>${LEVELS[lv].label}</small>`;
    b.className = lv === level ? 'on' : ''; b.disabled = lv > maxLevel(s, chosen);
    b.title = b.disabled ? 'This theory was patched with an excuse, so it can only hedge now' : '';
    b.onclick = () => { level = lv; renderBet(); };
    dial.append(b);
  }
  const lbl = el('div', 'lbl', 'Boldness'); right.append(lbl, dial);
  const pred = el('div', 'pred'); pred.append(el('small', '', 'Your prediction'), document.createTextNode(texts[level]));
  right.append(pred);
  if (level === 1) right.append(el('div', 'note', 'A hedge can\'t fail, so it pays nothing. It protects your coins, not your theory: reality still tests what the theory really says.'));
  const st = el('div', 'stake');
  const r = el('input'); r.type = 'range'; r.min = 0; r.max = s.coins; r.step = 5; r.value = stake; r.setAttribute('aria-label', 'Stake');
  const v = el('b', '', `${stake} 🪙`);
  r.oninput = () => { stake = +r.value; v.textContent = `${stake} 🪙`; pay(); };
  st.append(el('span', 'muted tiny', 'Stake'), r, v); right.append(st);
  const po = el('div', 'payout'); right.append(po);
  const pay = () => {
    const L = LEVELS[level]; po.textContent = '';
    if (level === 1) { po.textContent = `Hedged: you keep your ${stake} either way, and earn nothing.`; return; }
    po.append(`If ${T(chosen).name} survives: `, el('span', 'w', `+${stake * L.win}`), ' · if reality refutes it: ', el('span', 'l', `−${Math.ceil(stake * L.lose)}`));
  };
  pay();
  const acts = el('div', 'actions');
  const fireB = el('button', 'btn fire', 'Fire 🔫'); fireB.onclick = fire; fireB.id = 'fireBtn';
  const back = el('button', 'linkbtn', 'Pick another theory'); back.onclick = () => choosePhase();
  acts.append(fireB, back); right.append(acts);
  row.append(right); p.append(row);
}

async function fire() {
  if (phase !== 'bet') return; // ignore double clicks and stale buttons
  phase = 'fire';
  const e = exp(deck, s);
  $('#fireBtn').disabled = true;
  sub('Firing… reality is answering.');
  await animateLab(e);
  const before = [...s.hand], coins0 = s.coins;
  const rec = settle(deck, s, chosen, level, stake);
  renderStats();
  if (rec.net) floatText(rec.net > 0 ? `+${rec.net} 🪙` : `${rec.net} 🪙`, rec.net > 0 ? 'var(--green)' : 'var(--red)');
  if (rec.xp) setTimeout(() => floatText(`+${rec.xp} 💡`, 'var(--blue)'), 400);
  showResult(rec, before);
}

function showResult(rec, before) {
  phase = 'result';
  const e = exp(deck, s);
  const p = $('#panel'); p.innerHTML = '';
  const g = el('div', 'resgrid');
  const c = bigCard(rec.played);
  stampOn(c, rec.survived ? ['ok', 'SURVIVED'] : ['bad', 'REFUTED']);
  if (!rec.survived) crackOn(c);
  g.append(c);
  const right = el('div');
  const d = el('div', 'delta ' + (rec.net > 0 ? 'pos' : rec.net < 0 ? 'neg' : 'zero'), rec.net > 0 ? `+${rec.net} 🪙` : rec.net < 0 ? `${rec.net} 🪙` : '±0 🪙');
  right.append(d);
  const betLine = rec.level === 1 ? 'You hedged, so no coins moved.' : rec.win ? `Your ${LEVELS[rec.level].label.toLowerCase()} bet won.` : `Your ${LEVELS[rec.level].label.toLowerCase()} bet lost.`;
  const thLine = rec.survived ? `${T(rec.played).name} survived a test it could have failed.` : `${T(rec.played).name} predicted "${e.outcomes[predictionOf(deck, s.round, rec.played)].text.replace(/^./, c => c.toLowerCase())}". Reality disagreed.`;
  right.append(el('div', 'note', `${betLine} ${thLine}`));
  const rb = el('div', 'box reality'); rb.style.marginTop = '10px';
  rb.append(el('div', 'lbl', 'What reality shows'), el('p', '', e.fact), el('div', 'src', `Source: ${e.evidence}`));
  right.append(rb);
  if (e.habit) { const hb = el('div', 'box habit'); hb.style.marginTop = '10px'; hb.append(el('div', 'lbl', '🧰 Everyday habit'), el('p', '', e.habit)); right.append(hb); }
  const others = rec.cracked.filter(id => id !== rec.played);
  if (others.length) right.append(el('div', 'note', `Reality also refuted ${others.map(id => T(id).name).join(' and ')}, which you were holding: ${others.length > 1 ? 'they' : 'it'} predicted something else. Facts test every theory, not just the one you bet on.`));
  if (rec.survived && rec.level > 1) right.append(el('div', 'note', `★ ${T(rec.played).name} gets stronger: it survived a real test.`));
  const acts = el('div', 'actions');
  if (!rec.survived) {
    if (candidates(deck, s).length || hintCard(deck, s)) { const b = el('button', 'btn', 'Make a comeback 💡'); b.onclick = () => comebackPhase(false); acts.append(b); }
    const r = el('button', 'btn ghost', 'Rescue it with an excuse 🩹'); r.onclick = rescuePhase; acts.append(r);
    if (s.hand.length) { const k = el('button', 'linkbtn', 'Let it go, keep my other cards'); k.onclick = interpretPhase; acts.append(k); }
    sub(`Refuted. Being wrong is where learning starts. Propose a better theory that fits every fact.`);
  } else {
    const n = el('button', 'btn', 'What does it mean? →'); n.onclick = interpretPhase; acts.append(n);
    sub(e.fact);
  }
  right.append(acts); g.append(right); p.append(g); focusPanel();
  renderHand(before, rec.cracked);
  setTimeout(() => { renderHand(); renderSide(); }, 1400);
}

async function comebackPhase(pre) {
  phase = 'comeback';
  const p = $('#panel'); p.innerHTML = '';
  const box = el('div', 'box');
  box.append(el('div', 'lbl', pre ? 'Your hand is empty' : 'Comeback round'));
  box.append(el('p', '', 'Propose a new theory. It has to fit every fact seen so far: the facts are the critics.'));
  const facts = el('div', 'facts');
  const chips = s.facts.map(i => { const f = el('span', 'fact pend', `Exp ${i + 1}: ${deck.experiments[i].outcomes[deck.experiments[i].result].specific}`); facts.append(f); return f; });
  box.append(facts);
  const cands = el('div', 'cands');
  const list = candidates(deck, s);
  const hint = hintCard(deck, s);
  list.forEach((id, k) => { const c = card(id); c.classList.add('deal'); c.style.animationDelay = `${k * 0.12}s`; c.onclick = () => check(id, c); cands.append(c); });
  if (hint) { const c = card(hint); c.classList.add('deal'); c.append(el('span', 'cons', '💡 hint card · +10 only')); c.onclick = () => check(hint, c); cands.append(c); }
  if (hint) box.insertBefore(el('p', 'note', 'No unlocked theory is left, so a hint card appears. It fits the facts so far, but you didn\'t find it yourself: +10 Insight only.'), cands);
  box.append(cands);
  const out = el('div'); box.append(out);
  p.append(box); focusPanel();
  sub('Comeback: which new theory survives everything you have seen?');
  let busy = false;
  async function check(id, c) {
    if (busy) return; busy = true;
    cands.querySelectorAll('.card').forEach(x => { if (x !== c) x.style.opacity = '.35'; });
    const res = tryComeback(deck, s, id);
    for (let k = 0; k < res.checks.length; k++) {
      chips[k].classList.remove('pend'); chips[k].classList.add(res.checks[k].ok ? 'ok' : 'bad');
      chips[k].textContent = (res.checks[k].ok ? '✓ ' : '✗ ') + chips[k].textContent;
      await wait(260);
      if (!res.checks[k].ok) break;
    }
    out.innerHTML = '';
    const acts = el('div', 'actions');
    if (res.ok) {
      stampOn(c, ['ok', 'FITS ALL']);
      floatText(`+${res.xp} 💡`, 'var(--blue)');
      out.append(el('p', 'note', `${T(id).name} fits every fact so far. Insight +${res.xp}: you replaced a refuted idea with a better one. It joins your hand.`));
      const b = el('button', 'btn', pre ? 'Back to the experiment' : 'What does it mean? →'); b.onclick = pre ? choosePhase : interpretPhase; acts.append(b);
      sub(`${T(id).name} survives every fact so far. That is Insight.`);
    } else {
      stampOn(c, ['bad', 'REFUTED']); crackOn(c);
      const f = deck.experiments[res.failedAt];
      out.append(el('p', 'note', `${T(id).name} is refuted by experiment ${res.failedAt + 1}: ${f.fact}`));
      if (candidates(deck, s).length || hintCard(deck, s)) { const b = el('button', 'btn', 'Try another theory'); b.onclick = () => comebackPhase(pre); acts.append(b); }
      else if (s.hand.length) { const b = el('button', 'btn ghost', pre ? 'Back to the experiment' : 'Continue with my other cards'); b.onclick = pre ? choosePhase : interpretPhase; acts.append(b); }
      sub(`Refuted by a fact you already saw. Try another.`);
    }
    out.append(acts); renderStats(); renderHand(); renderSide();
  }
}

function rescuePhase() {
  const r = rescue(deck, s);
  const p = $('#panel'); p.innerHTML = '';
  const g = el('div', 'resgrid');
  const c = bigCard(r.id); stampOn(c, ['patch', 'PATCHED']); g.append(c);
  const right = el('div');
  right.append(el('div', 'lbl', 'Ad hoc rescue'), el('p', '', `Excuse: "${r.excuse}."`));
  right.append(el('p', 'note', `${T(r.id).name} stays in your hand, but from now on it can only hedge: it can never win coins again. Patching a theory to dodge a fact makes it say less, so it is worth less. No Insight for this one.`));
  const acts = el('div', 'actions'); const b = el('button', 'btn', 'What does it mean? →'); b.onclick = interpretPhase; acts.append(b);
  right.append(acts); g.append(right); p.append(g); focusPanel();
  sub('Ad hoc: the theory survives, but only by saying less.');
  renderHand(); renderSide();
}

function interpretPhase() {
  phase = 'interpret';
  const e = exp(deck, s);
  const p = $('#panel'); p.innerHTML = '';
  const box = el('div', 'box');
  box.append(el('div', 'lbl', 'Interpretation'), el('p', '', 'The fact is settled. What it means is not. Pick the reading you would keep: there is no right answer here, only better and worse explanations.'));
  const list = el('div', 'interps');
  const maxShare = Math.max(...e.interpretations.map(x => x.share));
  const btns = e.interpretations.map((it, i) => {
    const b = el('button', 'interp'); b.append(el('i', 'bar'), el('div', 't', it.text));
    const meta = el('div', 'meta', ''); b.append(meta);
    b.onclick = () => choose(i);
    list.append(b); return { b, meta, it };
  });
  box.append(list);
  const out = el('div'); box.append(out);
  p.append(box); focusPanel();
  sub('Facts are settled. Interpretations are open, and they feed your next conjecture.');
  function choose(i) {
    interpret(s, i);
    btns.forEach((x, k) => {
      x.b.disabled = true; x.b.setAttribute('disabled', '');
      x.b.querySelector('.bar').style.width = x.it.share + '%';
      x.meta.textContent = `${x.it.share}% of players`;
      if (x.it.share === maxShare) { const m = el('span', 'maj', x.it.consensus ? 'consensus' : 'majority'); x.meta.append(m); }
      if (k === i) x.b.classList.add('mine');
    });
    const it = e.interpretations[i];
    const pf = el('div', 'pitfall');
    pf.append(el('div', 'lbl', '⚠ Pitfall'));
    if (it.share === maxShare) pf.append(el('p', 'note', 'You are with the majority here. Agreeing with most people is not the same as understanding.'));
    pf.append(el('p', '', it.pitfall));
    out.innerHTML = ''; out.append(pf);
    const acts = el('div', 'actions');
    const last = s.round === deck.experiments.length - 1;
    const b = el('button', 'btn', last ? 'Finish the run' : 'Next experiment →'); b.onclick = () => { if (phase !== 'interpret') return; if (nextRound(deck, s)) beginRound(); else endScreen(); };
    acts.append(b); out.append(acts);
    sub(`You read it as: ${it.text}. Pitfall flipped.`);
    renderSide();
  }
}

// ---------- end of run: your deck is your understanding
function endScreen() {
  phase = 'end';
  store.set('popper-last', today); if (last !== today) store.set('popper-streak', String(streak + 1));
  // Next run of this deck uses the next set; the facts of this run go into the memory deck.
  const ns = nextSets(); ns[deckKey] = (deck.setIndex + 1) % (deck.setCount || 1); store.set(SETKEY, JSON.stringify(ns));
  const added = meetRun(deck, s);
  $('#play').hidden = true; $('#dock').hidden = true;
  const end = $('#end'); end.hidden = false; end.innerHTML = '';
  const c = el('div', 'endc');
  c.append(el('div', 'daily', `Daily Experiment #${dayNo} · complete${deck.setCount > 1 ? ` · Set ${deck.setIndex + 1} of ${deck.setCount}` : ''}`), el('h1', '', 'Run complete'));
  const cal = calibration(s);
  const sc = el('div', 'scores');
  [['🪙 ' + s.coins, 'coins'], ['💡 ' + s.xp, 'insight'], ['🎯 ' + (cal == null ? '–' : cal + '%'), 'calibration']].forEach(([a, b]) => { const d = el('div', 'score'); d.append(el('b', '', a), el('small', '', b)); sc.append(d); });
  c.append(sc);
  const line = shareLine(s);
  const sh = el('div', 'share');
  const txt = `Popper · Daily Experiment #${dayNo} · ${deck.title}\n${line}\n🪙 ${s.coins} · 💡 ${s.xp}${cal == null ? '' : ` · 🎯 ${cal}%`}`;
  sh.append(el('div', '', `Popper · Daily Experiment #${dayNo} · ${deck.title}`), el('div', 'grid', line), el('div', '', `🪙 ${s.coins} · 💡 ${s.xp}${cal == null ? '' : ` · 🎯 ${cal}%`}`));
  c.append(sh);
  const acts = el('div', 'actions');
  const cp = el('button', 'btn', 'Copy my result');
  cp.onclick = async () => { try { await navigator.clipboard.writeText(txt); toast('Copied. Paste it anywhere.'); } catch { const r = document.createRange(); r.selectNodeContents(sh); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); toast('Selected: press Ctrl/Cmd + C to copy'); } };
  const again = el('button', 'btn ghost', deck.setCount > 1 ? 'Play the next set' : 'Play again'); again.onclick = () => { selectDeck(deckKey); startRun(); };
  const th = el('button', 'btn ghost', 'Thinkers like you'); th.onclick = () => { if (matchMedia('(min-width:1100px)').matches) $('#tab-thinkers').scrollIntoView({ behavior: 'smooth' }); else showTab('thinkers'); };
  const shd = el('button', 'btn ghost', 'Share this deck'); shd.onclick = () => deckUI.open('share');
  acts.append(cp, again, th, shd); c.append(acts);
  c.append(el('p', 'note', '🟢 bet won · 🔴 bet lost · 🟡 hedged · 💡 comeback · 🩹 rescued with an excuse'));
  c.append(el('h3', '', 'The theories that survived'));
  const hand = el('div', 'endhand'); s.hand.forEach(id => hand.append(card(id))); if (!s.hand.length) hand.append(el('p', 'muted', 'None. Every theory you held was refuted.'));
  c.append(hand);
  c.append(el('p', 'note', `Your deck is your understanding: what is left has survived every experiment you saw. ${s.grave.length} theories are in the graveyard, each killed by a fact.`));
  const habits = deck.experiments.filter(x => x.habit);
  if (habits.length) {
    c.append(el('h3', '', 'Your everyday toolkit'));
    const ul = el('ol', 'toolkit'); habits.forEach(x => ul.append(el('li', '', x.habit))); c.append(ul);
  }
  const ms = memStats();
  const mem = el('div', 'box memnote'); mem.append(el('div', 'lbl', '🧠 Memory deck'), el('p', '', `${added ? `${added} new memory card${added > 1 ? 's' : ''} from this run. ` : ''}${ms.total} cards in all. ${ms.next != null ? `First review ${inDays(ms.next)}` : ms.due ? `${ms.due} due now` : ''}: they come back just before you would forget them.`));
  c.append(mem);
  if (deck.setCount > 1) c.append(el('p', 'note', `Next time, this deck deals Set ${(deck.setIndex + 1) % deck.setCount + 1}: "${setsOf(DECKS[deckKey])[(deck.setIndex + 1) % deck.setCount].name}". Same theory cards, new evidence.`));
  end.append(c);
  review.renderCard();
  renderStats(); renderSide(); window.scrollTo(0, 0);
}

// ---------- rendering helpers
function card(id, extra) {
  const t = T(id) || { name: String(id), icon: '', claim: '' };
  const c = el('button', 'card'); c.type = 'button'; c.dataset.id = id;
  c.append(el('div', 'ty', t.custom ? 'Your theory' : 'Theory'), el('div', 'ic', t.icon), el('div', 'nm', t.name), el('div', 'cl', t.claim));
  const st = s?.stars[id]; if (st) c.append(el('div', 'stars', '★'.repeat(Math.min(st, 4))));
  if (s?.patched[id]) c.append(el('span', 'patch', '🩹 patched · hedge only'));
  if (t.consensus) c.append(el('span', 'cons', `${t.consensus.share}% believe this`));
  if (extra) c.classList.add(extra);
  return c;
}
function bigCard(id) { const c = card(id, 'big'); c.tabIndex = -1; return c; }
function stampOn(c, [cls, text]) { c.querySelector('.stamp')?.remove(); c.append(el('div', 'stamp ' + cls, text)); }
function crackOn(c) {
  c.classList.add('cracking');
  c.insertAdjacentHTML('beforeend', '<svg class="crack" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M48 0 L52 18 L40 30 L56 46 L44 62 L60 80 L50 100" fill="none" stroke="#5a2a2a" stroke-width="1.6"/><path d="M40 30 L22 38 M56 46 L78 52 M44 62 L30 74" fill="none" stroke="#5a2a2a" stroke-width="1"/></svg>');
}

function renderHand(list, cracked = []) {
  const h = $('#hand'); h.innerHTML = '';
  const ids = list || s.hand;
  h.classList.toggle('locked', phase !== 'choose');
  if (!ids.length) h.append(el('div', 'empty', 'No theories in hand.'));
  for (const id of ids) {
    if (id === chosen && phase === 'bet') continue;
    const c = card(id);
    if (cracked.includes(id)) { crackOn(c); c.classList.add('tograve'); }
    if (phase === 'choose') attachDrag(c, id);
    h.append(c);
  }
  $('#gCount').textContent = s.grave.length;
}

// Drag a card onto the table, or tap it.
function attachDrag(c, id) {
  let sx = 0, sy = 0, drag = null, ox = 0, oy = 0;
  c.addEventListener('pointerdown', e => { sx = e.clientX; sy = e.clientY; const r = c.getBoundingClientRect(); ox = sx - r.left; oy = sy - r.top; c.setPointerCapture(e.pointerId); });
  c.addEventListener('pointermove', e => {
    if (!c.hasPointerCapture(e.pointerId)) return;
    if (!drag && Math.hypot(e.clientX - sx, e.clientY - sy) > 8) { drag = c; c.classList.add('dragging'); c.style.width = c.offsetWidth + 'px'; }
    if (drag) { c.style.left = (e.clientX - ox) + 'px'; c.style.top = (e.clientY - oy) + 'px'; $('#drop')?.classList.toggle('hot', overDrop(e)); }
  });
  c.addEventListener('pointerup', e => {
    const was = drag; drag = null;
    if (was) { c.classList.remove('dragging'); c.style.left = c.style.top = c.style.width = ''; $('#drop')?.classList.remove('hot'); if (overDrop(e)) playTheory(id); return; }
    playTheory(id);
  });
  c.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); playTheory(id); } });
}
function overDrop(e) { const d = $('#drop'); if (!d) return false; const r = d.getBoundingClientRect(); return e.clientX > r.left - 20 && e.clientX < r.right + 20 && e.clientY > r.top - 40 && e.clientY < r.bottom + 60; }

let shown = { coins: deck.startCoins, xp: 0 };
function renderStats() {
  const set = (sel, v, key) => { const n = $(sel); if (shown[key] !== v) { n.parentElement.classList.remove('bump'); void n.offsetWidth; n.parentElement.classList.add('bump'); countTo(n, shown[key] ?? v, v); shown[key] = v; } else n.textContent = v; };
  if (!s) return;
  set('#sCoins', s.coins, 'coins'); set('#sXp', s.xp, 'xp');
  const c = calibration(s); $('#sCal').textContent = c == null ? '–' : c + '%';
  $('#sRound').textContent = s.done ? 'Done' : `${s.round + 1}/${deck.experiments.length}`;
}
function countTo(n, a, b) { const t0 = performance.now(); const f = t => { const k = Math.min(1, (t - t0) / 600); n.textContent = Math.round(a + (b - a) * k); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }
// On phones the panel sits under the experiment card: bring each new step into view.
function focusPanel() { setTimeout(() => $('#panel').scrollIntoView({ behavior: 'smooth', block: 'start' }), 60); }
function sub(t) { $('#sub').textContent = t; }
function toast(t) { const x = $('#toast'); x.textContent = t; x.hidden = false; clearTimeout(toast.h); toast.h = setTimeout(() => x.hidden = true, 2600); }
function floatText(t, color) { const f = el('div', 'float', t); f.style.color = color; const r = $('#sCoins').getBoundingClientRect(); f.style.left = (r.left - 10) + 'px'; f.style.top = (r.bottom + 30) + 'px'; document.body.append(f); setTimeout(() => f.remove(), 1300); }

// ---------- side: deck & tree, thinkers, map
function renderSide() { renderTree(); renderThinkers(); renderMap(); }
function renderTree() {
  const t = $('#tree'); t.innerHTML = '';
  if (!s) { t.append(el('p', 'muted tiny', 'Your theories, the facts that tested them, and the graveyard.')); return; }
  const a = el('div', 'tsec'); a.append(el('b', '', 'In your hand'));
  const m = el('div', 'minis'); s.hand.forEach(id => m.append(el('span', 'mini', `${T(id).icon} ${T(id).name}${s.stars[id] ? ' ' + '★'.repeat(s.stars[id]) : ''}${s.patched[id] ? ' 🩹' : ''}`)));
  if (!s.hand.length) m.append(el('span', 'muted tiny', 'empty'));
  a.append(m); t.append(a);
  if (s.log.length) {
    const b = el('div', 'tsec'); b.append(el('b', '', 'Your run, as a tree'));
    const tl = el('div', 'timeline');
    s.log.forEach(r => {
      const e = deck.experiments[r.exp];
      const d = el('div', 'tl ' + (r.level === 1 ? 'vague' : r.win ? 'win' : 'lose'));
      d.append(el('div', 'k', `Exp ${r.exp + 1} · ${e.title}`));
      const l1 = el('div'); l1.append('Backed '); l1.append(el('b', '', T(r.played).name)); l1.append(` · ${LEVELS[r.level].label.toLowerCase()} · ${r.stake} 🪙 → ${r.level === 1 ? 'hedged' : r.net >= 0 ? '+' + r.net : r.net}`); d.append(l1);
      d.append(el('div', r.survived ? '' : 'rf', r.survived ? 'Theory survived ✓' : `Refuted by reality: ${e.outcomes[e.result].specific.replace(/^./, c => c.toLowerCase())}`));
      const others = r.cracked.filter(x => x !== r.played); if (others.length) d.append(el('div', 'rf', `Also refuted: ${others.map(x => T(x).name).join(', ')}`));
      r.comebackFails.forEach(x => d.append(el('div', 'rf', `Comeback ${T(x).name} failed`)));
      if (r.comeback) d.append(el('div', 'cb', `💡 Came back with ${T(r.comeback).name}`));
      if (r.adhoc) d.append(el('div', 'ah', `🩹 Rescued with "${e.excuse}"`));
      if (r.interp != null) d.append(el('div', 'muted', `Reads it as: ${e.interpretations[r.interp].text}`));
      tl.append(d);
    });
    b.append(tl); t.append(b);
  }
  if (s.grave.length) {
    const c = el('div', 'tsec'); c.append(el('b', '', `Graveyard (${s.grave.length})`));
    s.grave.forEach(g => { const d = el('div', 'gr'); d.append(el('s', '', T(g.id).name)); d.append(` killed by experiment ${g.by + 1}: it predicted "${deck.experiments[g.by].outcomes[g.predicted].text.replace(/^./, c => c.toLowerCase())}"`); c.append(d); });
    t.append(c);
  }
}
function renderThinkers() {
  const box = $('#thinkers');
  if (!s || !s.log.length) return;
  box.innerHTML = '';
  const list = matchPlayers(deck, s, deck.samples || []);
  if (!list.length) { box.append(el('p', 'muted tiny', deck.samples?.length ? 'No close matches yet.' : 'This deck has no sample players yet. Share it: friends who play it become your thinkers.')); return; }
  for (const p of list) {
    const d = el('div', 'who');
    d.append(el('span', 'av', p.name.split(/[ ,]+/).filter(w => /^\p{L}/u.test(w)).slice(0, 2).map(w => w[0]).join('')));
    const mid = el('div'); const nm = el('b', '', p.name); nm.append(el('span', 'tag', 'sample')); mid.append(nm, el('small', '', p.bio));
    p.reasons.forEach(r => mid.append(el('small', '', '• ' + r)));
    if (phase === 'end') { const b = el('button', 'btn small ghost', 'Request intro'); b.style.marginTop = '6px'; b.onclick = () => { b.disabled = true; b.textContent = 'Requested ✓'; toast(`Intro request sent to ${p.name} with your run (demo)`); }; mid.append(b); }
    d.append(mid, el('span', 'pct', p.pct + '%'));
    box.append(d);
  }
}
function renderMap() {
  const m = $('#map'); m.innerHTML = '';
  const w = el('div', 'map');
  deck.experiments.forEach((e, i) => {
    const done = s && (i < s.round || s.done), cur = s && !s.done && i === s.round;
    const d = el('div', 'lv' + (done ? ' done' : cur ? ' cur' : ''));
    d.append(el('span', 'dot', done ? '✓' : String(i + 1)));
    const t = el('div'); t.append(el('div', '', e.title)); t.append(el('small', '', e.boss ? 'Boss round · counterexample' : `Level ${i + 1}`)); d.append(t);
    w.append(d);
  });
  (deck.future || []).forEach(f => { const d = el('div', 'lv lock'); d.append(el('span', 'dot', '🔒')); const t = el('div'); t.append(el('div', '', f)); t.append(el('small', '', 'next deck · coming soon')); d.append(t); w.append(d); });
  m.append(w);
  const ms = memStats();
  m.append(el('div', 'league', `🔥 Streak: ${streak} day${streak === 1 ? '' : 's'} · 🧠 Memory: ${ms.total} cards${ms.total ? `, ${ms.due} due${ms.next != null && !ms.due ? `, next ${inDays(ms.next)}` : ''}` : ''} · 🏆 League: see the League panel`));
}

// ---------- the lab: schematic + screen, dots arrive one by one
const C = $('#lab'), X = C.getContext('2d');
const SX = 230, SW = 480, SY = 14, SH = 202;
const DIST = {
  stripes: x => Math.cos(x * Math.PI * 3.2) ** 2 * Math.exp(-x * x / (2 * 0.42 * 0.42)),
  bands: x => Math.exp(-((x - 0.33) ** 2) / (2 * 0.12 ** 2)) + Math.exp(-((x + 0.33) ** 2) / (2 * 0.12 ** 2)),
  dots: x => Math.cos(x * Math.PI * 3.2) ** 2 * Math.exp(-x * x / (2 * 0.42 * 0.42)),
};
function sample(kind) { const f = DIST[kind]; for (;;) { const x = Math.random() * 2 - 1; if (Math.random() < f(x)) return x; } }
function drawLab(e, dots, big) {
  X.clearRect(0, 0, C.width, C.height);
  X.fillStyle = '#0a0716'; X.fillRect(0, 0, C.width, C.height);
  // gun, beam, barrier with two slits, screen edge
  X.fillStyle = '#3d3170'; X.fillRect(14, 100, 34, 30); X.fillStyle = '#c4b5fd'; X.fillRect(48, 112, 8, 6);
  X.strokeStyle = 'rgba(216,180,254,.25)'; X.setLineDash([4, 6]); X.beginPath(); X.moveTo(58, 115); X.lineTo(120, 115); X.stroke(); X.setLineDash([]);
  X.fillStyle = '#a99fcf'; X.fillRect(122, 20, 6, 70); X.fillRect(122, 102, 6, 26); X.fillRect(122, 140, 6, 70);
  X.fillStyle = '#a99fcf'; X.font = '11px Inter, sans-serif'; X.fillText('electrons', 10, 150); X.fillText('two slits', 102, 226);
  X.fillStyle = '#4c3f85'; X.fillRect(200, 20, 4, 190);
  if (e.prop === 'eye') { X.font = '22px sans-serif'; X.fillText('👁', 140, 60); X.fillStyle = '#f0abfc'; X.font = 'bold 10px Inter, sans-serif'; X.fillText('DETECTOR ON', 134, 80); }
  if (e.prop === 'tape') { X.fillStyle = '#ff5c6c'; X.beginPath(); X.arc(150, 52, 6, 0, 7); X.fill(); X.fillStyle = '#f0abfc'; X.font = 'bold 10px Inter, sans-serif'; X.fillText('RECORDING', 132, 74); X.fillText('NOBODY READS', 128, 86); }
  // screen, front view
  X.fillStyle = '#120d24'; X.fillRect(SX, SY, SW, SH); X.strokeStyle = '#352b5e'; X.strokeRect(SX + .5, SY + .5, SW - 1, SH - 1);
  X.fillStyle = '#6f6699'; X.font = '11px Inter, sans-serif'; X.fillText('screen', SX + 8, SY + SH - 8);
  for (const d of dots) {
    const px = SX + SW / 2 + d.x * SW / 2 * 0.95, py = SY + d.y * SH;
    X.fillStyle = big ? '#ffffff' : 'rgba(216,180,254,.85)';
    X.beginPath(); X.arc(px, py, big ? 5 : 1.6, 0, 7); X.fill();
    if (big) { X.strokeStyle = 'rgba(216,180,254,.6)'; X.lineWidth = 2; X.beginPath(); X.arc(px, py, 11, 0, 7); X.stroke(); X.lineWidth = 1; }
  }
  if (dots.length) { X.fillStyle = '#f0abfc'; X.font = 'bold 12px Inter, sans-serif'; X.textAlign = 'right'; X.fillText(`${dots.length.toLocaleString()} electron${dots.length > 1 ? 's' : ''}`, SX + SW - 8, SY + 16); X.textAlign = 'left'; }
}
// Chat experiments: the conversation plays out, then the check that settles it.
async function animateChat(e) {
  const box = $('#chat'); box.innerHTML = '';
  for (const m of e.chat) {
    if (m.tag) box.append(el('div', 'chattag', m.tag));
    const b = el('div', 'bub ' + m.who); box.append(b);
    if (m.who === 'ai' || m.who === 'lab') {
      if (m.who === 'ai') { const dots = el('span', 'typing', '•••'); b.append(dots); await wait(550); dots.remove(); } else await wait(250);
      for (let i = 0; i < m.text.length; i += 3) { b.textContent = m.text.slice(0, i + 3); await wait(12); }
    } else { b.textContent = m.text; await wait(350); }
    box.scrollTop = box.scrollHeight;
  }
  await wait(300);
  const c = el('div', 'chatcheck', e.check); box.append(c); box.scrollTop = box.scrollHeight;
  await wait(700);
}
function animateLab(e) {
  if (e.visual === 'chat') return animateChat(e);
  const kind = e.visual, dots = [];
  const total = e.speed === 'fast' ? 1800 : e.speed === 'single' ? 7 : 1500;
  const dur = e.speed === 'fast' ? 1700 : e.speed === 'single' ? 3000 : 3200;
  return new Promise(res => {
    const t0 = performance.now();
    const f = t => {
      const k = Math.min(1, (t - t0) / dur);
      const want = e.speed === 'single' ? Math.min(total, Math.floor(k * total + 0.6)) : e.speed === 'build' ? Math.floor(total * k ** 2.2) : Math.floor(total * k);
      while (dots.length < want) dots.push({ x: sample(kind === 'dots' ? 'dots' : kind), y: 0.06 + Math.random() * 0.88 });
      drawLab(e, dots, e.speed === 'single');
      if (k < 1) requestAnimationFrame(f); else setTimeout(res, 350);
    };
    requestAnimationFrame(f);
  });
}

renderMap();
