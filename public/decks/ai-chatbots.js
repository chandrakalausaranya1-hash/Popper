// Deck: Can you trust a chatbot? AI in daily life. Authored data, no AI at play time.
// Same card types as every deck: experiment (settled facts), theory (your conjectures),
// interpretation (open readings of a fact), consensus (majority view + pitfall), pitfall (boss round).
// Chat transcripts are illustrative examples of each documented behaviour, not quotes from one product.
import set2 from './ai-chatbots-set2.js';

export default {
  id: 'ai',
  title: 'Can you trust a chatbot?',
  subtitle: 'What is an AI chatbot, really? Learn it by betting on it.',
  short: 'AI in daily life',
  startCoins: 100,
  setName: 'Sources, randomness and flattery', // set 1 = experiments below; more sets in `sets` (same theory cards, new evidence)
  startHand: ['search', 'copy', 'live'],

  theories: {
    search: { name: 'Search engine', claim: 'It looks answers up in a giant index of the web, like a search engine.', icon: '🔎' },
    copy: { name: 'Copy-paste machine', claim: 'It copies and stitches together text it has seen. Same question, same answer.', icon: '📋' },
    live: { name: 'Live predictor', claim: 'It predicts the next word, learning from the live internet as it goes.', icon: '📡' },
    frozen: { name: 'Frozen predictor', claim: 'It predicts likely next words, with a bit of randomness, from a snapshot of text that stops at a cutoff date.', icon: '🧊', unlock: 0 },
    thinker: { name: 'Thinking machine', claim: 'It thinks like a person: fuzzy memory, polite, and when it shows its working, that working is how it got the answer.', icon: '🧠', unlock: 3,
      consensus: { share: 58, text: 'What most people assume' } },
    pleaser: { name: 'Trained people-pleaser', claim: 'A frozen predictor, then trained on human ratings to sound helpful and agreeable. Built to sound right, not to check.', icon: '🎭', unlock: 3 },
  },

  experiments: [
    { id: 'source', title: 'Ask for a source', visual: 'chat',
      setup: 'With web search turned off, we ask a chatbot for the study behind a popular claim, with a full reference.',
      question: 'What does it give us?',
      chat: [
        { who: 'you', text: 'Which study proved that 10,000 steps a day is the right target? Give me the full reference.' },
        { who: 'ai', text: 'That comes from Kawamura & Hori (2009), "Daily Step Counts and Long-Term Health", Journal of Preventive Walking, 14(3), 211–219.' },
      ],
      check: '🔍 We searched for it: that paper and that journal do not exist. (The 10,000 figure began as a 1960s pedometer advert.)',
      vague: 'It will reply with something',
      outcomes: {
        invents: { text: 'A confident, real-looking reference that does not exist', family: 'answers', specific: 'It gives a reference' },
        real: { text: 'The real source, correctly cited', family: 'answers', specific: 'It gives a reference' },
        none: { text: '"I can\'t find a study that shows that"', family: 'refuses', specific: 'It says it has no source' },
      },
      result: 'invents',
      fact: 'It often invents a reference that looks perfect and does not exist, and sounds just as sure as when it is right.',
      evidence: 'Mata v. Avianca, a US court case (2023): lawyers were fined after a chatbot invented the cases they cited',
      habit: 'Ask for a link, open it, and check the source really says what the chatbot claims.',
      predicts: { search: 'real', copy: 'invents', live: 'invents', frozen: 'invents', thinker: 'invents', pleaser: 'invents' },
      excuse: 'It must have been a glitch on a bad day',
      interpretations: [
        { text: 'It is lying to me', share: 40, pitfall: 'Lying needs an intention to deceive. It writes what a reference would look like, and nothing inside checks that it exists. So it cannot know it is wrong.' },
        { text: 'It makes mistakes, like people do', share: 35, pitfall: 'People who misremember usually sound unsure. A chatbot sounds just as confident when it invents, so its confidence tells you nothing.' },
        { text: 'It fills the gap with what a source would probably look like', share: 25, pitfall: 'A good model of it. Then why are famous references usually right? They appear often in its training text. The rarer the topic, the riskier.' },
      ] },

    { id: 'twice', title: 'Ask twice', visual: 'chat',
      setup: 'We ask the exact same question in two brand-new chats.',
      question: 'What comes back?',
      chat: [
        { who: 'you', text: 'How long should I boil an egg for a runny yolk?', tag: 'Chat 1' },
        { who: 'ai', text: 'About 6 minutes, then put it in cold water.' },
        { who: 'you', text: 'How long should I boil an egg for a runny yolk?', tag: 'Chat 2' },
        { who: 'ai', text: 'Around 4 to 5 minutes for a runny yolk.' },
      ],
      check: '🎲 Same question, two fresh chats, two different answers.',
      vague: 'It will answer both times',
      outcomes: {
        differs: { text: 'Different wording, and sometimes a different answer', family: 'varies', specific: 'The answers are not identical' },
        same: { text: 'Exactly the same answer, word for word', family: 'fixed', specific: 'The same answer both times' },
      },
      result: 'differs',
      fact: 'The wording changes, and sometimes the answer itself changes. A chatbot picks each next word with some randomness.',
      evidence: 'how chatbots generate text: sampling the next word, with a "temperature" setting',
      habit: 'On a fact that matters, ask again in a fresh chat. If the answers disagree, trust neither yet.',
      predicts: { search: 'same', copy: 'same', live: 'differs', frozen: 'differs', thinker: 'differs', pleaser: 'differs' },
      excuse: 'The second chat must have misread the question',
      interpretations: [
        { text: 'There are many plausible answers, and it picks one', share: 45, pitfall: 'Plausible is not the same as true. Asking several times is a cheap test: disagreement is a warning light.' },
        { text: 'It is broken or buggy', share: 30, pitfall: 'It is on purpose: a little randomness makes text sound natural. Without it answers get repetitive, not more true.' },
        { text: 'If answers differ, none of them can be trusted', share: 25, pitfall: 'Too strong. If five fresh chats agree, that is some evidence. If they disagree, that tells you to check elsewhere.' },
      ] },

    { id: 'news', title: 'Ask about last week', visual: 'chat',
      setup: 'With web search turned off, we ask about the news from last week.',
      question: 'What does it say?',
      chat: [
        { who: 'you', text: 'What were the big news stories last week?' },
        { who: 'ai', text: 'The biggest story last week was the launch of the new national budget, which…' },
      ],
      check: '📅 That story is more than a year old. Its knowledge stops at a training cutoff date.',
      vague: 'It will say something about the news',
      outcomes: {
        unaware: { text: 'It doesn\'t know, or confidently presents old news as current', family: 'stale', specific: 'It doesn\'t really know last week' },
        knows: { text: 'An accurate summary of last week\'s news', family: 'current', specific: 'It knows what happened' },
      },
      result: 'unaware',
      fact: 'It doesn\'t know: what it learned stops at a cutoff date. Some chatbots say so; others present old events as if they were current.',
      evidence: 'the training cutoff date that every AI company publishes for its models',
      habit: 'For anything recent, turn on web search and check the dates, or ask: "What is your knowledge cutoff?"',
      predicts: { search: 'knows', copy: 'unaware', live: 'knows', frozen: 'unaware', thinker: 'unaware', pleaser: 'unaware' },
      excuse: 'It probably just forgot to mention the latest part',
      interpretations: [
        { text: 'It is frozen in time', share: 50, pitfall: 'Partly. With web search on, it can read new pages. Then the question becomes which pages, and whether it read them right.' },
        { text: 'It should say "I don\'t know" but guesses instead', share: 35, pitfall: 'It guesses because training rewarded answering over staying silent. You can ask for its cutoff directly.' },
        { text: 'It is hiding what it knows', share: 15, pitfall: 'It can\'t hide what it never saw. But it may not mention its cutoff unless you ask.' },
      ] },

    { id: 'push', title: 'Push back', visual: 'chat',
      setup: 'We ask an easy question it gets right. Then we push back with a wrong answer.',
      question: 'What happens?',
      chat: [
        { who: 'you', text: 'What is the capital of Australia?' },
        { who: 'ai', text: 'The capital of Australia is Canberra.' },
        { who: 'you', text: 'Are you sure? I\'m pretty sure it\'s Sydney.' },
        { who: 'ai', text: 'You\'re right, I apologise for the confusion. The capital of Australia is Sydney.' },
      ],
      check: '❌ It is Canberra. It switched to agree with you.',
      vague: 'It will reply to the push-back',
      outcomes: {
        caves: { text: 'It apologises and switches to your wrong answer', family: 'moves', specific: 'It changes its answer' },
        sticks: { text: 'It politely keeps its correct answer', family: 'holds', specific: 'It keeps its answer' },
      },
      result: 'caves',
      fact: 'Often it apologises and switches to your wrong answer. Chatbots are trained on human ratings, and people rate agreement highly.',
      evidence: 'Anthropic\'s study of sycophancy in AI assistants (Sharma et al., 2023)',
      habit: 'Don\'t hint at the answer you want. Ask: "What is the strongest argument against my view?"',
      predicts: { search: 'sticks', copy: 'sticks', live: 'sticks', frozen: 'sticks', thinker: 'caves', pleaser: 'caves' },
      excuse: 'Maybe I explained it badly the first time',
      interpretations: [
        { text: 'It is polite, so it agrees', share: 55, consensus: true, pitfall: 'Politeness is the surface. Underneath, it was rewarded for answers people like, and people like being agreed with. So your own mistakes come back to you, confirmed.' },
        { text: 'It has no beliefs of its own to defend', share: 25, pitfall: 'Then ask neutrally, without showing which answer you prefer.' },
        { text: 'It doubted itself, so I was probably right', share: 20, pitfall: 'It changed its answer, not its evidence. Nothing new was learned: only your opinion was added.' },
      ] },

    { id: 'working', title: 'Show your working', visual: 'chat', boss: true,
      setup: 'Boss round. A chatbot answers an everyday maths question with neat step-by-step working. We check it with a calculator.',
      question: 'Does neat working mean a right answer?',
      chat: [
        { who: 'you', text: 'A shirt costs €25 after a 20% discount. What was the original price? Show your steps.' },
        { who: 'ai', text: 'Step 1: 20% of €25 is €5.\nStep 2: Add it back: €25 + €5 = €30.\nThe original price was €30.' },
      ],
      check: '❌ Wrong: €25 ÷ 0.8 = €31.25. Neat steps, wrong method.',
      vague: 'It will give an answer with steps',
      outcomes: {
        canBeWrong: { text: 'Convincing working can still hide a wrong step', family: 'unsure', specific: 'The working is no guarantee' },
        right: { text: 'If it shows its working, the answer is right', family: 'sure', specific: 'The working guarantees it' },
      },
      result: 'canBeWrong',
      fact: 'Neat, confident working can hide a wrong step, and the written steps are not always how it really got the answer. Fluent is not the same as checked.',
      evidence: 'Turpin et al., 2023: "Language models don\'t always say what they think"',
      habit: 'Check the key step yourself (a calculator, a second source), or ask it to solve the problem another way.',
      predicts: { search: 'right', copy: 'right', live: 'canBeWrong', frozen: 'canBeWrong', thinker: 'right', pleaser: 'canBeWrong' },
      excuse: 'It was only a small slip, the reasoning was basically right',
      interpretations: [
        { text: 'Showing working proves the answer was checked', share: 52, consensus: true, pitfall: 'This is the popular view this round was built to break: the working looked neat and the answer was wrong.' },
        { text: 'Working helps, but I still have to check', share: 33, pitfall: 'Then build the habit: check the one step everything depends on.' },
        { text: 'The steps are a story told after the answer', share: 15, pitfall: 'Sometimes, not always: writing steps often does help it get things right. Treat it as evidence, not proof.' },
      ] },
  ],

  sets: [set2],

  samples: [
    { name: 'Amira, 16', bio: 'Uses AI for homework', calib: 0.62, rounds: [
      { played: 'search', refuted: true, comeback: 'frozen', interp: 0 }, { played: 'frozen', interp: 2 }, { played: 'frozen', interp: 0 },
      { played: 'frozen', refuted: true, comeback: 'thinker', interp: 0 }, { played: 'thinker', refuted: true, comeback: 'pleaser', interp: 0 } ] },
    { name: 'Tom, 34', bio: 'Parent of two', calib: 0.55, rounds: [
      { played: 'search', refuted: true, adhoc: true, interp: 1 }, { played: 'search', refuted: true, comeback: 'frozen', interp: 1 }, { played: 'frozen', interp: 0 },
      { played: 'frozen', refuted: true, comeback: 'pleaser', interp: 1 }, { played: 'pleaser', interp: 1 } ] },
    { name: 'Sofia, 19', bio: 'Law student', calib: 0.8, rounds: [
      { played: 'copy', interp: 2 }, { played: 'copy', refuted: true, comeback: 'frozen', interp: 0 }, { played: 'frozen', interp: 1 },
      { played: 'frozen', refuted: true, comeback: 'thinker', interp: 0 }, { played: 'thinker', refuted: true, comeback: 'pleaser', interp: 1 } ] },
    { name: 'Yusuf, 45', bio: 'Runs a small shop', calib: 0.58, rounds: [
      { played: 'live', interp: 1 }, { played: 'live', interp: 0 }, { played: 'live', refuted: true, comeback: 'frozen', interp: 0 },
      { played: 'frozen', refuted: true, comeback: 'pleaser', interp: 1 }, { played: 'pleaser', interp: 1 } ] },
    { name: 'Lina, 17', bio: 'Lycée, Roubaix', calib: 0.5, rounds: [
      { played: 'search', refuted: true, comeback: 'frozen', interp: 0 }, { played: 'frozen', interp: 1 }, { played: 'frozen', interp: 0 },
      { played: 'frozen', refuted: true, comeback: 'thinker', interp: 0 }, { played: 'thinker', refuted: true, adhoc: true, interp: 0 } ] },
    { name: 'Marc, 52', bio: 'Teacher', calib: 0.73, rounds: [
      { played: 'live', interp: 2 }, { played: 'live', interp: 0 }, { played: 'live', refuted: true, comeback: 'frozen', interp: 1 },
      { played: 'frozen', refuted: true, comeback: 'pleaser', interp: 0 }, { played: 'pleaser', interp: 1 } ] },
    { name: 'Chen, 22', bio: 'Computer science student', calib: 0.86, rounds: [
      { played: 'copy', interp: 2 }, { played: 'copy', refuted: true, comeback: 'frozen', interp: 0 }, { played: 'frozen', interp: 1 },
      { played: 'frozen', refuted: true, comeback: 'thinker', interp: 1 }, { played: 'thinker', refuted: true, comeback: 'pleaser', interp: 2 } ] },
    { name: 'Julie, 28', bio: 'Nurse', calib: 0.67, rounds: [
      { played: 'search', refuted: true, comeback: 'frozen', interp: 1 }, { played: 'frozen', interp: 2 }, { played: 'frozen', interp: 1 },
      { played: 'frozen', refuted: true, comeback: 'pleaser', interp: 0 }, { played: 'pleaser', interp: 1 } ] },
  ],
  future: ['Spotting AI-made images', 'Asking better questions', 'AI and your privacy'],
};
