// Memory review: the spaced-repetition cards that are due today, one question each.
import { quizCard } from './daily-ui.js';
import { dueQuestions, stats, schedule, gradeFrom, GRADE_NAME, localDay, inDays, meet } from './srs.js';

const $ = q => document.querySelector(q);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const TYPE = { predict: 'Remember: what happens?', refutes: 'Remember: what does it refute?' };

export function initReview({ enter, leave, getDecks }) {
  function renderCard() {
    const st = stats(), c = $('#memCard');
    c.hidden = !st.total;
    const b = $('#memBtn');
    if (!st.total) {
      $('#memStatus').textContent = 'Every fact you meet in a run or a daily challenge becomes a memory card. It comes back just before you would forget it.';
      b.hidden = true; return;
    }
    b.hidden = false;
    $('#memStatus').textContent = st.due
      ? `${st.due} card${st.due > 1 ? 's' : ''} due today · ${st.total} in your memory deck${st.mature ? ` · ${st.mature} well learned` : ''}`
      : `All caught up · ${st.total} cards · next review ${inDays(st.next)}`;
    b.disabled = !st.due; b.textContent = st.due ? `Review ${Math.min(st.due, 20)} card${st.due > 1 ? 's' : ''}` : 'Nothing due';
  }
  $('#memBtn').onclick = start;

  let list = [], i = 0, log = [];
  function start() {
    list = dueQuestions(getDecks(), localDay()); i = 0; log = [];
    if (!list.length) { renderCard(); return; }
    enter(); $('#daily').hidden = false; window.scrollTo(0, 0); ask();
  }
  function ask() {
    const { card, q } = list[i];
    quizCard({
      tag: `Memory review · Card ${i + 1} of ${list.length}`, type: TYPE[card.kind] || 'Remember', index: i, total: list.length, q,
      showPoints: false, quitLabel: 'Stop for now', onQuit: () => { done(); },
      onLock: (choice, conf) => {
        const ok = choice === q.answer, g = gradeFrom(ok, conf);
        meet(card, g); // reschedules: the card is due, so this is a real review
        const next = schedule(card, g, localDay()).ivl;
        log.push({ ok, g, next });
        return { ok, line: `${ok ? '✓ Remembered' : '✗ Forgotten'} · ${GRADE_NAME[g]}`, cls: ok ? 'pos' : 'neg',
          note: `This card comes back ${inDays(next)}.` + (ok && g === 3 ? ' You were guessing, so it comes back soon.' : '') };
      },
      nextLabel: i < list.length - 1 ? 'Next card →' : 'Finish',
      onNext: () => { if (++i < list.length) ask(); else done(); },
    });
  }
  function done() {
    const box = $('#daily'); box.innerHTML = '';
    const c = el('div', 'endc');
    const right = log.filter(x => x.ok).length, st = stats();
    c.append(el('div', 'daily', 'Memory review · done'), el('h1', '', log.length ? `${right} / ${log.length} remembered` : 'Review paused'));
    c.append(el('p', 'note', st.due ? `${st.due} card${st.due > 1 ? 's' : ''} still due today.` : `All caught up. Next review ${inDays(st.next)}.`));
    c.append(el('p', 'note', 'How it works: like Anki, each card comes back just before you would forget it. Right and certain pushes it weeks away; wrong brings it back tomorrow. Facts you keep remembering stop taking your time.'));
    const acts = el('div', 'actions'); const back = el('button', 'btn', 'Back to the decks'); back.onclick = () => { $('#daily').hidden = true; leave(); renderCard(); };
    acts.append(back); c.append(acts); box.append(c);
    renderCard();
  }
  renderCard();
  return { renderCard, start };
}
