// Popper deck format, version 1 ("popper-deck/1").
// A deck is plain JSON data (never code), so anyone can write one by hand or with an AI chatbot,
// share it as a file, a link or pasted text, and the game can check it before anyone plays it.
// Rendering always uses textContent, so deck text can never inject markup.

export const FORMAT = 'popper-deck/1';
export const VISUALS = ['chat', 'stripes', 'dots', 'bands'];
const LIM = { id: 24, title: 80, short: 32, name: 40, claim: 220, icon: 8, text: 600, line: 400, tag: 40 };

const trimDashes = v => { let a = 0, b = v.length; while (a < b && v[a] === '-') a++; while (b > a && v[b - 1] === '-') b--; return v.slice(a, b); };
const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
const str = (v, max) => (typeof v === 'string' || typeof v === 'number') ? String(v).replace(/\s+/g, ' ').trim().slice(0, max) : '';
const slugBase = v => str(v, 60).toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-');
const slug = v => trimDashes(slugBase(v)).slice(0, LIM.id);
const keyOk = k => /^[A-Za-z0-9_-]{1,24}$/.test(k);

// Check a deck and return a clean copy: only known fields, strings capped, defaults filled in.
// errors = the deck can't be played; warnings = playable, but worth fixing.
export function validateDeck(raw) {
  const errors = [], warnings = [];
  const err = m => errors.push(m), warn = m => warnings.push(m);
  if (typeof raw === 'string') { try { raw = JSON.parse(raw); } catch (e) { return { ok: false, errors: ['This is not valid JSON: ' + e.message], warnings, deck: null }; } }
  if (!isObj(raw)) return { ok: false, errors: ['A deck must be a JSON object { ... }.'], warnings, deck: null };
  if (raw.format && raw.format !== FORMAT) warn(`Format "${str(raw.format, 40)}" is not ${FORMAT}; trying anyway.`);

  const d = {
    format: FORMAT,
    id: slug(raw.id || raw.title) || 'deck',
    title: str(raw.title, LIM.title),
    subtitle: str(raw.subtitle, LIM.claim),
    short: str(raw.short, LIM.short) || 'Shared deck',
    author: str(raw.author, LIM.name),
    language: str(raw.language, 12) || 'en',
    startCoins: Math.max(20, Math.min(1000, Math.round(+raw.startCoins || 100))),
    startHand: [], theories: {}, experiments: [], samples: [], future: [],
  };
  if (!d.title) err('The deck needs a "title".');

  // Theories
  const T = isObj(raw.theories) ? raw.theories : {};
  for (const [k, t] of Object.entries(T)) {
    if (!keyOk(k)) { err(`Theory id "${str(k, 30)}" must use only letters, digits, - or _ (max 24).`); continue; }
    if (!isObj(t)) { err(`Theory "${k}" must be an object.`); continue; }
    const th = { name: str(t.name, LIM.name), claim: str(t.claim, LIM.claim), icon: str(t.icon, LIM.icon) || '💭' };
    if (!th.name) err(`Theory "${k}" needs a "name".`);
    if (!th.claim) err(`Theory "${k}" needs a "claim" (what it says, in one sentence).`);
    if (t.unlock != null && t.unlock !== '') th.unlock = Math.max(0, Math.round(+t.unlock) || 0);
    if (isObj(t.consensus) && +t.consensus.share > 0) th.consensus = { share: Math.min(99, Math.round(+t.consensus.share)), text: str(t.consensus.text, LIM.claim) || 'What most people assume' };
    d.theories[k] = th;
  }
  const ids = Object.keys(d.theories);
  if (ids.length < 3) err('A deck needs at least 3 theories.');
  if (ids.length > 10) err('A deck can have at most 10 theories.');

  d.startHand = (Array.isArray(raw.startHand) ? raw.startHand : []).map(x => str(x, LIM.id)).filter((x, i, a) => a.indexOf(x) === i);
  for (const id of d.startHand) if (!d.theories[id]) err(`startHand names "${id}", which is not a theory.`);
  if (d.startHand.length < 2 || d.startHand.length > 4) err('"startHand" must list 2 to 4 theory ids.');
  for (const id of d.startHand) if (d.theories[id]) delete d.theories[id].unlock;

  // Experiments. Set 1 is "experiments"; optional extra sets ("sets") reuse the same theory cards with new evidence,
  // so replaying a deck brings different experiments. Every set must be playable on its own.
  const parseSet = (E, label) => {
  const list = [], pre = label ? label + ', ' : '';
  const nerr = errors.length;
  if (!Array.isArray(E) || E.length < 3 || E.length > 8) err(`${label || 'A deck'} needs 3 to 8 experiments.`);
  (Array.isArray(E) ? E : []).slice(0, 8).forEach((x, i) => {
    const at = `${pre}experiment ${i + 1}`.replace(/^e/, 'E');
    if (!isObj(x)) { err(`${at} must be an object.`); return; }
    const e = {
      id: slug(x.id) || 'e' + (i + 1), title: str(x.title, LIM.title), visual: VISUALS.includes(x.visual) ? x.visual : 'chat',
      speed: ['fast', 'single', 'build'].includes(x.speed) ? x.speed : 'build', prop: ['eye', 'tape'].includes(x.prop) ? x.prop : undefined,
      boss: !!x.boss, setup: str(x.setup, LIM.text), question: str(x.question, LIM.line),
      chat: [], check: str(x.check, LIM.line), vague: str(x.vague, LIM.line) || 'Something will happen',
      outcomes: {}, result: str(x.result, LIM.id), fact: str(x.fact, LIM.text), evidence: str(x.evidence, LIM.line) || 'Not given',
      habit: str(x.habit, LIM.line) || undefined, predicts: {}, excuse: str(x.excuse, LIM.line) || 'the experiment must have been set up wrong',
      interpretations: [],
    };
    if (!e.title) err(`${at} needs a "title".`);
    if (!e.setup) err(`${at} needs a "setup" (what we do).`);
    if (!e.question) err(`${at} needs a "question".`);
    if (!e.fact) err(`${at} needs a "fact" (what reality showed, in plain words).`);
    if (!x.evidence) warn(`${at} has no "evidence" (a real source). Players trust facts with a source.`);
    if (!x.excuse) warn(`${at} has no "excuse" for the ad hoc rescue; a generic one is used.`);
    if (e.visual !== 'chat' && !/slit|electron|photon/i.test(String(raw.title) + e.setup)) warn(`${at} uses the "${e.visual}" picture, which always draws the double-slit lab (electron gun, two slits). Keep it only for double-slit decks; use "chat" otherwise.`);
    (Array.isArray(x.chat) ? x.chat : []).slice(0, 8).forEach(m => {
      if (!isObj(m)) return; const who = ['you', 'ai', 'lab'].includes(m.who) ? m.who : 'lab', text = str(m.text, LIM.line);
      if (text) e.chat.push({ who, text, ...(m.tag ? { tag: str(m.tag, LIM.tag) } : {}) });
    });
    const O = isObj(x.outcomes) ? x.outcomes : {};
    for (const [k, o] of Object.entries(O)) {
      if (!keyOk(k)) { err(`${at}: outcome id "${str(k, 30)}" must use only letters, digits, - or _.`); continue; }
      const text = str(isObj(o) ? o.text : o, LIM.line);
      if (!text) { err(`${at}: outcome "${k}" needs a "text".`); continue; }
      e.outcomes[k] = { text, specific: str(isObj(o) ? o.specific : '', LIM.line) || text };
    }
    const ok = Object.keys(e.outcomes);
    if (ok.length < 2 || ok.length > 5) err(`${at} needs 2 to 5 outcomes.`);
    if (!e.outcomes[e.result]) err(`${at}: "result" must be one of its outcome ids (${ok.join(', ') || 'none'}).`);
    const P = isObj(x.predicts) ? x.predicts : {};
    for (const id of ids) {
      const p = str(P[id], LIM.id);
      if (!e.outcomes[p]) err(`${at}: "predicts" must give theory "${id}" one of the outcome ids (${ok.join(', ')}).`);
      else e.predicts[id] = p;
    }
    if (!e.chat.length) e.chat = [{ who: 'lab', text: e.setup }];
    if (!e.check && e.outcomes[e.result]) e.check = 'Result: ' + e.outcomes[e.result].text;
    (Array.isArray(x.interpretations) ? x.interpretations : []).slice(0, 5).forEach((it, j) => {
      if (!isObj(it)) return;
      const r = { text: str(it.text, LIM.line), share: Math.max(1, Math.round(+it.share) || 0), pitfall: str(it.pitfall, LIM.text) };
      if (it.consensus) r.consensus = true;
      if (!r.text || !r.pitfall) err(`${at}: interpretation ${j + 1} needs a "text" and a "pitfall".`);
      e.interpretations.push(r);
    });
    if (e.interpretations.length < 2) err(`${at} needs 2 to 5 interpretations (open readings of the fact).`);
    const tot = e.interpretations.reduce((a, b) => a + b.share, 0) || 1;
    e.interpretations.forEach(r => { r.share = Math.max(1, Math.round(r.share / tot * 100)); });
    list.push(e);
  });

  // Playable as a game? (only if the structure is sound)
  if (errors.length === nerr && list.length) {
    const n = list.length;
    const fits = (id, upto) => list.slice(0, upto).every(e => e.predicts[id] === e.result);
    const survivors = ids.filter(id => fits(id, n));
    if (!survivors.length) err(pre + 'No theory survives every experiment, so nobody can finish the run. Make at least one theory predict every result.');
    if (survivors.some(id => d.startHand.includes(id))) warn(pre + 'A starting theory survives everything, so there is nothing to discover. Start with weaker ideas.');
    const killed = d.startHand.filter(id => list.some(e => e.predicts[id] !== e.result));
    if (!killed.length) warn(pre + 'No starting theory is ever refuted.');
    const reachable = ids.filter(id => d.theories[id].unlock != null && d.theories[id].unlock < n);
    if (!reachable.length) warn('No theory has an "unlock", so comebacks only come from hint cards.');
    for (const id of reachable) { const u = d.theories[id].unlock; if (!fits(id, u + 1) && !d.theories[id].consensus) warn(`Theory "${id}" unlocks after experiment ${u + 1} but already fails a fact seen by then. Fine for a trap card; mark it with "consensus" if it is the popular wrong idea.`); }
    if (!list[n - 1].boss) warn(pre + 'The last experiment is usually the "boss" (set "boss": true).');
  }
  return list;
  };
  d.experiments = parseSet(raw.experiments, '');
  d.setName = str(raw.setName, LIM.title) || 'Set 1';
  d.sets = [];
  (Array.isArray(raw.sets) ? raw.sets : []).slice(0, 4).forEach((st, k) => {
    if (!isObj(st)) { err(`Set ${k + 2} must be an object with "name" and "experiments".`); return; }
    const label = `Set ${k + 2}`;
    d.sets.push({ id: slug(st.id) || 's' + (k + 2), name: str(st.name, LIM.title) || label, experiments: parseSet(st.experiments, label) });
  });

  // Optional extras: sample players for "Thinkers like you" and locked future decks.
  (Array.isArray(raw.samples) ? raw.samples : []).slice(0, 12).forEach(p => {
    if (!isObj(p) || !Array.isArray(p.rounds)) return;
    d.samples.push({ name: str(p.name, LIM.name) || 'Player', bio: str(p.bio, LIM.claim), calib: Math.max(0, Math.min(1, +p.calib || 0.6)),
      rounds: p.rounds.slice(0, 8).map(r => isObj(r) ? { played: str(r.played, LIM.id), refuted: !!r.refuted, comeback: r.comeback ? str(r.comeback, LIM.id) : null, adhoc: !!r.adhoc, interp: Number.isInteger(r.interp) ? r.interp : null } : {}) });
  });
  d.future = (Array.isArray(raw.future) ? raw.future : []).slice(0, 5).map(x => str(x, LIM.title)).filter(Boolean);
  return { ok: !errors.length, errors, warnings, deck: errors.length ? null : d };
}

// A deck as a file: clean JSON, without anything added during play.
export function deckToJSON(deck) {
  const { deck: clean } = validateDeck(JSON.parse(JSON.stringify(deck, (k, v) => (k === 'custom' ? undefined : v))));
  const out = clean || deck;
  return JSON.stringify(out, null, 2);
}

// Share links carry the whole deck in the link itself (#deck=...), compressed, so no server is needed.
const b64url = bytes => { let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000)); let out = btoa(s).replace(/\+/g, '-').replace(/\//g, '_'); while (out.endsWith('=')) out = out.slice(0, -1); return out; };
const unb64url = t => { const s = atob(t.replace(/-/g, '+').replace(/_/g, '/')); const b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b; };
async function pipe(bytes, stream) { return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer()); }
export async function encodeShare(deck) {
  const json = new TextEncoder().encode(JSON.stringify(JSON.parse(deckToJSON(deck))));
  if (typeof CompressionStream === 'function') return 'z' + b64url(await pipe(json, new CompressionStream('deflate-raw')));
  return 'j' + b64url(json);
}
export async function decodeShare(code) {
  code = code.trim();
  const raw = unb64url(code.slice(1));
  const bytes = code[0] === 'z' ? await pipe(raw, new DecompressionStream('deflate-raw')) : raw;
  return new TextDecoder().decode(bytes);
}
// Accepts what a person might paste: deck JSON, a share link, or a link to a .json file.
export async function readAnything(text, fetcher = fetch) {
  text = (text || '').trim();
  if (!text) throw new Error('Nothing to import yet.');
  if (text[0] === '{') return text;
  const m = text.match(/[#&]deck=([A-Za-z0-9_-]+)/);
  if (m) return decodeShare(m[1]);
  if (/^https:\/\/\S+$/.test(text)) {
    const r = await fetcher(text, { credentials: 'omit' });
    if (!r.ok) throw new Error(`Could not download it (${r.status}).`);
    return r.text();
  }
  if (/^[zj][A-Za-z0-9_-]{40,}$/.test(text)) return decodeShare(text);
  throw new Error('Paste a deck file ({ ... }), a Popper share link, or an https link to a .json file.');
}
