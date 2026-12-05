import domain from './domains/quantum.js';
import { newSession, applyBackground, nextQuestion, answer, frontier, stateOf, topStyle, match, choiceOf, conjectureTree } from './profile-engine.js';

const $ = s => document.querySelector(s);
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { /* no storage */ } } };
const POOL_KEY = 'popper-pool-' + domain.id;
const localPool = () => { try { return JSON.parse(store.get(POOL_KEY) || '[]'); } catch { return []; } };
const pool = () => [...domain.samples.map(p => ({ ...p, sample: true })), ...localPool()];
let s = null, current = null;

$('#domTitle').textContent = domain.title;

// ---------- quiz flow
function start() {
  s = newSession(); current = 'bg';
  $('#intro').hidden = true; $('#result').hidden = true; $('#quiz').hidden = false; $('#treeCard').hidden = true; $('#quiz').after($('#treeCard'));
  $('#guessBox').hidden = true; $('#reality').hidden = true; $('#opts').hidden = false;
  $('#qNode').textContent = 'Your background'; $('#qCount').textContent = '';
  $('#qText').textContent = domain.background.q;
  renderOpts(domain.background.options, i => { applyBackground(s, domain, i); step(); });
  renderLive();
}
const KIND_LABEL = { probe: 'Counterexample', retry: 'New problem', check: 'Quick check of your background' };
function step() {
  const q = nextQuestion(s, domain);
  if (!q) return finish();
  const n = q.node, item = q.item;
  current = n.id;
  $('#qNode').textContent = KIND_LABEL[q.kind] ? `${KIND_LABEL[q.kind]} · ${n.label}` : n.label;
  $('#qCount').textContent = q.kind === 'style' ? 'Last question' : `Question ${s.asked + 1}`;
  $('#qText').textContent = item.q;
  $('#reality').hidden = true;
  // shuffle options except "not sure" so position gives nothing away (stable per node)
  const off = n.id.length + (q.kind === 'probe' ? 2 : q.kind === 'retry' ? 1 : 0);
  const opts = item.options.map((o, i) => ({ o, i }));
  if (q.kind !== 'style') { const last = opts.pop(); opts.sort((a, b) => ((a.i * 7 + off) % 5) - ((b.i * 7 + off) % 5)); opts.push(last); }
  // (v6) Conjecture first: on a new problem you write your own guess before seeing anyone else's explanations.
  const wantGuess = q.kind === 'main' || q.kind === 'retry';
  const showOpts = () => {
    $('#guessBox').hidden = true; $('#opts').hidden = false;
    const g = $('#guessIn').value.trim();
    $('#guessEcho').hidden = !g; $('#guessEcho').textContent = g ? `Your guess: "${g}". Pick the explanation closest to it.` : '';
    renderOpts(opts.map(x => x.o), i => {
      const o = opts[i].o;
      const idx = q.kind === 'retry' ? domain.items[n.id].options.indexOf(o) : opts[i].i;
      const res = answer(s, n.id, o, idx, q.kind, domain, g);
      if (q.kind === 'main' || q.kind === 'check') s.last = { node: n.id, opt: o };
      renderLive();
      if (!res) return step();
      showReality(q, o, res, g);
    });
  };
  $('#guessEcho').hidden = true; $('#opts').innerHTML = '';
  if (wantGuess) {
    $('#guessIn').value = ''; $('#guessBox').hidden = false; $('#opts').hidden = true;
    $('#guessBtn').onclick = showOpts; $('#guessSkip').onclick = () => { $('#guessIn').value = ''; showOpts(); };
    $('#guessIn').onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); showOpts(); } };
    setTimeout(() => $('#guessIn').focus(), 0);
  } else { $('#guessIn').value = ''; showOpts(); }
  renderLive();
}

// (v6) Reality answers, not us: after each choice, show what actually happens, and what that does to your conjecture.
const VERDICT = {
  survived: ['ok', 'Your conjecture survived the test'],
  probe: ['ok', 'It survived. Now let\'s try to break it'],
  refuted: ['bad', 'Refuted by reality'],
  open: ['open', 'No conjecture yet: here is what reality shows'],
  learned: ['learn', 'Your new conjecture survives: you changed your mind because of the evidence'],
  failed: ['bad', 'The counterexample broke it'],
};
function showReality(q, o, res, guess) {
  const box = $('#reality'); box.hidden = false; $('#opts').hidden = true; $('#guessEcho').hidden = true;
  let [cls, title] = VERDICT[res.verdict] || VERDICT.open;
  if (q.kind === 'probe' && res.verdict === 'survived') title = 'It survived the counterexample too. That counts as known';
  if (q.kind === 'retry' && res.verdict === 'open') title = 'Still open. This stays one of your next problems';
  if (q.kind === 'probe' && res.verdict === 'open') title = 'Not sure yet. Partly understood, this stays a problem to work on';
  box.className = 'reality ' + cls;
  box.querySelector('.rv').textContent = title;
  const mine = box.querySelector('.rmine'); mine.innerHTML = '';
  if (guess) { const g = document.createElement('div'); g.textContent = `You guessed: "${guess}"`; mine.append(g); }
  if (o.state !== 'unknown') { const c = document.createElement('div'); c.textContent = `Closest explanation: "${o.text}"`; mine.append(c); }
  box.querySelector('.rreal').textContent = res.reality;
  const next = nextQuestion(s, domain);
  const btn = box.querySelector('button');
  btn.textContent = !next ? 'See your profile' : next.kind === 'probe' ? 'Face a counterexample' : next.kind === 'retry' ? 'Take on the new problem' : 'Next problem';
  btn.onclick = step; btn.focus();
}
function renderOpts(list, onPick) {
  const box = $('#opts'); box.innerHTML = '';
  list.forEach((o, i) => { const b = document.createElement('button'); b.className = 'opt'; b.textContent = o.text; b.onclick = () => onPick(i); box.append(b); });
}
function finish() {
  current = null;
  for (const n of domain.nodes) if (!s.states[n.id]) s.states[n.id] = 'unreached';
  $('#quiz').hidden = true; $('#result').hidden = false;
  const lab = id => domain.nodes.find(n => n.id === id).label;
  const known = domain.nodes.filter(n => ['known', 'assumed'].includes(s.states[n.id])).map(n => n.label);
  const learned = domain.nodes.filter(n => s.states[n.id] === 'learned').map(n => n.label);
  const fr = frontier(s.states, domain).map(lab);
  const top = topStyle(s.styles);
  const sum = $('#sum'); sum.innerHTML = '';
  const row = (title, items, cls) => { const d = document.createElement('div'); const b = document.createElement('b'); b.textContent = title; d.append(b); const c = document.createElement('div'); c.className = 'chips'; (items.length ? items : ['none']).forEach(t => { const sp = document.createElement('span'); sp.className = 'chip ' + cls; sp.textContent = t; c.append(sp); }); d.append(c); sum.append(d); };
  row('Survived every test', known, 'k');
  if (learned.length) row('Learned here (refuted, then revised)', learned.map((l, i) => `${l}: no longer "${s.revised[i] || ''}"`), 'l');
  row('Survived once, broken by a counterexample', domain.nodes.filter(n => s.states[n.id] === 'partial').map(n => n.label), 'p');
  row('Conjectures you still hold', s.mis, 'm'); row('Your next problems', fr, 'f');
  if (s.bgCheck) { const bc = document.createElement('div'); bc.innerHTML = '<b>Background check</b> '; bc.append(document.createTextNode(s.bgCheck.ok ? `Confirmed: you answered "${lab(s.bgCheck.node)}" correctly, so we skipped the basics.` : `Not confirmed on "${lab(s.bgCheck.node)}", so we asked the basics instead of assuming them.`)); sum.append(bc); }
  const st = document.createElement('div'); st.innerHTML = '<b>How you reason</b> '; st.append(document.createTextNode((top ? domain.styles[top] : 'not clear yet') + (s.styleChoice && s.styleChoice !== top ? ` (your right answers lean this way, though you said you prefer ${domain.styles[s.styleChoice].toLowerCase()})` : ''))); sum.append(st);
  const m = match(s, pool(), domain);
  renderMatches($('#guides'), m.guides, 'guide');
  // In the result, the tree sits under the summary; during the questions it sits under the question.
  $('#result').firstElementChild.after($('#treeCard')); $('#treeCard').hidden = false; renderTree();
  $('#poolNote').textContent = `Matched against ${pool().length} profiles (${domain.samples.length} sample profiles for the demo${localPool().length ? `, ${localPool().length} from this device` : ''}).`;
  renderLive();
}

// ---------- right panel: live graph, thinks like you, where you differ
const COLORS = { known: '#3ddc97', assumed: '#3ddc97', learned: '#5ec8ff', partial: '#c9d96a', mis: '#ff5d73', unknown: '#9aa4c7', unreached: '#26315e' };
function renderGraph() {
  const svg = $('#graph'); const W = 1000, H = 720, P = 60;
  const pos = n => [P + n.x / 100 * (W - 2 * P), P + n.y / 100 * (H - 2 * P)];
  const st = s ? s.states : {}; const fr = s ? frontier(st, domain) : [];
  let out = '';
  for (const n of domain.nodes) for (const r of n.requires) {
    const a = pos(domain.nodes.find(x => x.id === r)), b = pos(n);
    const lit = ['known', 'assumed', 'learned'].includes(st[r]);
    out += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${lit ? '#4b5a9a' : '#26315e'}" stroke-width="${lit ? 4 : 2}"/>`;
  }
  // path line
  const path = s ? s.path : [];
  if (path.length > 1) out += `<polyline fill="none" stroke="#ffc845" stroke-width="3" stroke-dasharray="2 8" stroke-linecap="round" points="${path.map(id => pos(domain.nodes.find(n => n.id === id)).join(',')).join(' ')}"/>`;
  for (const n of domain.nodes) {
    const [x, y] = pos(n); const v = st[n.id] || 'unreached';
    const isCur = current === n.id;
    if (fr.includes(n.id)) out += `<circle cx="${x}" cy="${y}" r="40" fill="none" stroke="#ffc845" stroke-width="3" stroke-dasharray="7 6"/>`;
    if (isCur) out += `<circle cx="${x}" cy="${y}" r="46" fill="none" stroke="#ffc845" stroke-width="2" opacity=".6"><animate attributeName="r" values="34;48;34" dur="1.6s" repeatCount="indefinite"/></circle>`;
    out += `<circle class="nd" cx="${x}" cy="${y}" r="28" fill="${COLORS[v] || COLORS.unreached}" stroke="#0b1020" stroke-width="3"/>`;
    const k = path.indexOf(n.id);
    if (k >= 0) out += `<text x="${x}" y="${y + 7}" text-anchor="middle" font-size="22" font-weight="800" fill="#0b1020">${k + 1}</text>`;
    else if (v === 'assumed') out += `<text x="${x}" y="${y + 7}" text-anchor="middle" font-size="20" font-weight="800" fill="#0b1020">✓</text>`;
    out += `<text x="${x}" y="${y + 54}" text-anchor="middle" font-size="22" font-weight="600" fill="${v === 'unreached' ? '#9aa4c7' : '#eef1ff'}">${esc(n.label)}</text>`;
  }
  svg.innerHTML = out;
}
const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function renderMatches(box, list, kind) {
  box.innerHTML = '';
  if (!list.length) { const p = document.createElement('p'); p.className = 'muted tiny'; p.textContent = kind === 'guide' ? 'No guide covers your frontier yet.' : 'No close matches yet.'; box.append(p); return; }
  for (const m of list) {
    const d = document.createElement('div'); d.className = 'match ' + kind;
    d.innerHTML = '<span class="av"></span><div><b><span class="nm"></span><span class="tag"></span></b><small class="bio"></small><small class="why"></small></div><span class="pct"></span>';
    d.querySelector('.av').textContent = m.name.replace('Dr. ', '').split(/[ ,]+/).filter(w => /^\p{L}/u.test(w)).slice(0, 2).map(w => w[0]).join('');
    d.querySelector('.nm').textContent = m.name; d.querySelector('.tag').textContent = m.sample ? 'sample' : 'on this device';
    d.querySelector('.bio').textContent = m.bio || (m.role === 'guide' ? 'Guide' : 'Learner');
    d.querySelector('.why').textContent = m.reasons.join(' · ');
    d.querySelector('.pct').textContent = m.pct == null ? '' : m.pct + '%';
    if (m.diff) { d.classList.add('diffm'); d.querySelector('.tag').textContent = 'thinks differently' + (m.sample ? ' · sample' : ''); }
    if (kind === 'guide' && s && !current) addIntro(d, m);
    box.append(d);
  }
}

// Request intro: the learner sees exactly what will be shared, can add a note, and consents first.
function addIntro(card, m) {
  const lab = id => domain.nodes.find(n => n.id === id).label;
  const done = (s.intros || []).includes(m.name);
  const btn = document.createElement('button'); btn.className = 'btn small ghost intro-btn'; btn.textContent = done ? 'Intro requested ✓' : 'Request intro'; btn.disabled = done;
  card.querySelector('div').append(btn);
  btn.onclick = () => {
    if (card.querySelector('.handover')) return;
    const known = domain.nodes.filter(n => ['known', 'assumed', 'learned'].includes(s.states[n.id])).map(n => n.label);
    const fr = frontier(s.states, domain).map(lab);
    const top = topStyle(s.styles);
    const lines = [`Topic: ${domain.title}`, `Knows: ${known.join(', ') || 'just starting'}`, `Working on: ${fr.join(', ') || 'nothing yet'}`, `Still believes: ${s.mis.join('; ') || 'nothing flagged'}`, `Changed their mind about: ${s.revised.join('; ') || 'nothing yet'}`, `Thinks best through: ${top ? domain.styles[top].toLowerCase() : 'not clear yet'}`];
    const h = document.createElement('div'); h.className = 'handover';
    h.innerHTML = '<div class="label">What will be shared</div><ul></ul><textarea maxlength="300" rows="2" placeholder="Add a note: what would you like help with?"></textarea><label class="consent"><input type="checkbox"> I agree to share this summary with this guide</label><div class="row"><button class="btn small send" disabled>Send request</button><button class="btn small ghost cancel">Cancel</button></div>';
    lines.forEach(l => { const li = document.createElement('li'); li.textContent = l; h.querySelector('ul').append(li); });
    const cb = h.querySelector('input'), send = h.querySelector('.send');
    cb.onchange = () => { send.disabled = !cb.checked; };
    h.querySelector('.cancel').onclick = () => h.remove();
    send.onclick = () => {
      s.intros = [...(s.intros || []), m.name]; h.remove(); btn.textContent = 'Intro requested ✓'; btn.disabled = true;
      const t = $('#toast'); t.textContent = `Request sent to ${m.name} with your summary (demo)`; t.hidden = false; setTimeout(() => t.hidden = true, 2800);
    };
    card.querySelector('div').append(h);
  };
}

// (v6) The profile as a tree of conjectures: what you guessed, what you held, what reality did to it.
const STEP_TXT = { survived: 'survived', probe: 'survived the first test', refuted: 'refuted', open: 'still open', learned: 'new conjecture survives', failed: 'broken by a counterexample' };
const STATE_TXT = { known: 'survived', assumed: 'from your background', learned: 'learned here', partial: 'partly', mis: 'still held', unknown: 'open problem' };
function renderTree() {
  const box = $('#tree'); box.innerHTML = '';
  for (const g of conjectureTree(s, domain)) {
    const d = document.createElement('div'); d.className = 'tnode ' + (g.state || '');
    const h = document.createElement('div'); h.className = 'thead';
    const b = document.createElement('b'); b.textContent = g.label; const st = document.createElement('span'); st.className = 'tstate'; st.textContent = STATE_TXT[g.state] || '';
    h.append(b, st); d.append(h);
    for (const e of g.steps) {
      const r = document.createElement('div'); r.className = 'tstep v-' + e.verdict;
      const kind = e.kind === 'probe' ? 'Counterexample' : e.kind === 'retry' ? 'New problem' : e.kind === 'check' ? 'Background check' : 'Problem';
      const lines = [];
      if (e.guess) lines.push(['g', `Your guess: "${e.guess}"`]);
      if (e.state !== 'unknown') lines.push(['c', `${e.state === 'mis' ? 'Held' : 'Conjecture'}: ${e.mis ? '"' + e.mis + '"' : short(e.choice)}`]);
      let v = STEP_TXT[e.verdict] || '';
      if (e.verdict === 'refuted' && e.evidence) v += ` by ${e.evidence}`;
      if (e.verdict === 'failed' && e.evidence) v += `: ${e.evidence}`;
      if (e.verdict === 'learned' && e.revised) v += `: you dropped "${e.revised}"`;
      lines.push(['v', v]);
      const k = document.createElement('small'); k.className = 'tkind'; k.textContent = kind; r.append(k);
      for (const [c, t] of lines) { const x = document.createElement('div'); x.className = 't' + c; x.textContent = t; r.append(x); }
      d.append(r);
    }
    box.append(d);
  }
}

// how others answered the same question: exact option, among learners who reached it
const OPT_COLORS = { known: ['#3ddc97', '#1fa774'], mis: ['#ff5d73'], unknown: ['#9aa4c7'] };
const short = t => t.length > 64 ? t.slice(0, 62) + '…' : t;
function renderDiff() {
  const box = $('#diff');
  if (!s || !s.path.length) return;
  const items = s.path.slice(-3).reverse().map(id => {
    const n = domain.nodes.find(x => x.id === id); const opts = domain.items[id].options;
    const reached = pool().filter(p => p.role !== 'guide' && p.states[id] && p.states[id] !== 'unreached');
    const counts = opts.map(() => 0);
    reached.forEach(p => { const c = choiceOf(p, id, domain); if (c !== null) counts[c]++; });
    const tot = Math.max(1, counts.reduce((a, b) => a + b, 0)); const pct = i => Math.round(counts[i] / tot * 100);
    const mine = s.choices[id]; const top = counts.indexOf(Math.max(...counts));
    let line;
    if (mine === undefined) line = '';
    else if (mine === top) line = `You chose the most common answer (${pct(mine)}% of learners): "${short(opts[mine].text)}".`;
    else line = `${pct(top)}% chose "${short(opts[top].text)}". You chose "${short(opts[mine].text)}" (${pct(mine)}%).`;
    if (mine !== undefined && pct(mine) < 35) line += ' Here you think differently from most.';
    return { n, opts, counts, tot, mine, line };
  });
  box.innerHTML = '';
  for (const it of items) {
    const d = document.createElement('div'); d.className = 'diff';
    d.innerHTML = '<b></b><div class="dbar"></div><small></small>';
    d.querySelector('b').textContent = it.n.label;
    const bar = d.querySelector('.dbar'); let k = { known: 0, mis: 0, unknown: 0 };
    it.opts.forEach((o, i) => { const seg = document.createElement('i'); const pal = OPT_COLORS[o.state]; seg.style.background = pal[k[o.state]++ % pal.length]; seg.style.width = (it.counts[i] / it.tot * 100) + '%'; seg.title = `${o.text}: ${it.counts[i]}`; if (i === it.mine) seg.className = 'me'; bar.append(seg); });
    d.querySelector('small').textContent = it.line + ` (based on ${it.tot} learners)`;
    box.append(d);
  }
}

function renderLive() {
  renderGraph();
  if (s && s.log.length) { $('#treeCard').hidden = false; renderTree(); }
  if (s && (s.path.length || s.bg !== null)) { const mm = match(s, pool(), domain); const top = mm.peers.map(p => p.name); renderMatches($('#peers'), [...mm.peers, ...mm.different.filter(p => !top.includes(p.name)).map(p => ({ ...p, diff: true }))], 'peer'); }
  renderDiff();
}

$('#startBtn').onclick = start;
$('#againBtn').onclick = start;
$('#saveBtn').onclick = () => {
  const name = $('#nameIn').value.trim().slice(0, 24) || 'Someone at ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const p = { name, role: 'learner', states: s.states, mis: s.mis, revised: s.revised, styles: s.styles, path: s.path, bio: 'Took the profile on this device' };
  const lp = localPool(); lp.push(p); store.set(POOL_KEY, JSON.stringify(lp));
  const t = $('#toast'); t.textContent = 'Added. The next person on this device will be matched with you.'; t.hidden = false; setTimeout(() => t.hidden = true, 2600);
  $('#saveBtn').disabled = true;
};
renderGraph();
