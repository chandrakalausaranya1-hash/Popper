import { PROBLEMS, offlineCritique } from './demo.js';

const I18N = {
  en: {},
  fr: {
    pitch:'Pitch', pickTitle:'Choisis un problème. Devine. Fais-toi critiquer. Progresse.',
    pickLead:"Popper ne te donne jamais la réponse. Tu proposes une hypothèse, il traque le point faible, et ce point faible devient ton prochain problème.",
    lp1:'Problème', lp2:'Conjecture', lp3:'Critique', lp4:'Nouveau problème',
    ownPh:'…ou propose ton propre problème (ex : Pourquoi rêve-t-on ?)', start:'Commencer',
    problemLbl:'Problème', conjLbl:'Ta conjecture', conjHint:"Engage-toi sur une hypothèse avant toute aide. Audacieuse et fausse vaut mieux que vague et prudente.",
    conjPh:'Je pense que c\'est parce que…', submit:'Soumettre à la critique', noAnswer:'Ici, pas de réponses. Seulement de meilleurs problèmes.',
    thinking:'Recherche du point faible…', critLbl:'Critique', htv:'Difficile à varier', bold:'Audace',
    testLbl:"Qu'est-ce qui prouverait que tu as tort ?", newLbl:'Ton nouveau problème', takeNew:'Attaquer le nouveau problème',
    revise:'Réviser ma conjecture', treeLbl:'Ton arbre de connaissances', restart:'Autre problème',
    sConj:'conjectures', sRef:'réfutées', sSurv:'survivantes', quote:'« Nous apprenons de nos erreurs. » Karl Popper',
    refuted:'réfutée', weakened:'fragilisée', survives:'survit', kProblem:'Problème', kConj:'Conjecture',
    offline:'mode démo hors ligne', tryGuess:'Essaie une hypothèse :', live:'critique : Claude',
  },
};
const EN = { tryGuess:'Try a guess:', refuted:'refuted', weakened:'weakened', survives:'survives', kProblem:'Problem', kConj:'Conjecture', offline:'offline demo mode', live:'critic: Claude' };

let lang = 'en'; try { lang = localStorage.getItem('sl-lang') || 'en'; } catch {}
const t = k => (I18N[lang][k] ?? EN[k] ?? k);
const $ = s => document.querySelector(s);

// state: a list of steps; each step = { problem, problemKey, conjectures:[{text, result}] }
let state = { steps: [], live: null };

function applyLang() {
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-i18n]').forEach(el => {
    if (!el.dataset.en) el.dataset.en = el.textContent;
    el.textContent = lang === 'en' ? el.dataset.en : (I18N.fr[el.dataset.i18n] || el.dataset.en);
  });
  document.querySelectorAll('[data-i18n-ph]').forEach(el => {
    if (!el.dataset.enPh) el.dataset.enPh = el.placeholder;
    el.placeholder = lang === 'en' ? el.dataset.enPh : (I18N.fr[el.dataset.i18nPh] || el.dataset.enPh);
  });
  document.querySelectorAll('.lang button').forEach(b => b.classList.toggle('on', b.dataset.lang === lang));
  renderProblems(); renderTree(); renderMode(); renderChips();
  if (state.steps.length) {
    const s = cur(); $('#problemText').textContent = probText(s);
    const last = s.conjectures[s.conjectures.length - 1];
    if (last?.result && state.live === false && !$('#crit').hidden) {
      last.result = offlineCritique(s.problemKey, last.text, lang, probText(s)); s.lastNew = last.result.new_problem; showCrit(last.result, false);
    }
  }
}

function probText(step) { return step.problemKey ? PROBLEMS.find(p => p.key === step.problemKey)[lang].q : step.problem; }

function renderProblems() {
  $('#problems').innerHTML = '';
  for (const p of PROBLEMS.filter(p => !p.hidden)) {
    const b = document.createElement('button');
    b.className = 'pcard';
    b.innerHTML = `<div class="em">${p.emoji}</div><h3></h3><p></p>`;
    b.querySelector('h3').textContent = p[lang].q;
    b.querySelector('p').textContent = p[lang].sub;
    b.onclick = () => startProblem({ problemKey: p.key });
    $('#problems').append(b);
  }
}

function renderChips() {
  const box = $('#chips'); box.innerHTML = '';
  const s = cur(); if (!s || !s.problemKey) return;
  const g = PROBLEMS.find(p => p.key === s.problemKey)?.guesses?.[lang]; if (!g) return;
  const l = document.createElement('span'); l.className = 'lbl'; l.textContent = t('tryGuess'); box.append(l);
  for (const txt of g) { const b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.textContent = txt; b.onclick = () => { $('#conj').value = txt; $('#conj').focus(); }; box.append(b); }
}

function renderMode() {
  if (state.live === null) { $('#mode').textContent = ''; return; }
  $('#mode').textContent = state.live ? t('live') : t('offline');
}

const cur = () => state.steps[state.steps.length - 1];

function startProblem(step) {
  state.steps.push({ problem: step.problem || '', problemKey: step.problemKey || null, conjectures: [] });
  $('#pick').hidden = true; $('#work').hidden = false;
  $('#problemText').textContent = probText(cur());
  $('#crit').hidden = true; $('#conjForm').hidden = false;
  $('#conj').value = ''; renderChips(); $('#conj').focus();
  renderTree(); window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderTree() {
  const tree = $('#tree'); tree.innerHTML = '';
  let n = 0, ref = 0, surv = 0;
  state.steps.forEach((s, i) => {
    const pn = document.createElement('div');
    pn.className = 'node problem' + (i === state.steps.length - 1 ? ' current' : '');
    pn.innerHTML = '<span class="k"></span><span class="t"></span>';
    pn.querySelector('.k').textContent = `${t('kProblem')} ${i + 1}`;
    pn.querySelector('.t').textContent = probText(s);
    tree.append(pn);
    for (const c of s.conjectures) {
      n++; if (c.result?.status === 'refuted') ref++; if (c.result?.status === 'survives') surv++;
      const cn = document.createElement('div');
      cn.className = 'node conj ' + (c.result?.status || 'pending');
      cn.innerHTML = '<span class="k"></span><span class="t"></span>';
      cn.querySelector('.k').textContent = t('kConj') + (c.result ? ' · ' + t(c.result.status) : '');
      cn.querySelector('.t').textContent = c.text;
      tree.append(cn);
    }
  });
  $('#sConj').textContent = n; $('#sRef').textContent = ref; $('#sSurv').textContent = surv;
}

async function askCritic(problem, conjecture, problemKey) {
  const history = state.steps.flatMap(s => s.conjectures.filter(c => c.result).map(c => ({ problem: probText(s), conjecture: c.text, criticism: c.result.criticism }))).slice(-6);
  try {
    const r = await fetch('/api/critique', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ problem, conjecture, lang, history }) });
    const j = await r.json();
    if (r.ok && !j.offline && j.criticism) { state.live = true; return j; }
  } catch (e) { /* fall through to offline */ }
  state.live = false;
  await new Promise(res => setTimeout(res, 900));
  return offlineCritique(problemKey, conjecture, lang, problem);
}

function showCrit(r, scroll = true) {
  $('#status').className = 'pill ' + r.status; $('#status').textContent = t(r.status);
  $('#strength').textContent = r.strength || '';
  $('#criticism').textContent = r.criticism;
  $('#mHtv').style.width = (r.hard_to_vary * 20) + '%';
  $('#mBold').style.width = (r.boldness * 20) + '%';
  $('#test').textContent = r.refutation_test;
  $('#newProblem').textContent = r.new_problem;
  $('#crit').hidden = false;
  if (scroll) $('#crit').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

$('#conjForm').addEventListener('submit', async e => {
  e.preventDefault();
  const text = $('#conj').value.trim(); if (text.length < 3) return;
  const step = cur();
  const c = { text, result: null }; step.conjectures.push(c); renderTree();
  $('#submitBtn').disabled = true; $('#conjForm').hidden = true; $('#crit').hidden = true; $('#thinking').hidden = false;
  const r = await askCritic(probText(step), text, step.problemKey);
  c.result = r; step.lastNew = r.new_problem;
  $('#thinking').hidden = true; $('#submitBtn').disabled = false;
  renderTree(); renderMode(); showCrit(r);
});

$('#takeNew').onclick = () => {
  const s = cur();
  // follow-on problems from the demo script keep a key so the offline critic can continue the chain
  const last = s.conjectures[s.conjectures.length - 1]?.result;
  startProblem({ problem: s.lastNew, problemKey: last?.nextKey || null });
};
$('#revise').onclick = () => { $('#crit').hidden = true; $('#conjForm').hidden = false; $('#conj').focus(); $('#conjForm').scrollIntoView({ behavior: 'smooth' }); };
$('#restart').onclick = () => { $('#work').hidden = true; $('#pick').hidden = false; };
$('#ownForm').addEventListener('submit', e => { e.preventDefault(); const v = $('#ownInput').value.trim(); if (v) { $('#ownInput').value = ''; startProblem({ problem: v }); } });
document.querySelectorAll('.lang button').forEach(b => b.onclick = () => { lang = b.dataset.lang; try { localStorage.setItem('sl-lang', lang); } catch {} applyLang(); });

// deep link: /app?p=seasons
const qp = new URLSearchParams(location.search).get('p');
applyLang();
if (qp && PROBLEMS.find(p => p.key === qp)) startProblem({ problemKey: qp });
