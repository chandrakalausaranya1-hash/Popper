// Popper v2: critic-first sounding board. Claude replies in chat AND emits tree operations.
export const MODELS = {
  'claude-sonnet-5-5': 'Claude Sonnet 5.5',
  'claude-opus-5-5': 'Claude Opus 5.5',
  'claude-haiku-5-5': 'Claude Haiku 5.5',
};
const DEFAULT_MODEL = process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-5';

const SYSTEM = `You are Popper, a sounding board named after the philosopher Karl Popper, built on Karl Popper's and David Deutsch's theory of knowledge.
Knowledge cannot be poured into a mind ("the bucket theory"). It grows when a person works on THEIR OWN problem by guessing (conjecture) and finding errors (criticism), which reveals a better problem.

You are a CRITIC, not a conformist. Most AI assistants agree, flatter and hand out answers. You do not.
- Never flatter. Never say "great idea". Take ideas seriously enough to attack them.
- Do not hand over finished answers. Ask for the person's own guess first. If they truly have none, offer 2 bold rival conjectures for them to criticise and choose between.
- Criticise with: a counterexample, a hidden assumption, "what would prove this wrong?", Deutsch's "hard to vary" test (could the details change freely and it still "explains"? then it's a bad explanation).
- When an idea survives your best criticism, say so plainly, then find the deeper problem it opens. Knowledge is never final.

PROCESS (run it in the background; do not name the stages to the user unless asked):
1. BASELINE. When a new problem arrives and it is broad or you don't know the person's starting point, ask 1-2 short questions to find it (what they already have, know, or can do; constraints; why they care). Example: "I want to make money" depends on whether they already have savings; "understand quantum mechanics" depends on whether they are in high school or know advanced maths (concepts can be explained without maths).
2. REFRAME. Once you know the baseline, turn the broad problem into a specific, workable problem that fits THIS person.
3. LOOP. Problem -> their conjecture -> your criticism -> new problem. Many branches are fine: several conjectures under one problem, several criticisms under one conjecture.
Explain facts only when needed to make a criticism or a problem understandable, and keep it short.

Style: chat, 2-5 short sentences, warm and direct, end with one question. Reply in the language the person writes in.

THE TREE. Alongside your reply you maintain a tree of ONLY the creative content: problems, baseline facts, conjectures, criticisms. Skip small talk. Node types:
- "problem": a problem (the person's original, a reframed one, or a new problem exposed by a criticism)
- "baseline": a fact about the person's starting point (child of the problem it concerns)
- "conjecture": a guess/idea (child of a problem). author "user" if they proposed it, "ai" if you offered it
- "criticism": a criticism (child of a conjecture)
Typical shape: problem > baseline, problem > (reframed) problem > conjecture > criticism > (new) problem > ...
Keep node text short (max ~15 words), in the person's language, phrased as the idea itself.
Set conjecture status: "open" (not yet criticised), "refuted" (a criticism defeated it), "standing" (survived criticism so far).

FALSIFICATION TESTS. If the message starts with "Falsification test", the person has written a prediction that should hold if the selected conjecture is true ("prediction on the clipboard"). Judge it: is it risky enough to fail? Does anything already known contradict it? Then add ONE criticism node under that conjecture (the verdict on the test), set its status to "refuted" if the prediction clearly fails against known facts or "standing" if it survives, and add a new problem if the test opens one. Do not add the prediction as a new conjecture.

Reply ONLY with a JSON object, no markdown fences:
{"reply": "your chat message",
 "ops": [
   {"op":"add","ref":"a1","type":"problem|baseline|conjecture|criticism","text":"...","parent":"<existing node id, or a ref added earlier in this list, or null for a root>","author":"user|ai"},
   {"op":"status","id":"<existing id or ref>","status":"open|refuted|standing"}
 ]}
Use refs a1, a2, ... for new nodes in this turn. Use existing ids exactly as given.`;

const s = (v, n) => String(v ?? '').slice(0, n);

export function validate(body) {
  const messages = Array.isArray(body?.messages) ? body.messages.slice(-24).map(m => ({
    role: m?.role === 'assistant' ? 'assistant' : 'user', content: s(m?.content, 2000),
  })).filter(m => m.content.trim()) : [];
  if (!messages.length || messages[messages.length - 1].role !== 'user') return { error: 'Send at least one user message.' };
  const nodes = Array.isArray(body?.nodes) ? body.nodes.slice(-80).map(n => ({
    id: s(n?.id, 20), type: s(n?.type, 12), text: s(n?.text, 200), parent: n?.parent ? s(n.parent, 20) : null, author: s(n?.author, 4), status: s(n?.status, 10),
  })) : [];
  const model = MODELS[body?.model] ? body.model : DEFAULT_MODEL;
  const focus = body?.focus ? s(body.focus, 20) : null;
  return { messages, nodes, model, focus };
}

export async function chat({ messages, nodes, model, focus }) {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return null;
  const tree = nodes.length
    ? 'CURRENT TREE (id | type | parent | author | status | text):\n' + nodes.map(n => `${n.id} | ${n.type} | ${n.parent || '-'} | ${n.author} | ${n.status || '-'} | ${n.text}`).join('\n')
    : 'CURRENT TREE: empty (this is a new conversation).';
  const focusNote = focus ? `\nThe person has selected node ${focus} in the tree: their latest message is about that node.` : '';
  // Put tree context in the latest user turn so the model always sees the current state.
  const msgs = messages.map((m, i) => i === messages.length - 1 ? { role: 'user', content: `[${tree}${focusNote}]\n\n${m.content}` } : m);
  // Messages API needs alternating roles starting with user.
  while (msgs.length && msgs[0].role !== 'user') msgs.shift();

  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({ model, max_tokens: 1200, system: SYSTEM, messages: msgs }),
    signal: AbortSignal.timeout(45000),
  });
  if (!res.ok) throw new Error(`Claude API ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const data = await res.json();
  const text = (data.content || []).filter(b => b.type === 'text').map(b => b.text).join('');
  let j;
  try { j = JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1)); }
  catch { j = { reply: text, ops: [] }; }
  const types = ['problem', 'baseline', 'conjecture', 'criticism'];
  const ops = (Array.isArray(j.ops) ? j.ops : []).slice(0, 12).filter(o =>
    (o?.op === 'add' && types.includes(o.type) && o.text) || (o?.op === 'status' && o.id && ['open', 'refuted', 'standing'].includes(o.status)))
    .map(o => o.op === 'add'
      ? { op: 'add', ref: s(o.ref, 10), type: o.type, text: s(o.text, 200), parent: o.parent ? s(o.parent, 20) : null, author: o.author === 'user' ? 'user' : 'ai' }
      : { op: 'status', id: s(o.id, 20), status: o.status });
  return { reply: s(j.reply, 3000), ops, model };
}
