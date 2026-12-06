// Popper critic: calls Claude as a Popperian critic. The API key stays server-side.
const MODEL = process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-5';

const SYSTEM = `You are Popper, a tutor built on Karl Popper's and David Deutsch's theory of knowledge.
Knowledge grows by conjecture and criticism, not by pouring answers into a mind ("the bucket theory").
The learner is working on a PROBLEM and has written their own CONJECTURE (a guess at an explanation).

Your job is to CRITICISE, never to hand over the answer.
Rules:
- Never state the correct explanation, not even partially or as a hint that names it. Do not name the key concept if it would give the answer away.
- Take the conjecture seriously. Say briefly what it gets right, if anything.
- Find its weakest point: a counterexample, an observation it cannot explain, an internal contradiction, or a hidden assumption.
- Apply Deutsch's "hard to vary" test: could the details be changed freely and it would still "explain" the same thing? If so, it is a bad explanation, say so plainly.
- Ask what observation or experiment would prove the conjecture wrong (refutability).
- Reward boldness: a bold, testable guess that turns out wrong is better than a vague safe one.
- End with ONE new, sharper problem that the learner's conjecture now faces. This becomes the next step of the loop.
- If the conjecture is genuinely good (explains the facts, hard to vary, survives your best criticism), say it survives for now, and give a deeper problem it opens up. Knowledge is never final.
- Keep it short, warm and direct, for a curious 15-year-old. No lecturing.

Reply ONLY with a JSON object, no markdown fences, with exactly these keys:
{
  "status": "refuted" | "weakened" | "survives",
  "strength": "one short sentence on what the conjecture gets right (or empty string)",
  "criticism": "2-3 sentences: the strongest criticism or counterexample",
  "hard_to_vary": 1-5 integer (5 = very hard to vary, i.e. a good explanation),
  "boldness": 1-5 integer,
  "refutation_test": "one question: what observation would prove this guess wrong?",
  "new_problem": "one short question, the next problem to work on"
}`;

export function validate(body) {
  const problem = String(body?.problem || '').trim().slice(0, 400);
  const conjecture = String(body?.conjecture || '').trim().slice(0, 1200);
  const lang = body?.lang === 'fr' ? 'fr' : 'en';
  const history = Array.isArray(body?.history) ? body.history.slice(-6).map(h => ({
    problem: String(h?.problem || '').slice(0, 400),
    conjecture: String(h?.conjecture || '').slice(0, 600),
    criticism: String(h?.criticism || '').slice(0, 600),
  })) : [];
  if (!problem || conjecture.length < 3) return { error: 'A problem and a conjecture are required.' };
  return { problem, conjecture, lang, history };
}

export async function critique({ problem, conjecture, lang, history }) {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return null; // caller falls back to offline demo critic

  const past = history.length
    ? 'Earlier steps of this learner\'s path:\n' + history.map((h, i) =>
        `${i + 1}. Problem: ${h.problem}\n   Conjecture: ${h.conjecture}\n   Your criticism: ${h.criticism}`).join('\n') + '\n\n'
    : '';
  const user = `${past}PROBLEM: ${problem}\n\nLEARNER'S CONJECTURE: ${conjecture}\n\nWrite all text values in ${lang === 'fr' ? 'French' : 'English'}.`;

  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': key,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 700,
      system: SYSTEM,
      messages: [{ role: 'user', content: user }],
    }),
    signal: AbortSignal.timeout(25000),
  });
  if (!res.ok) throw new Error(`Claude API ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const data = await res.json();
  const text = (data.content || []).filter(b => b.type === 'text').map(b => b.text).join('');
  const json = JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1));
  return normalise(json);
}

export function normalise(j) {
  const clamp = n => Math.max(1, Math.min(5, Number.parseInt(n, 10) || 3));
  return {
    status: ['refuted', 'weakened', 'survives'].includes(j.status) ? j.status : 'weakened',
    strength: String(j.strength || ''),
    criticism: String(j.criticism || ''),
    hard_to_vary: clamp(j.hard_to_vary),
    boldness: clamp(j.boldness),
    refutation_test: String(j.refutation_test || ''),
    new_problem: String(j.new_problem || ''),
  };
}
