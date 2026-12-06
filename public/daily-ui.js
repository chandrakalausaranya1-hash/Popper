// Daily understanding challenge (screen) and the league panel.
import { dailyQuestions, scoreAnswers, dailyEmoji, dayNumber, CONF, CONF_KEYS, MAX_SCORE } from './daily.js';
import { connectLeague } from './online.js';
import { meet, gradeFrom } from './srs.js';

const $ = q => document.querySelector(q);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const KEY = 'popper-daily';
const loadAll = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; } };
const saveDay = (day, v) => { const o = loadAll(); o[day] = v; for (const k of Object.keys(o)) if (+k < day - 40) delete o[k]; try { localStorage.setItem(KEY, JSON.stringify(o)); } catch { /* */ } };
const TYPE = { predict: 'Predict', refutes: 'What does it refute?', survivor: 'What still stands?' };
const medal = i => ['🥇', '🥈', '🥉'][i] || `${i + 1}.`;

// One multiple-choice question with a confidence dial. Used by the daily challenge and by memory reviews.
export function quizCard({ tag, type, index, total, q, showPoints, quitLabel, onQuit, onLock, nextLabel, onNext }) {
  let pick = null, conf = 'fair', locked = false;
  const box = $('#daily'); box.innerHTML = '';
  const head = el('div', 'dhead'); head.append(el('span', 'etag', tag), el('span', 'dtype', type));
  const prog = el('div', 'dprog'); for (let k = 0; k < total; k++) prog.append(el('i', k < index ? 'done' : k === index ? 'cur' : ''));
  const card = el('div', 'face front dcard');
  card.append(head, prog, el('small', 'ddeck', q.deckTitle || ''), el('h2', '', q.title), el('p', 'setup', q.prompt), el('p', 'eq', q.ask));
  const opts = el('div', 'dopts');
  const btns = q.options.map(o => { const b = el('button', 'choice dopt', o.text); b.onclick = () => { if (locked) return; pick = o.id; btns.forEach(x => x.classList.toggle('on', x === b)); go.disabled = false; }; opts.append(b); return b; });
  card.append(opts);
  const cl = el('div', 'lbl', 'How sure are you?'); cl.style.marginTop = '12px';
  const dial = el('div', 'dial');
  const dbtns = CONF_KEYS.map(k => { const b = el('button'); b.append(CONF[k].label); if (showPoints) b.append(el('small', '', `+${CONF[k].right} / ${CONF[k].wrong || '±0'}`)); b.className = k === conf ? 'on' : ''; b.onclick = () => { if (locked) return; conf = k; dbtns.forEach(x => x.classList.toggle('on', x === b)); }; dial.append(b); return b; });
  card.append(cl, dial, el('p', 'note', showPoints ? 'Knowing what you know counts: be certain only when you are.' : 'Be honest: how sure you are decides when this card comes back.'));
  const acts = el('div', 'actions');
  const go = el('button', 'btn fire', 'Lock it in'); go.disabled = true; go.id = 'dLock';
  const quit = el('button', 'linkbtn', quitLabel); quit.onclick = onQuit;
  acts.append(go, quit); card.append(acts);
  const out = el('div'); card.append(out);
  box.append(card);
  go.onclick = () => {
    locked = true; go.remove(); quit.remove();
    const r = onLock(pick, conf);
    btns.forEach((b, k) => { const id = q.options[k].id; b.disabled = true; if (id === q.answer) b.classList.add('right'); else if (id === pick) b.classList.add('wrong'); });
    dbtns.forEach(b => b.disabled = true); dial.classList.add('locked');
    out.append(el('div', 'delta ' + r.cls, r.line));
    if (r.note) out.append(el('p', 'note', r.note));
    const rb = el('div', 'box reality'); rb.style.marginTop = '8px';
    rb.append(el('div', 'lbl', 'What reality shows'), el('p', '', q.explain), el('div', 'src', `Source: ${q.source}`));
    out.append(rb);
    const a2 = el('div', 'actions'); const nx = el('button', 'btn', nextLabel); nx.id = 'dNext'; nx.onclick = onNext;
    a2.append(nx); out.append(a2);
    setTimeout(() => out.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 60);
  };
}

export function initDaily({ toast, enter, leave, showTab, copy }) {
  const day = dayNumber();
  const qs = dailyQuestions(day);
  let league = null, i = 0, answers = [];
  const leagueReady = connectLeague().then(l => { league = l; renderLeague().catch(console.warn); renderCard(); return l; }).catch(e => { console.warn(e); return null; });

  // ---- Intro card
  function renderCard() {
    const done = loadAll()[day];
    $('#chalNo').textContent = `🏆 Daily understanding challenge #${day}`;
    $('#chalStatus').textContent = done
      ? `Done today: ${done.score} / ${MAX_SCORE} · ${done.emoji}${done.posted ? ' · posted to the league' : ''}`
      : `Same 5 questions for everyone today, from every deck. Play it solo${league && league.kind !== 'none' ? ', then compare in the league' : ''}.`;
    $('#chalBtn').textContent = done ? 'See my result' : 'Take the challenge';
  }
  renderCard();
  $('#chalBtn').onclick = start;

  function start() {
    enter(); $('#daily').hidden = false; window.scrollTo(0, 0);
    const done = loadAll()[day];
    if (done) return result(done);
    i = 0; answers = []; ask();
  }

  // ---- One question (daily). The card itself is shared with memory reviews (quizCard below).
  function ask() {
    const q = qs[i];
    quizCard({
      tag: `Daily #${day} · Question ${i + 1} of ${qs.length}`, type: TYPE[q.type] + (q.boss ? ' · boss' : ''), index: i, total: qs.length, q,
      showPoints: true, quitLabel: 'Leave the challenge', onQuit: () => { $('#daily').hidden = true; leave(); },
      onLock: (choice, conf) => {
        answers[i] = { choice, conf };
        const ok = choice === q.answer, pts = ok ? CONF[conf].right : CONF[conf].wrong;
        // The fact goes into the memory deck too (spaced repetition), graded by answer + confidence.
        if (q.type !== 'survivor') meet({ deckId: q.deckId, setId: q.setId, expId: q.expId, kind: q.type }, gradeFrom(ok, conf));
        return { ok, line: `${ok ? '✓ Right' : '✗ Not this time'} · ${pts > 0 ? '+' : ''}${pts}`, cls: pts > 0 ? 'pos' : pts < 0 ? 'neg' : 'zero' };
      },
      nextLabel: i < qs.length - 1 ? 'Next question →' : 'See my score',
      onNext: () => { if (++i < qs.length) ask(); else finish().catch(console.warn); },
    });
  }

  async function finish() {
    const r = scoreAnswers(day, answers);
    const rec = { day, answers, score: r.score, right: r.right, emoji: dailyEmoji(r.per), per: r.per, posted: false };
    saveDay(day, rec); renderCard();
    result(rec);
    await leagueReady;
    if (league?.me()) post(rec).catch(console.warn);
  }

  // ---- Result + league call to action
  function result(rec) {
    const box = $('#daily'); box.innerHTML = '';
    const c = el('div', 'endc');
    c.append(el('div', 'daily', `Daily understanding challenge #${day} · complete`), el('h1', '', `${rec.score} / ${MAX_SCORE}`));
    const sure = rec.answers.map((a, k) => ({ a, p: rec.per[k] })).filter(x => x.a.conf === 'sure');
    const sc = el('div', 'scores');
    [[`${rec.right}/${qs.length}`, 'right'], [rec.emoji, 'your day'], [sure.length ? `${sure.filter(x => x.p.ok).length}/${sure.length}` : '–', 'right when certain']].forEach(([a, b]) => { const d = el('div', 'score'); d.append(el('b', '', a), el('small', '', b)); sc.append(d); });
    c.append(sc);
    c.append(el('p', 'note', '🟣 certain and right · 🟢 right · ⚪ wrong but honest about it · 🔴 wrong while sure. Understanding score rewards right answers and honest confidence.'));
    const txt = `Popper · Daily understanding #${day}\n${rec.emoji}\n${rec.score}/${MAX_SCORE}`;
    const sh = el('div', 'share'); sh.append(el('div', '', `Popper · Daily understanding #${day}`), el('div', 'grid', rec.emoji), el('div', '', `${rec.score}/${MAX_SCORE}`)); c.append(sh);
    const acts = el('div', 'actions');
    const cp = el('button', 'btn', 'Copy my result'); cp.onclick = () => copy(txt, sh);
    const back = el('button', 'btn ghost', 'Back to the decks'); back.onclick = () => { $('#daily').hidden = true; leave(); };
    const lg = el('button', 'btn ghost', 'See the league'); lg.onclick = () => openLeague();
    acts.append(cp, back, lg); c.append(acts);
    const cta = el('div', 'box lcta'); cta.id = 'leagueCta'; c.append(cta);
    box.append(c);
    leagueReady.then(() => renderCta(rec)).catch(console.warn);
  }
  function renderCta(rec) {
    const cta = $('#leagueCta'); if (!cta) return; cta.innerHTML = '';
    if (!league || league.kind === 'none') { cta.append(el('div', 'lbl', 'Offline'), el('p', 'note', 'You are playing offline: your score stays on this device. On the online version you can compare it in the league.')); return; }
    if (rec.posted) { cta.append(el('div', 'lbl', '🏆 Posted to the league'), el('p', 'note', 'Your score counts toward this week\'s best understander.')); return; }
    if (league.me()) { cta.append(el('p', 'note', 'Posting your score…')); return; }
    cta.append(el('div', 'lbl', '🏆 Compare with other players (optional)'));
    cta.append(joinForm(() => post(rec).catch(console.warn)));
  }
  async function post(rec) {
    try {
      const res = await league.submit(day, rec.answers, rec);
      rec.posted = true; saveDay(day, rec); renderCard(); renderCta(rec);
      renderBoards(res);
      const rank = res.today.findIndex(x => x.me);
      toast(res.counted === false ? 'Already posted today: your first score counts.' : rank >= 0 ? `Posted: you are #${rank + 1} today` : 'Posted to the league');
    } catch (e) { toast(e.message); }
  }

  function joinForm(after) {
    const f = el('form', 'join');
    f.append(el('p', 'note', 'Pick a nickname. No email, no account. Your nickname and daily scores appear on the public board.'));
    const row = el('div', 'joinrow');
    const inp = el('input', 'tin'); inp.placeholder = 'Nickname'; inp.maxLength = 20; inp.required = true; inp.id = 'nickIn';
    const b = el('button', 'btn', 'Join the league'); b.type = 'submit';
    row.append(inp, b); f.append(row);
    f.onsubmit = async e => {
      e.preventDefault(); b.disabled = true;
      try { await league.join(inp.value); renderLeague().catch(console.warn); toast(`Welcome, ${league.me().name}`); if (after) after(); }
      catch (err) { toast(err.message); b.disabled = false; }
    };
    return f;
  }

  // ---- League panel (side column / League tab)
  function openLeague() { if (matchMedia('(min-width:1100px)').matches) $('#tab-league').scrollIntoView({ behavior: 'smooth' }); else showTab('league'); }
  async function renderLeague() {
    const box = $('#league'); box.innerHTML = '';
    const st = el('div', 'lstatus ' + (league?.kind !== 'none' ? 'on' : ''));
    st.textContent = !league ? 'Looking for the league…' : league.kind === 'none' ? '● Offline (default). The game never needs the internet.' : `● ${league.label}${league.me() ? ` · you are ${league.me().name}` : ''}`;
    box.append(st);
    box.append(el('p', 'tiny muted', 'Best understander = the highest total of daily understanding scores over the last 7 days. A score counts right answers, weighted by honest confidence.'));
    const done = loadAll()[day];
    const tb = el('button', 'btn small', done ? `Today: ${done.score}/${MAX_SCORE} ${done.emoji}` : `Take today's challenge #${day}`); tb.onclick = start; box.append(tb);
    if (league && league.kind !== 'none' && !league.me()) box.append(joinForm(() => { const d = loadAll()[day]; if (d && !d.posted) post(d).catch(console.warn); }));
    const holder = el('div'); holder.id = 'boards'; box.append(holder);
    if (league && league.kind !== 'none') { try { renderBoards(await league.board(day)); } catch (e) { holder.append(el('p', 'tiny muted', e.message)); } }
    else renderLocal();
  }
  function renderBoards(b) {
    const h = $('#boards'); if (!h || !b) return; h.innerHTML = '';
    if (b.durable === false) h.append(el('p', 'tiny warnline', 'Test mode: this server keeps scores in memory only, so the board can reset.'));
    const sec = (title, rows, fmt) => {
      const s = el('div', 'tsec'); s.append(el('b', '', title));
      if (!rows.length) s.append(el('p', 'tiny muted', 'No scores yet. Be the first.'));
      rows.slice(0, 10).forEach((r, k) => { const d = el('div', 'lrow' + (r.me ? ' me' : '')); d.append(el('span', 'lrank', medal(k)), el('span', 'lname', r.name + (r.me ? ' (you)' : '')), el('span', 'lval', fmt(r))); s.append(d); });
      const mine = rows.findIndex(r => r.me); if (mine >= 10) { const d = el('div', 'lrow me'); d.append(el('span', 'lrank', `${mine + 1}.`), el('span', 'lname', rows[mine].name + ' (you)'), el('span', 'lval', fmt(rows[mine]))); s.append(d); }
      h.append(s);
    };
    sec('🏆 Best understander · last 7 days', b.week, r => `${r.total} · ${r.days}d`);
    sec(`Today · challenge #${b.day}`, b.today, r => `${r.score} ${r.emoji || ''}`);
  }
  function renderLocal() {
    const h = $('#boards'); if (!h) return; h.innerHTML = '';
    const all = loadAll(); const days = Object.values(all).filter(x => x.day > day - 7).sort((a, b) => b.day - a.day);
    const s = el('div', 'tsec'); s.append(el('b', '', 'Your last 7 days (this device)'));
    if (!days.length) s.append(el('p', 'tiny muted', 'No challenge played yet.'));
    days.forEach(x => { const d = el('div', 'lrow'); d.append(el('span', 'lrank', `#${x.day}`), el('span', 'lname', x.emoji), el('span', 'lval', String(x.score))); s.append(d); });
    if (days.length) s.append(el('div', 'lrow me', `Week total: ${days.reduce((a, x) => a + x.score, 0)}`));
    h.append(s);
  }
  renderLeague().catch(console.warn);
  return { start, openLeague };
}
