import { offlineTurn } from './offline.js';

const FR = {
  new: '+ Nouveau', pitch: 'Pitch', emptyTitle: 'Sur quel problème travailles-tu ?',
  emptyLead: "Popper est une caisse de résonance, pas une machine à réponses. Confie-lui ton problème : il cherche ton point de départ, critique tes idées et dessine ta pensée sous forme d'arbre.",
  ex1: "Je veux gagner de l'argent", ex2: 'Je veux comprendre la mécanique quantique',
  about: 'À propos de :', ph: 'Écris ou dis ton problème, ton hypothèse ou ton doute…', send: 'Envoyer',
  tree: 'Arbre de pensée', lgP: 'problème', lgB: 'point de départ', lgC: 'conjecture', lgK: 'critique',
  sP: 'problèmes', sC: 'conjectures', sR: 'réfutées', sS: 'debout',
  treeEmpty: "Ton arbre pousse ici pendant que tu parles. Clique sur un nœud pour en parler.",
};
const L = {
  en: { problem: 'Problem', baseline: 'Baseline', conjecture: 'Conjecture', criticism: 'Criticism', you: 'You', ai: 'AI', refuted: 'refuted', standing: 'standing', open: 'open', private: '🔒 Private', public: '🌍 Public', untitled: 'New conversation', live: 'Critic: ', offline: 'Offline demo critic (no AI connection)', thinking: 'Looking for the weak spot', speakNo: 'Voice input is not supported in this browser.' },
  fr: { problem: 'Problème', baseline: 'Point de départ', conjecture: 'Conjecture', criticism: 'Critique', you: 'Toi', ai: 'IA', refuted: 'réfutée', standing: 'debout', open: 'ouverte', private: '🔒 Privé', public: '🌍 Public', untitled: 'Nouvelle conversation', live: 'Critique : ', offline: 'Critique de démo hors ligne (pas de connexion IA)', thinking: 'Recherche du point faible', speakNo: "La saisie vocale n'est pas prise en charge par ce navigateur." },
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

async function send(text) {
  text = text.trim(); if (!text || busy) return;
  if (!cur) newTree();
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
  if (!out) { live = false; await new Promise(r => setTimeout(r, 1100)); out = offlineTurn(cur, text); }
  const added = applyOps(out.ops || []);
  cur.messages.push({ role: 'assistant', content: out.reply, adds: added.map(n => n.type) });
  cur.focus = null; save();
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

function renderTree() {
  const box = $('#tree'); const nodes = cur?.nodes || [];
  const c = { problem: 0, conjecture: 0, refuted: 0, standing: 0 };
  nodes.forEach(n => { if (n.type === 'problem') c.problem++; if (n.type === 'conjecture') { c.conjecture++; if (n.status === 'refuted') c.refuted++; if (n.status === 'standing') c.standing++; } });
  $('#sP').textContent = c.problem; $('#sC').textContent = c.conjecture; $('#sR').textContent = c.refuted; $('#sS').textContent = c.standing;
  if (!nodes.length) { box.innerHTML = ''; const p = document.createElement('p'); p.className = 'muted tiny'; p.textContent = lang === 'fr' ? FR.treeEmpty : 'Your tree grows here as you talk. Click any node to talk about it.'; box.append(p); return; }
  const kids = id => nodes.filter(n => (n.parent || null) === id);
  const fresh = Date.now() - 3000;
  const build = list => {
    const ul = document.createElement('ul');
    for (const n of list) {
      const li = document.createElement('li');
      const b = document.createElement('button'); b.className = `node ${n.type} ${n.status || ''}` + (cur.focus === n.id ? ' sel' : ''); if ((n.born || 0) < fresh) b.style.animation = 'none';
      b.innerHTML = '<span class="k"><span class="ty"></span><span class="who"></span></span><span class="t"></span>';
      b.querySelector('.ty').textContent = t(n.type); b.querySelector('.who').textContent = n.author === 'user' ? t('you') : t('ai');
      if (n.type === 'conjecture' && n.status) { const s = document.createElement('span'); s.className = 'st ' + n.status; s.textContent = t(n.status); b.querySelector('.k').append(s); }
      b.querySelector('.t').textContent = n.text;
      b.onclick = () => { cur.focus = cur.focus === n.id ? null : n.id; save(); renderTree(); renderFocus(); $('#input').focus(); };
      li.append(b);
      const k = kids(n.id); if (k.length) li.append(build(k));
      ul.append(li);
    }
    return ul;
  };
  box.innerHTML = ''; box.append(build(kids(null)));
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
function renderAll() { applyLang(); renderChat(); renderTree(); renderFocus(); renderTreeSel(); renderMode(); renderSugg(); }

// ---- events
$('#form').addEventListener('submit', e => { e.preventDefault(); const v = $('#input').value; $('#input').value = ''; autosize(); send(v); });
$('#input').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('#form').requestSubmit(); } });
const autosize = () => { const i = $('#input'); i.style.height = 'auto'; i.style.height = Math.min(i.scrollHeight, 140) + 'px'; };
$('#input').addEventListener('input', autosize);
document.querySelectorAll('.ex').forEach(b => b.onclick = () => { newTree(); send(b.dataset.ex); });
$('#newBtn').onclick = () => newTree();
$('#treeSel').onchange = e => openTree(e.target.value);
$('#modelSel').onchange = e => { if (cur) { cur.model = e.target.value; save(); } renderMode(); };
$('#visBtn').onclick = () => { if (!cur) newTree(); cur.visibility = cur.visibility === 'public' ? 'private' : 'public'; save(); renderTreeSel(); };
$('#focusX').onclick = () => { cur.focus = null; save(); renderTree(); renderFocus(); };
document.querySelectorAll('.lang button').forEach(b => b.onclick = () => { lang = b.dataset.lang; store.set('sl-lang', lang); renderAll(); });

// voice input (Web Speech API, Chrome/Edge/Safari)
const SR = window.SpeechRecognition || window.webkitSpeechRecognition; let rec = null;
$('#mic').onclick = () => {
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
if (ex === 'money' || ex === 'quantum') { try { history.replaceState(null, '', location.pathname); } catch { /* sandboxed */ } newTree(); send(ex === 'money' ? 'I want to make money' : 'I want to understand quantum mechanics'); }
addEventListener('hashchange', () => {
  const h = location.hash.replace('#', '');
  if (h === 'money' || h === 'quantum') { try { history.replaceState(null, '', location.pathname); } catch { /* sandboxed */ } newTree(); send(h === 'money' ? 'I want to make money' : 'I want to understand quantum mechanics'); }
});
