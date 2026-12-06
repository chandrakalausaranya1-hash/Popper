import { offlineTurn } from './offline.js';
import { SYSTEM } from './prompt.js';

// When the page runs inside Claude (artifact preview), it can ask Claude directly through the "sample" capability.
let samplerP = null;
const getSampler = () => samplerP || (samplerP = (window.claude?.use ? window.claude.use('sample').catch(() => null) : Promise.resolve(null)));
let dictP = null;
const getDict = () => dictP || (dictP = (window.claude?.use ? window.claude.use('dictation').catch(() => null) : Promise.resolve(null)));
getSampler(); getDict();

async function askClaudeDirect(conv) {
  const sample = await getSampler(); if (!sample) return null;
  const tree = conv.nodes.length
    ? 'CURRENT TREE (id | type | parent | author | status | text):\n' + conv.nodes.map(n => `${n.id} | ${n.type} | ${n.parent || '-'} | ${n.author} | ${n.status || '-'} | ${n.text}`).join('\n')
    : 'CURRENT TREE: empty (this is a new conversation).';
  const focusNote = conv.focus ? `\nThe person has selected node ${conv.focus} in the tree: their latest message is about that node.` : '';
  const msgs = conv.messages.slice(-24).map(m => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: m.content }));
  const lastU = msgs[msgs.length - 1];
  lastU.content = `INSTRUCTIONS:\n${SYSTEM}\n\n[${tree}${focusNote}]\n\nPERSON'S MESSAGE:\n${lastU.content}`;
  const r = await sample(msgs, { model: conv.model, modelTier: conv.model.includes('haiku') ? 'quick' : conv.model.includes('opus') ? 'complex' : 'default', cache: false });
  const text = r.text || '';
  let j; try { j = JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1)); } catch { j = { reply: text, ops: [] }; }
  const types = ['problem', 'baseline', 'conjecture', 'criticism'];
  const ops = (Array.isArray(j.ops) ? j.ops : []).filter(o => (o?.op === 'add' && types.includes(o.type) && o.text) || (o?.op === 'status' && o.id && ['open', 'refuted', 'standing'].includes(o.status)))
    .map(o => o.op === 'add' ? { op: 'add', ref: String(o.ref || ''), type: o.type, text: String(o.text).slice(0, 200), parent: o.parent || null, author: o.author === 'user' ? 'user' : 'ai' } : { op: 'status', id: String(o.id), status: o.status });
  return { reply: String(j.reply || text).slice(0, 3000), ops };
}

const FR = {
  new: '+ Nouveau', pitch: 'Pitch', emptyTitle: 'Sur quel problème travailles-tu ?',
  emptyLead: "Popper est une caisse de résonance, pas une machine à réponses. Confie-lui ton problème : il cherche ton point de départ, critique tes idées et dessine ta pensée sous forme d'arbre.",
  ex1: "Je veux gagner de l'argent", ex2: 'Je veux comprendre la mécanique quantique',
  about: 'À propos de :', ph: 'Écris ou dis ton problème, ton hypothèse ou ton doute…', send: 'Envoyer',
  tree: 'Arbre de pensée', lgP: 'problème', lgB: 'point de départ', lgC: 'conjecture', lgK: 'critique',
  sP: 'problèmes', sC: 'conjectures', sR: 'élaguées', sS: 'gelées',
  treeEmpty: "Ton arbre pousse ici pendant que tu parles. Clique sur un nœud pour en parler.",
  hidePruned: 'Masquer les élaguées', export: 'Exporter', sA: 'actives', sE: 'experts', freeze: '❄ Geler', prune: '✂ Élaguer',
  falsLbl: "Test de réfutation : « Si c'est vrai, on devrait observer… »", falsPh: '…une prédiction qui pourrait se révéler fausse', test: 'Tester',
  expLbl: 'Experts qui peuvent aller plus loin', expNote: 'Profils de mentors fictifs pour la démo.',
};
const L = {
  en: { problem: 'Problem', baseline: 'Baseline', conjecture: 'Conjecture', criticism: 'Criticism', you: 'You', ai: 'AI', refuted: 'pruned', standing: 'frozen', open: 'active', intro: 'Request intro', sent: 'Requested ✓', copied: 'Tree copied to clipboard', exported: 'Tree exported', private: '🔒 Private', public: '🌍 Public', untitled: 'New conversation', live: 'Critic: ', offline: 'Offline demo critic (no AI connection)', thinking: 'Looking for the weak spot', speakNo: 'Voice input is not supported in this browser.' },
  fr: { problem: 'Problème', baseline: 'Point de départ', conjecture: 'Conjecture', criticism: 'Critique', you: 'Toi', ai: 'IA', refuted: 'élaguée', standing: 'gelée', open: 'active', intro: 'Demander un contact', sent: 'Demandé ✓', copied: 'Arbre copié', exported: 'Arbre exporté', private: '🔒 Privé', public: '🌍 Public', untitled: 'Nouvelle conversation', live: 'Critique : ', offline: 'Critique de démo hors ligne (pas de connexion IA)', thinking: 'Recherche du point faible', speakNo: "La saisie vocale n'est pas prise en charge par ce navigateur." },
};
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { /* storage unavailable */ } } };
let lang = store.get('sl-lang') || 'en';
const t = k => L[lang][k] ?? k;
const $ = s => document.querySelector(s);
const params = new URLSearchParams(location.search);
const forceOffline = params.get('offline') === '1';

// ---- storage: several trees, each private or public (public sharing is stubbed for the MVP)
const KEY = 'sl-trees-v2';
let trees = []; try { trees = JSON.parse(store.get(KEY) || '[]'); } catch { trees = []; }
let cur = null; let busy = false; let live = null;
const save = () => store.set(KEY, JSON.stringify(trees));
function newTree() {
  cur = { id: 't' + Date.now(), title: '', visibility: 'private', model: $('#modelSel').value, messages: [], nodes: [], seq: 0, focus: null, createdAt: Date.now() };
  trees.unshift(cur); save(); renderAll();
}
function openTree(id) { cur = trees.find(x => x.id === id) || cur; renderAll(); }

// ---- tree ops from the AI (live or offline)
function applyOps(ops) {
  const map = {}; const added = [];
  const resolve = id => map[id] || (cur.nodes.find(n => n.id === id) ? id : null);
  for (const o of ops) {
    if (o.op === 'add') {
      const id = 'n' + (++cur.seq);
      let parent = o.parent ? resolve(o.parent) : null;
      if (!parent && o.type !== 'problem') parent = [...cur.nodes].reverse().find(n => n.type === 'problem')?.id || null;
      const node = { id, type: o.type, text: o.text, parent, author: o.author, status: o.type === 'conjecture' ? 'open' : '' , born: Date.now() };
      cur.nodes.push(node); map[o.ref] = id; added.push(node);
    } else if (o.op === 'status') {
      const n = cur.nodes.find(x => x.id === resolve(o.id)); if (n) n.status = o.status;
    }
  }
  return added;
}

async function send(text, focusId) {
  text = text.trim(); if (!text || busy) return;
  if (!cur) newTree();
  if (focusId) cur.focus = focusId;
  busy = true; $('#send').disabled = true;
  cur.messages.push({ role: 'user', content: text });
  if (!cur.title) cur.title = text.slice(0, 60);
  renderChat(); renderTreeSel();
  const typing = document.createElement('div'); typing.className = 'typing'; typing.innerHTML = '<i></i><i></i><i></i><span></span>'; typing.querySelector('span').textContent = t('thinking');
  $('#log').append(typing); typing.scrollIntoView({ behavior: 'smooth' });

  let out = null;
  if (!forceOffline) {
    try {
      const r = await fetch('/api/chat', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ messages: cur.messages.map(m => ({ role: m.role, content: m.content })), nodes: cur.nodes, model: cur.model, focus: cur.focus }) });
      const j = await r.json();
      if (r.ok && !j.offline && j.reply) { out = j; live = true; }
    } catch { /* fall back */ }
  }
  if (!out && !forceOffline) {
    try { const d = await askClaudeDirect(cur); if (d && d.reply) { out = d; live = true; } } catch (e) { console.warn('Claude direct unavailable', e?.code || e); }
  }
  if (!out) { live = false; await new Promise(r => setTimeout(r, 1100)); out = offlineTurn(cur, text); }
  const added = applyOps(out.ops || []);
  cur.messages.push({ role: 'assistant', content: out.reply, adds: added.map(n => n.type) });
  if (!focusId) cur.focus = null; save();
  typing.remove(); busy = false; $('#send').disabled = false;
  renderAll();
}

// ---- rendering
function renderChat() {
  const log = $('#log');
  log.querySelectorAll('.msg').forEach(m => m.remove());
  $('#empty').hidden = !!(cur && cur.messages.length);
  const msgs = cur?.messages || [];
  msgs.forEach((m, i) => {
    const d = document.createElement('div'); d.className = 'msg ' + (m.role === 'user' ? 'user' : 'ai'); d.textContent = m.content;
    if (i < msgs.length - 1) d.style.animation = 'none';
    if (m.adds?.length) { const a = document.createElement('div'); a.className = 'adds'; for (const ty of m.adds) { const s = document.createElement('span'); s.textContent = '+ ' + t(ty); a.append(s); } d.append(a); }
    log.append(d);
  });
  log.scrollTop = log.scrollHeight;
}

const hiddenNode = n => $('#hidePruned').checked && ((n.type === 'conjecture' && n.status === 'refuted') || (n.type === 'criticism' && cur.nodes.find(p => p.id === n.parent)?.status === 'refuted'));
function renderTree() {
  const box = $('#tree'); const nodes = cur?.nodes || [];
  const c = { problem: 0, open: 0, refuted: 0, standing: 0 };
  nodes.forEach(n => { if (n.type === 'problem') c.problem++; if (n.type === 'conjecture') c[n.status || 'open']++; });
  $('#sP').textContent = c.problem; $('#sA').textContent = c.open; $('#sR').textContent = c.refuted; $('#sS').textContent = c.standing;
  $('#sE').textContent = (cur?.experts || []).length;
  if (!nodes.length) { box.innerHTML = ''; const p = document.createElement('p'); p.className = 'muted tiny'; p.textContent = lang === 'fr' ? FR.treeEmpty : 'Your tree grows here as you talk. Click any node to talk about it.'; box.append(p); return; }
  const rawKids = id => nodes.filter(n => (n.parent || null) === id);
  // pruned branches are hidden but the problems they led to stay visible, lifted to the nearest visible parent
  const kids = id => rawKids(id).flatMap(n => hiddenNode(n) ? kids(n.id) : [n]);
  const fresh = Date.now() - 3000;
  const build = list => {
    const ul = document.createElement('ul');
    for (const n of list) {
      const li = document.createElement('li');
      const b = document.createElement('button'); b.className = `node ${n.type} ${n.status || ''}` + (cur.focus === n.id ? ' sel' : ''); if ((n.born || 0) < fresh) b.style.animation = 'none';
      b.innerHTML = '<span class="k"><span class="ty"></span><span class="who"></span></span><span class="t"></span>';
      b.querySelector('.ty').textContent = t(n.type); b.querySelector('.who').textContent = n.author === 'user' ? t('you') : t('ai');
      if (n.type === 'conjecture' && n.status) { const s = document.createElement('span'); s.className = 'st ' + n.status; s.textContent = (n.status === 'standing' ? '❄ ' : n.status === 'refuted' ? '✂ ' : '') + t(n.status); b.querySelector('.k').append(s); }
      b.querySelector('.t').textContent = n.text;
      b.onclick = () => { cur.focus = cur.focus === n.id ? null : n.id; save(); renderTree(); renderFocus(); renderStudio(); $('#input').focus({ preventScroll: true }); };
      li.append(b);
      const k = kids(n.id); if (k.length) li.append(build(k));
      ul.append(li);
    }
    return ul;
  };
  box.innerHTML = ''; box.append(build(kids(null)));
}

// ---- node studio: falsification test + expert match for the selected node
const MENTORS = {
  money: [
    { n: 'Amira Benali', r: 'Freelance brand designer, 8 years', f: 'started with zero savings and sold skills first', c: '#ffc845' },
    { n: 'Lucas Moreau', r: 'Independent financial adviser', f: 'explains risk with everyday examples, no jargon', c: '#7fd6ff' },
    { n: 'Sophie Laurent', r: 'Small-business coach, Lille', f: 'helps people find their first paying client', c: '#3ddc97' },
  ],
  quantum: [
    { n: 'Dr. Karim Haddad', r: 'Quantum optics researcher', f: 'teaches from the double-slit experiment, not equations', c: '#7fd6ff' },
    { n: 'Claire Dubois', r: 'High-school physics teacher', f: 'starts from what students already believe', c: '#ffc845' },
    { n: 'Dr. Elena Rossi', r: 'Philosopher of physics', f: 'specialises in what the wave function means', c: '#3ddc97' },
  ],
  generic: [
    { n: 'Nadia Petit', r: 'Learning coach', f: 'helps turn vague goals into testable problems', c: '#ffc845' },
    { n: 'Thomas Leroy', r: 'Practitioner in the field', f: 'has solved a similar problem in real life', c: '#7fd6ff' },
  ],
};
function topicOf(tr) { const r = (tr.nodes.find(n => !n.parent)?.text || tr.title || '').toLowerCase(); return /money|argent|rich|earn|income/.test(r) ? 'money' : /quantum|quantique|physic/.test(r) ? 'quantum' : 'generic'; }
function renderStudio() {
  const n = cur?.focus && cur.nodes.find(x => x.id === cur.focus);
  $('#studio').hidden = !n; if (!n) return;
  $('#stType').textContent = t(n.type) + (n.status ? ' · ' + t(n.status) : '');
  $('#stText').textContent = n.text;
  const isConj = n.type === 'conjecture';
  $('#stConjActions').hidden = !isConj; $('#falsForm').hidden = !isConj;
  const baseline = cur.nodes.find(x => x.type === 'baseline')?.text;
  const list = MENTORS[topicOf(cur)].slice(0, 2 + (n.type === 'problem' ? 1 : 0));
  cur.experts = [...new Set([...(cur.experts || []), ...list.map(m => m.n)])]; save();
  $('#sE').textContent = cur.experts.length;
  const box = $('#expList'); box.innerHTML = '';
  for (const m of list) {
    const d = document.createElement('div'); d.className = 'exp';
    d.innerHTML = '<span class="av"></span><div><b></b><small class="r"></small><small class="w"></small></div><button class="btn small ghost"></button>';
    d.querySelector('.av').textContent = m.n.replace('Dr. ', '').split(' ').map(w => w[0]).join(''); d.querySelector('.av').style.background = m.c;
    d.querySelector('b').textContent = m.n; d.querySelector('.r').textContent = m.r;
    d.querySelector('.w').textContent = (lang === 'fr' ? 'Pourquoi : ' : 'Why: ') + m.f + (baseline ? (lang === 'fr' ? ` · ton point de départ : ${baseline}` : ` · fits your start: ${baseline}`) : '');
    const btn = d.querySelector('button'); const reqd = (cur.intros || []).includes(m.n + n.id);
    btn.textContent = reqd ? t('sent') : t('intro'); btn.disabled = reqd;
    btn.onclick = () => { cur.intros = [...(cur.intros || []), m.n + n.id]; save(); btn.textContent = t('sent'); btn.disabled = true; toast(lang === 'fr' ? `Contexte de cette branche partagé avec ${m.n} (démo)` : `This branch's context shared with ${m.n} (demo)`); };
    box.append(d);
  }
}
function setStatus(st) { const n = cur.nodes.find(x => x.id === cur.focus); if (!n) return; n.status = st; save(); renderTree(); renderStudio(); }
function toast(msg) { const el = $('#toast'); el.textContent = msg; el.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => { el.hidden = true; }, 2600); }

function exportText() {
  const lines = [`# ${cur.title || t('untitled')}`, ''];
  const walk = (id, d) => cur.nodes.filter(n => (n.parent || null) === id).forEach(n => { lines.push(`${'  '.repeat(d)}- [${t(n.type)}${n.status ? ' · ' + t(n.status) : ''}] ${n.text}`); walk(n.id, d + 1); });
  walk(null, 0); return lines.join('\n');
}

function renderFocus() {
  const n = cur?.focus && cur.nodes.find(x => x.id === cur.focus);
  $('#focusChip').hidden = !n; if (n) $('#focusText').textContent = `${t(n.type)}: ${n.text}`;
}

function renderTreeSel() {
  const sel = $('#treeSel'); sel.innerHTML = '';
  for (const tr of trees) { const o = document.createElement('option'); o.value = tr.id; o.textContent = (tr.visibility === 'public' ? '🌍 ' : '🔒 ') + (tr.title || t('untitled')); sel.append(o); }
  if (cur) sel.value = cur.id;
  $('#visBtn').textContent = t(cur?.visibility || 'private'); $('#visBtn').classList.toggle('public', cur?.visibility === 'public');
  if (cur) $('#modelSel').value = cur.model;
}

function renderMode() {
  $('#mode').textContent = live === null ? '' : live ? t('live') + $('#modelSel').selectedOptions[0].text : t('offline');
}

// One-tap replies for the two scripted demo conversations (shown in offline mode, so the stage demo needs no typing)
function renderSugg() {
  const box = $('#sugg'); box.innerHTML = '';
  if (!cur || live !== false || !cur.script) return;
  const s = cur.script; let opts = [];
  if (s.topic === 'money') opts = s.step === 1 ? ["I'm starting from zero, no savings", 'I have about €5,000 saved'] : s.step === 2 ? (s.branch === 'zero' ? ['I could sell my design skills as a freelancer', "I'll start a YouTube channel"] : ['Put it all in crypto', 'Buy a small flat and rent it out']) : [];
  if (s.topic === 'quantum') opts = s.step === 1 ? ["I'm in high school", 'I studied engineering maths at university'] : s.step === 2 ? (s.branch === 'hs' ? ['Each particle splits in two and goes through both slits', 'The particle travels like a wave'] : ["It's only our knowledge of the system", "It's a real physical thing"]) : [];
  for (const o of opts) { const b = document.createElement('button'); b.type = 'button'; b.textContent = o; b.onclick = () => send(o); box.append(b); }
}

function applyLang() {
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-i18n]').forEach(el => { if (!el.dataset.en) el.dataset.en = el.textContent; el.textContent = lang === 'fr' ? (FR[el.dataset.i18n] || el.dataset.en) : el.dataset.en; });
  document.querySelectorAll('[data-i18n-ph]').forEach(el => { if (!el.dataset.enPh) el.dataset.enPh = el.placeholder; el.placeholder = lang === 'fr' ? (FR[el.dataset.i18nPh] || el.dataset.enPh) : el.dataset.enPh; });
  document.querySelectorAll('.ex').forEach(b => b.dataset.ex = b.querySelector('b').textContent);
  document.querySelectorAll('.lang button').forEach(b => b.classList.toggle('on', b.dataset.lang === lang));
}
function renderAll() { applyLang(); renderChat(); renderTree(); renderFocus(); renderTreeSel(); renderMode(); renderSugg(); renderStudio(); }

// ---- events
$('#form').addEventListener('submit', e => { e.preventDefault(); const v = $('#input').value; $('#input').value = ''; autosize(); send(v).catch(console.warn); });
$('#input').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('#form').requestSubmit(); } });
const autosize = () => { const i = $('#input'); i.style.height = 'auto'; i.style.height = Math.min(i.scrollHeight, 140) + 'px'; };
$('#input').addEventListener('input', autosize);
document.querySelectorAll('.ex').forEach(b => b.onclick = () => { newTree(); send(b.dataset.ex).catch(console.warn); });
$('#newBtn').onclick = () => newTree();
$('#treeSel').onchange = e => openTree(e.target.value);
$('#modelSel').onchange = e => { if (cur) { cur.model = e.target.value; save(); } renderMode(); };
$('#visBtn').onclick = () => { if (!cur) newTree(); cur.visibility = cur.visibility === 'public' ? 'private' : 'public'; save(); renderTreeSel(); };
$('#focusX').onclick = () => { cur.focus = null; save(); renderTree(); renderFocus(); renderStudio(); };
$('#stClose').onclick = () => { cur.focus = null; save(); renderTree(); renderFocus(); renderStudio(); };
$('#stFreeze').onclick = () => setStatus('standing');
$('#stPrune').onclick = () => setStatus('refuted');
$('#hidePruned').onchange = () => renderTree();
$('#falsForm').addEventListener('submit', e => {
  e.preventDefault(); const v = $('#falsIn').value.trim(); const n = cur.nodes.find(x => x.id === cur.focus); if (!v || !n) return;
  $('#falsIn').value = ''; send(`Falsification test for "${n.text}": if it is true, we should observe: ${v}`, n.id).catch(console.warn);
});
$('#exportBtn').onclick = () => {
  if (!cur || !cur.nodes.length) return;
  const txt = exportText(); let ok = false;
  if (navigator.clipboard?.writeText) { Promise.resolve().then(() => navigator.clipboard.writeText(txt)).then(() => toast(t('copied'))).catch(() => {}); ok = true; }
  try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt + '\n\n' + JSON.stringify(cur.nodes, null, 2)], { type: 'text/markdown' })); a.download = (cur.title || 'popper-tree').replace(/[^\w]+/g, '-').slice(0, 40) + '.md'; a.click(); if (!ok) toast(t('exported')); } catch { /* downloads blocked */ }
};
document.querySelectorAll('.lang button').forEach(b => b.onclick = () => { lang = b.dataset.lang; store.set('sl-lang', lang); renderAll(); });

// voice input (Web Speech API, Chrome/Edge/Safari)
const SR = window.SpeechRecognition || window.webkitSpeechRecognition; let rec = null;
let dict = null; let dictOn = false; let dBase = '', dFinals = '';
getDict().catch(() => null).then(d => {
  dict = d; if (!d) return;
  d.onPartial(({ text }) => { $('#input').value = [dBase, dFinals, text].filter(Boolean).join(' '); autosize(); });
  d.onFinal(({ text }) => { dFinals = [dFinals, text].filter(Boolean).join(' '); $('#input').value = [dBase, dFinals].filter(Boolean).join(' '); autosize(); });
  d.onState(({ state }) => { dictOn = state === 'listening'; $('#mic').classList.toggle('on', dictOn); });
}).catch(console.warn);
$('#mic').onclick = () => {
  if (dict) {
    if (dictOn) { dict.stop().catch(() => {}); return; }
    dBase = $('#input').value; dFinals = '';
    dict.start().catch(() => {});
    return;
  }
  if (!SR) { $('#mode').textContent = t('speakNo'); return; }
  if (rec) { rec.stop(); return; }
  rec = new SR(); rec.lang = lang === 'fr' ? 'fr-FR' : 'en-US'; rec.interimResults = true;
  const base = $('#input').value;
  rec.onresult = e => { $('#input').value = (base ? base + ' ' : '') + [...e.results].map(r => r[0].transcript).join(''); autosize(); };
  rec.onend = () => { rec = null; $('#mic').classList.remove('on'); };
  rec.start(); $('#mic').classList.add('on');
};

// start: deep links /app?ex=money | /app?ex=quantum
const ex = params.get('ex') || location.hash.replace('#', '').replace('ex-', '') || null;
if (trees.length && !ex) cur = trees[0];
renderAll();
if (ex === 'money' || ex === 'quantum') { try { history.replaceState(null, '', location.pathname); } catch { /* sandboxed */ } newTree(); send(ex === 'money' ? 'I want to make money' : 'I want to understand quantum mechanics').catch(console.warn); }
addEventListener('hashchange', () => {
  const h = location.hash.replace('#', '');
  if (h === 'money' || h === 'quantum') { try { history.replaceState(null, '', location.pathname); } catch { /* sandboxed */ } newTree(); send(h === 'money' ? 'I want to make money' : 'I want to understand quantum mechanics').catch(console.warn); }
});
