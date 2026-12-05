// Scripted critic used when the live AI is unavailable, so the stage demo never breaks.
// Follows the same process as the live prompt: baseline -> reframe -> conjecture -> criticism -> new problem.

const has = (t, re) => re.test(t.toLowerCase());
const last = (nodes, type) => [...nodes].reverse().find(n => n.type === type);

const GENERIC_CRIT = [
  ['You have restated the problem in new words, but what mechanism makes it happen? An explanation says how, not just what.', 'What is the mechanism behind my idea?'],
  ['Imagine the opposite of your idea were true. Would the world look any different? If not, your idea isn\'t saying much yet.', 'What would be different if my idea were false?'],
  ['Which single fact, if you found it tomorrow, would make you drop this idea? If you can\'t name one, it can\'t be tested yet.', 'What one observation would make me drop this idea?'],
  ['If this worked as well as you hope, why isn\'t everyone already doing it? What do you know that others don\'t?', 'What do I know here that most people don\'t?'],
  ['Your idea could change in many details and still "work" in your head. That makes it easy to vary. What exactly would you see if it were wrong?', 'What result would prove my idea wrong?'],
  ['There is a hidden assumption here: that the people involved will behave the way you expect. What if they don\'t?', 'What happens if people don\'t behave as I expect?'],
];

export function offlineTurn(conv, userText) {
  const st = conv.script || (conv.script = { topic: null, step: 0, branch: null, g: 0 });
  const nodes = conv.nodes;
  const ops = []; let reply = '';
  const root = nodes.find(n => !n.parent && n.type === 'problem');
  const focus = conv.focus ? nodes.find(n => n.id === conv.focus) : null;

  if (!root) {
    st.topic = has(userText, /money|rich|earn|income|argent|riche|gagner/) ? 'money'
      : has(userText, /quantum|quantique|physics|physique/) ? 'quantum' : 'generic';
    ops.push({ op: 'add', ref: 'a1', type: 'problem', text: userText.slice(0, 120), parent: null, author: 'user' });
    reply = {
      money: 'That problem is too broad to criticise yet, because the right path depends on where you start. Do you already have some savings you could put to work, or are you starting from zero?',
      quantum: 'Good problem. Where you start changes everything here. Are you in high school, or are you comfortable with university maths? Either way, we can work on the ideas without equations.',
      generic: 'Before I criticise anything, I need your starting point. What do you already know or have that relates to this, and why does it matter to you now?',
    }[st.topic];
    st.step = 1; return { reply, ops };
  }

  if (st.step === 1) { // baseline answer -> reframe
    if (st.topic === 'money') {
      const zero = has(userText, /\bno\b|zero|nothing|broke|none|don't|dont|rien|pas d|aucun|0/);
      st.branch = zero ? 'zero' : 'savings';
      ops.push({ op: 'add', ref: 'a1', type: 'baseline', text: zero ? 'Starting with no savings' : 'Has savings that could be invested', parent: root.id, author: 'user' });
      ops.push({ op: 'add', ref: 'a2', type: 'problem', text: zero ? 'How can I earn my first income with my time and skills, not capital?' : 'How can I grow the money I already have without losing it?', parent: root.id, author: 'ai' });
      reply = zero
        ? 'Then the real problem isn\'t "making money" in general. Without capital, your time and skills are what you can sell. So: how could you earn your first income with them? Give me your boldest guess, I\'ll look for the weak spot.'
        : 'Then your problem has changed: it\'s not "make money" but "grow the money I have without losing it". What\'s your guess at the best way to do that? Be specific, so I have something to criticise.';
    } else if (st.topic === 'quantum') {
      const adv = has(userText, /universit|advanced|calculus|linear|engineer|physic|master|phd|licence|avancé|maths sup/) && !has(userText, /high school|lycée|lycee/);
      st.branch = adv ? 'adv' : 'hs';
      ops.push({ op: 'add', ref: 'a1', type: 'baseline', text: adv ? 'Comfortable with advanced maths' : 'High-school level, no advanced maths', parent: root.id, author: 'user' });
      ops.push({ op: 'add', ref: 'a2', type: 'problem', text: adv ? 'What is the wave function physically: something real, or only our knowledge?' : 'Fire single particles at two slits: why do stripes appear on the screen?', parent: root.id, author: 'ai' });
      reply = adv
        ? 'Then let\'s skip the formalism and go to the problem physicists still argue about. The maths of the wave function works perfectly. But what IS it: a real physical thing, or just a description of what we know? What\'s your guess?'
        : 'Let\'s start from one real experiment instead of a textbook. Fire particles one at a time at a wall with two slits. Each lands as a single dot, yet over time the dots build up a pattern of stripes, like waves. What\'s your guess at what is going on?';
    } else {
      ops.push({ op: 'add', ref: 'a1', type: 'baseline', text: userText.slice(0, 100), parent: root.id, author: 'user' });
      ops.push({ op: 'add', ref: 'a2', type: 'problem', text: 'Given where I start, what is the first thing to figure out?', parent: root.id, author: 'ai' });
      reply = 'Thanks, that gives me a starting point. Now commit to a guess: what do you think the answer, or the first step, is? A bold guess that turns out wrong teaches more than a safe vague one.';
    }
    st.step = 2; return { reply, ops };
  }

  // falsification test on a selected conjecture
  if (/^falsification test/i.test(userText) && focus && focus.type === 'conjecture') {
    const pred = userText.split(/observe:?/i).pop().trim();
    const risky = pred.split(/\s+/).length >= 6 && /\d|never|always|every|only|more|less|before|after|jamais|toujours|plus|moins/i.test(pred);
    const crit = risky
      ? `Good test: "${pred.slice(0, 80)}" could easily turn out false, so if it holds, your conjecture earns real credit. Nothing I know contradicts it yet, so the conjecture stands for now.`
      : `This prediction is too safe: "${pred.slice(0, 80)}" would be true even if your conjecture were wrong, so it can't test anything. Make it riskier: a number, a "never", a "before/after".`;
    ops.push({ op: 'add', ref: 'k1', type: 'criticism', text: risky ? 'Risky prediction survived the test' : 'Prediction too safe to test anything', parent: focus.id, author: 'ai' });
    if (risky) ops.push({ op: 'status', id: focus.id, status: 'standing' });
    return { reply: crit + (risky ? ' I\'ve frozen it.' : ' Try another prediction.'), ops };
  }

  // step >= 2: the user's message is a conjecture on the focused or latest problem
  const prob = (focus && focus.type === 'problem') ? focus : (focus && focus.type === 'criticism') ? focus : last(nodes, 'problem');
  ops.push({ op: 'add', ref: 'c1', type: 'conjecture', text: userText.slice(0, 120), parent: prob.id, author: 'user' });
  let crit, next, status = 'refuted';
  const t = userText;
  const generic = () => GENERIC_CRIT[(st.g = (st.g || 0) + 1) % GENERIC_CRIT.length];
  if (st.topic === 'money'&& st.branch === 'savings') {
    if (has(t, /crypto|bitcoin|stock|action|bourse|trading|forex/)) { crit = 'If you could reliably pick winners, professional traders with better data would already have taken that gain. Most of them fail to beat a simple index over 10 years. What makes you the exception?'; next = 'How do I grow money if I can\'t predict the market better than professionals?'; }
    else if (has(t, /property|real estate|immobilier|rent|loyer|flat|appart/)) { crit = 'Property can work, but your idea assumes prices keep rising and tenants keep paying. If both fail at once, you have a debt and no income. How much of that risk can you survive?'; next = 'How much loss can I survive, and does this plan stay under that limit?'; status = 'standing'; }
    else { [crit, next] = generic(); }
  } else if (st.topic === 'money') {
    if (has(t, /freelanc|skill|teach|tutor|cours|design|code|service|compétence/)) { crit = 'Selling a skill works without capital, so this survives my first test. But thousands already sell the same skill. Why would the first client pick you over someone with reviews?'; next = 'How do I get my first paying client without any reviews?'; status = 'standing'; }
    else if (has(t, /youtube|tiktok|influenc|instagram|content|contenu/)) { crit = 'Content can pay, but your guess skips time: most channels earn nothing for a year or more. Can you live that long on zero income? If not, the plan fails before it works.'; next = 'What can earn money this month while a slower project grows?'; }
    else { [crit, next] = generic(); }
  } else if (st.topic === 'quantum'&& st.branch === 'hs') {
    if (has(t, /split|both|two|half|deux|moitié|divise/)) { crit = 'If each particle split in two, we could catch half a particle at one slit. But every detector ever built finds a whole particle, never half. So what goes through the slits?'; next = 'A whole particle arrives, yet it acts as if it knew about both slits. How?'; }
    else if (has(t, /wave|onde|interfer/)) { crit = 'Waves explain the stripes well, so that part survives. But a wave spreads out, so why does each particle land as one single tiny dot instead of a smear across the screen?'; next = 'If it travels like a wave, why does it arrive like a particle?'; status = 'standing'; }
    else if (!st.usedHs) { st.usedHs = 1; crit = 'Your idea explains the stripes, but does it explain why each particle lands as one dot? An explanation has to cover both facts at once.'; next = 'What explains both the single dots and the stripes?'; }
    else { [crit, next] = generic(); }
  } else if (st.topic === 'quantum') {
    if (has(t, /knowledge|information|epistem|connaissance|our description|subjective/)) { crit = 'If the wave function is only our knowledge, how does it produce interference when one particle at a time goes through? Knowledge in a physicist\'s head can\'t push particles around.'; next = 'How can "mere knowledge" create a physical interference pattern?'; }
    else if (has(t, /real|physical|réel|physique|exists|existe/)) { crit = 'If it\'s real and it "collapses" when measured, you owe me a definition of measurement. A camera? A cat? A person? Wherever you draw that line, the line itself is easy to vary.'; next = 'If nothing special happens at measurement, what happens to the other outcomes?'; status = 'standing'; }
    else if (!st.usedAdv) { st.usedAdv = 1; crit = 'That reads as a description, not an explanation. What would the world look like if you were wrong?'; next = 'What experiment could tell the two views apart?'; }
    else { [crit, next] = generic(); }
  } else {
    [crit, next] = generic();
    if (userText.split(/\s+/).length > 25) status = 'standing';
  }
  ops.push({ op: 'add', ref: 'k1', type: 'criticism', text: crit.split(/(?<=[.?!])\s/)[0].slice(0, 140), parent: 'c1', author: 'ai' });
  ops.push({ op: 'add', ref: 'p1', type: 'problem', text: next, parent: 'k1', author: 'ai' });
  ops.push({ op: 'status', id: 'c1', status });
  reply = crit + (status === 'standing' ? ' Your idea survives for now. ' : ' ') + 'That gives you a sharper problem: ' + next;
  st.step++;
  return { reply, ops };
}
