// Deck library: import a deck (file, paste, share link, https link), make one with an AI chatbot, share one.
// Imported decks live on this device (localStorage). Nothing is uploaded.
import { validateDeck, deckToJSON, encodeShare, readAnything } from './deck-format.js';
import { fillPrompt } from './deck-prompt.js';

const $ = q => document.querySelector(q);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const KEY = 'popper-decks';
const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; } };
const save = o => { try { localStorage.setItem(KEY, JSON.stringify(o)); return true; } catch { return false; } };

// Decks saved on this device, re-checked on load (a hand-edited store can't break the game).
export function userDecks() {
  const out = {};
  for (const [k, raw] of Object.entries(load())) { const r = validateDeck(raw); if (r.ok) out[k] = r.deck; }
  return out;
}
export const userKey = d => 'u-' + d.id;
export function removeUserDeck(key) { const o = load(); delete o[key]; save(o); }

export async function copyText(text, fallbackBox) {
  try { await navigator.clipboard.writeText(text); return true; }
  catch {
    if (fallbackBox) { fallbackBox.hidden = false; fallbackBox.value = text; fallbackBox.focus(); fallbackBox.select(); }
    return false;
  }
}
function download(name, text, type = 'application/json') {
  try {
    const a = el('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name;
    document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); return true;
  } catch { return false; }
}
const fileName = d => (d.id || 'deck') + '.popper.json';
// Inside the Claude preview the page has no public address, so it hands out a share code instead of a link.
const shareBase = () => (!window.claude && /^https?:$/.test(location.protocol) && location.origin !== 'null' ? location.origin + location.pathname : '');

export function initDeckUI({ getDeck, onAdded, onRemoved, toast }) {
  const dlg = $('#deckDlg');
  const open = (tab = 'import') => { show(tab); renderMine(); if (!dlg.open) { if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', ''); } };
  const close = () => { if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); };
  $('#dlgClose').onclick = close;
  dlg.addEventListener('click', e => { if (e.target === dlg) close(); });
  document.querySelectorAll('#dlgTabs button').forEach(b => b.onclick = () => show(b.dataset.p));
  function show(tab) {
    document.querySelectorAll('#dlgTabs button').forEach(b => b.classList.toggle('on', b.dataset.p === tab));
    document.querySelectorAll('.dlgp').forEach(p => p.hidden = p.id !== 'p-' + tab);
    if (tab === 'share') renderShare().catch(console.warn);
    if (tab === 'create') renderPrompt();
  }

  // ---- Import
  const out = $('#importOut');
  const fileIn = $('#fileIn'), drop = $('#fileDrop');
  fileIn.onchange = async () => { const f = fileIn.files[0]; if (f) { $('#pasteIn').value = await f.text(); check().catch(console.warn); } fileIn.value = ''; };
  drop.addEventListener('dragover', e => { e.preventDefault(); drop.classList.add('hot'); });
  drop.addEventListener('dragleave', () => drop.classList.remove('hot'));
  drop.addEventListener('drop', async e => { e.preventDefault(); drop.classList.remove('hot'); const f = e.dataTransfer.files[0]; if (f) { $('#pasteIn').value = await f.text(); check().catch(console.warn); } });
  $('#checkBtn').onclick = check;
  let fromFriend = false;
  async function check() {
    out.innerHTML = '';
    if (fromFriend) out.append(el('p', 'note', '📨 Someone shared this deck with you. Popper checked it below: add it to play.'));
    let text;
    try { text = await readAnything($('#pasteIn').value); }
    catch (e) { out.append(el('div', 'vbad', e.message)); return; }
    const r = validateDeck(text);
    if (!r.ok) {
      const b = el('div', 'vbad'); b.append(el('b', '', `This deck can't be played yet (${r.errors.length} problem${r.errors.length > 1 ? 's' : ''}):`));
      const ul = el('ul'); r.errors.slice(0, 12).forEach(m => ul.append(el('li', '', m))); b.append(ul);
      b.append(el('p', 'tiny', 'Tip: paste these problems back to the AI that wrote the deck and ask it to fix them.'));
      out.append(b); return;
    }
    const d = r.deck, k = userKey(d);
    const card = el('div', 'vok');
    card.append(el('small', '', d.short), el('b', '', d.title), el('span', '', d.subtitle));
    const nT = Object.keys(d.theories).length, nE = d.experiments.length;
    card.append(el('div', 'tiny muted', `${nE} experiments${d.sets?.length ? ` × ${d.sets.length + 1} sets` : ''} · ${nT} theories${d.author ? ' · by ' + d.author : ''}`));
    if (r.warnings.length) { const w = el('details', 'vwarn'); w.append(el('summary', '', `${r.warnings.length} suggestion${r.warnings.length > 1 ? 's' : ''} (still playable)`)); const ul = el('ul'); r.warnings.forEach(m => ul.append(el('li', '', m))); w.append(ul); card.append(w); }
    const exists = load()[k];
    const add = el('button', 'btn', exists ? 'Replace my copy and play' : 'Add to my decks and play');
    add.onclick = () => {
      const o = load(); o[k] = d;
      if (!save(o)) { toast('Could not save on this device (storage is full or blocked).'); return; }
      close(); onAdded(k, d); toast(`“${d.title}” added to your decks`);
    };
    const acts = el('div', 'actions'); acts.append(add); card.append(acts);
    out.append(card);
  }
  function renderMine() {
    const box = $('#myDecks'); box.innerHTML = '';
    const mine = userDecks();
    if (!Object.keys(mine).length) { box.append(el('p', 'tiny muted', 'No imported decks yet.')); return; }
    for (const [k, d] of Object.entries(mine)) {
      const row = el('div', 'myrow');
      row.append(el('span', '', `${d.title}`), el('small', 'muted', ` · ${d.short}`));
      const rm = el('button', 'linkbtn', 'Remove');
      rm.onclick = () => { if (rm.dataset.sure) { removeUserDeck(k); onRemoved(k); renderMine(); } else { rm.dataset.sure = '1'; rm.textContent = 'Sure? Remove'; } };
      row.append(rm); box.append(row);
    }
  }

  // ---- Create with AI
  const promptText = () => fillPrompt({ topic: $('#pTopic').value, level: $('#pLevel').value, language: $('#pLang').value });
  function renderPrompt() { $('#promptView').textContent = promptText(); }
  ['#pTopic', '#pLevel', '#pLang'].forEach(q => $(q).addEventListener('input', renderPrompt));
  $('#copyPrompt').onclick = async () => toast(await copyText(promptText(), $('#promptFallback')) ? 'Prompt copied. Paste it into your AI chatbot.' : 'Selected: press Ctrl/Cmd + C to copy');
  $('#dlPrompt').onclick = () => { if (!download('popper-deck-prompt.md', promptText(), 'text/markdown')) toast('Download blocked here: use Copy instead'); };
  $('#toImport').onclick = () => { show('import'); $('#pasteIn').focus(); };

  // ---- Share
  let lastLink = '';
  async function renderShare() {
    const d = getDeck();
    $('#shareName').textContent = `“${d.title}”`;
    const code = await encodeShare(d);
    const base = shareBase();
    lastLink = base ? `${base}#deck=${code}` : code;
    $('#shareNote').textContent = base
      ? `The link holds the whole deck (${Math.round(lastLink.length / 100) / 10}k characters), so it works with no account and no server. Friends open it and tap Add.`
      : 'This preview has no public address, so you get a share code: friends paste it in Popper → Add a deck. On the public site you get a link.';
    $('#copyLink').textContent = base ? 'Copy share link' : 'Copy share code';
    $('#nativeShare').hidden = !(navigator.share && base);
  }
  $('#copyLink').onclick = async () => { if (!lastLink) await renderShare(); toast(await copyText(lastLink, $('#shareFallback')) ? 'Copied. Send it to a friend.' : 'Selected: press Ctrl/Cmd + C to copy'); };
  $('#dlDeck').onclick = () => { const d = getDeck(); if (!download(fileName(d), deckToJSON(d))) toast('Download blocked here: use Copy as text'); };
  $('#copyJson').onclick = async () => toast(await copyText(deckToJSON(getDeck()), $('#shareFallback')) ? 'Deck copied as text (JSON)' : 'Selected: press Ctrl/Cmd + C to copy');
  $('#nativeShare').onclick = async () => { const d = getDeck(); try { await navigator.share({ title: `Popper deck: ${d.title}`, text: `Can you beat this deck? ${d.subtitle}`, url: lastLink }); } catch { /* cancelled */ } };

  // A shared link opened: #deck=... goes straight to the import check.
  function fromLink() {
    if (/[#&]deck=/.test(location.hash)) { open('import'); $('#pasteIn').value = location.href; fromFriend = true; check().catch(console.warn).finally(() => { fromFriend = false; }); history.replaceState(null, '', location.pathname); }
  }
  fromLink();
  window.addEventListener('hashchange', fromLink);
  return { open };
}
