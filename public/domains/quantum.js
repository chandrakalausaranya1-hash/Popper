// Domain file: Quantum mechanics without maths. The engine is domain-agnostic; swap this file to change domain.
// node.x/y are positions (0-100) for the graph picture. requires = prerequisite nodes.
// Each option: state 'known' | 'mis' (misconception, with a label) | 'unknown', and a reasoning style.
export default {
  id: 'quantum',
  title: 'Quantum mechanics, without the maths',
  fr: 'La mécanique quantique, sans les maths',
  styles: { analogy: 'Analogies', experiment: 'Experiments', formal: 'Formal / maths', intuition: 'Intuition' },
  background: {
    q: 'Before we start: where are you coming from?',
    options: [
      { text: 'High school, I\'ve only heard the word "quantum"', assume: [], style: 'intuition' },
      { text: 'I\'ve watched videos and read popular science', assume: [], style: 'analogy' },
      { text: 'I studied science at university', assume: ['wave', 'quanta'], check: 'quanta', style: 'experiment' },
      { text: 'I\'m comfortable with advanced maths and physics', assume: ['wave', 'quanta', 'atoms'], check: 'atoms', style: 'formal' },
    ],
  },
  nodes: [
    { id: 'wave', label: 'Waves interfere', x: 18, y: 12, requires: [] },
    { id: 'quanta', label: 'Light comes in packets', x: 62, y: 12, requires: [] },
    { id: 'atoms', label: 'Atoms have energy levels', x: 88, y: 36, requires: ['quanta'] },
    { id: 'duality', label: 'Wave-particle duality', x: 40, y: 34, requires: ['wave', 'quanta'] },
    { id: 'uncertainty', label: 'Uncertainty', x: 12, y: 58, requires: ['duality'] },
    { id: 'superposition', label: 'Superposition', x: 45, y: 58, requires: ['duality'] },
    { id: 'measurement', label: 'Measurement changes things', x: 28, y: 80, requires: ['superposition'] },
    { id: 'entanglement', label: 'Entanglement', x: 72, y: 72, requires: ['superposition'] },
    { id: 'probability', label: 'Outcomes are probabilities', x: 50, y: 94, requires: ['measurement'] },
    { id: 'interpretations', label: 'What is really going on?', x: 86, y: 92, requires: ['measurement', 'entanglement'] },
  ],
  items: {
    wave: { q: 'Two stones are dropped in a calm pond, a little apart. Where the ripples meet, what happens?', evidence: "the ripple tank", reality: "Real ripple tanks show it: a pattern of calm lines (cancelled) and big waves (added up). The ripples pass through each other unchanged.", newProblem: "The ripples didn't bounce back: they passed through each other and kept going. So what happens in the places where they overlap?", options: [
      { text: 'In some places the ripples add up and get bigger, in others they cancel out', state: 'known', style: 'experiment' },
      { text: 'It\'s like two people pushing a swing: in step it goes higher, out of step it stops', state: 'known', style: 'analogy' },
      { text: 'The ripples bounce off each other and go back', state: 'mis', mis: 'Waves bounce off each other', style: 'intuition' },
      { text: 'I\'m not sure', state: 'unknown', style: 'intuition' } ] },
    quanta: { q: 'You make a light dimmer and dimmer. A very sensitive detector is watching it. What does it see at the end?', evidence: "the clicking photon detector", reality: "Real photon detectors, with dim enough light, go click... click... click. Never a smooth fade: light arrives in packets.", newProblem: "The detector didn't see a smooth fade, it heard separate clicks. So what is light made of, when it gets very dim?", options: [
      { text: 'Single clicks: the light arrives in tiny separate packets', state: 'known', style: 'experiment' },
      { text: 'Energy is E = hf per photon, so it arrives in discrete amounts', state: 'known', style: 'formal' },
      { text: 'A smooth glow that just gets fainter and fainter', state: 'mis', mis: 'Light is a smooth continuous flow', style: 'intuition' },
      { text: 'I\'m not sure', state: 'unknown', style: 'intuition' } ] },
    atoms: { q: 'Heat some salt in a flame and look at the light through a prism. What do you see?', evidence: "the sharp lines of a flame test", reality: "Real flame tests show only a few sharp lines (sodium gives two yellow lines). No rainbow: electrons can't sit at any distance.", newProblem: "There was no rainbow, only a few sharp lines. So what does that say about where electrons can be in an atom?", options: [
      { text: 'Only a few sharp coloured lines, because electrons can only jump between fixed levels', state: 'known', style: 'experiment' },
      { text: 'Like a ladder: you can stand on rungs but never between them', state: 'known', style: 'analogy' },
      { text: 'A full rainbow, because electrons orbit like little planets at any distance', state: 'mis', mis: 'Electrons orbit like planets', style: 'intuition' },
      { text: 'I\'m not sure', state: 'unknown', style: 'intuition' } ] },
    duality: { q: 'Electrons are fired one at a time at a wall with two slits. Over hours, the dots on the screen form stripes. Why?', evidence: "the one-electron-at-a-time experiment", reality: "Real experiments (Tonomura, 1989) fire one electron at a time. Detectors always find whole electrons, never halves, yet the dots build stripes.", newProblem: "Detectors never find half an electron: every dot is a whole one. So how can single electrons, one at a time, still build up stripes?", options: [
      { text: 'Each electron travels like a wave through both slits and interferes with itself, but lands as one dot', state: 'known', style: 'experiment' },
      { text: 'Its wave function passes both slits; the squared amplitude gives the stripe pattern', state: 'known', style: 'formal' },
      { text: 'Each electron splits in two, and the halves meet again on the screen', state: 'mis', mis: 'Particles split in two', style: 'intuition' },
      { text: 'I\'m not sure', state: 'unknown', style: 'intuition' } ] },
    uncertainty: { q: 'Why can\'t we know exactly where an electron is AND how fast it moves?', evidence: "the limit that better instruments never remove", reality: "Even with perfect instruments the limit stays: squeezing the position spread always widens the momentum spread. It's built into waves, not into clumsy tools.", newProblem: "Better instruments don't remove the limit. So where does the uncertainty come from, if not from clumsy measuring?", options: [
      { text: 'Because it is wave-like: a wave pinned to one spot has no single speed, like a short sound has no clear pitch', state: 'known', style: 'analogy' },
      { text: 'Position and momentum don\'t commute: Δx·Δp ≥ ħ/2', state: 'known', style: 'formal' },
      { text: 'Because our instruments are too clumsy and bump into it', state: 'mis', mis: 'Uncertainty is just clumsy measuring', style: 'intuition' },
      { text: 'I\'m not sure', state: 'unknown', style: 'intuition' } ] },
    superposition: { q: 'Before anyone looks, where is the electron in the two-slit experiment?', evidence: "the stripes a hidden path could never make", reality: "If each electron secretly went through one slit, you'd get two plain bands. The stripes appear only if both paths are really there together.", newProblem: "If the electron secretly picked one slit, there would be no stripes, but there are. So where is the electron before anyone looks?", options: [
      { text: 'In a mix of "through the left" and "through the right" at once, not secretly in one of them', state: 'known', style: 'experiment' },
      { text: 'Like a chord: two notes sounding together, not one note we haven\'t heard yet', state: 'known', style: 'analogy' },
      { text: 'Definitely in one slit; we just don\'t know which yet', state: 'mis', mis: 'It secretly has a definite path', style: 'intuition' },
      { text: 'I\'m not sure', state: 'unknown', style: 'intuition' } ] },
    measurement: { q: 'You put a detector at the slits to see which one each electron goes through. What happens to the stripes?', evidence: "the which-path detector experiment", reality: "Real which-path experiments: the moment the path is recorded, the stripes vanish and you get two plain bands.", newProblem: "The stripes vanished as soon as the detector was switched on. So what does finding out the path do?", options: [
      { text: 'They disappear: you get two plain bands, because finding out the path destroys the mix', state: 'known', style: 'experiment' },
      { text: 'Measuring entangles the electron with the detector, so the interference terms vanish', state: 'known', style: 'formal' },
      { text: 'Nothing changes, the detector just tells us more', state: 'mis', mis: 'Looking changes nothing', style: 'intuition' },
      { text: 'I\'m not sure', state: 'unknown', style: 'intuition' } ] },
    probability: { q: 'You repeat the same measurement on identically prepared electrons. Do you always get the same result?', evidence: "identical electrons giving different results", reality: "Real labs prepare identical electrons and still get different results, in fixed proportions. No hidden detail has ever been found that predicts each one.", newProblem: "Identical electrons still give different results, and no hidden detail predicts them. So are the results set in advance?", options: [
      { text: 'No, only the odds are fixed, like a fair die, but not because we lack information', state: 'known', style: 'analogy' },
      { text: 'No: the Born rule gives each outcome a probability equal to the squared amplitude', state: 'known', style: 'formal' },
      { text: 'Yes, if we knew every hidden detail we could predict every result', state: 'mis', mis: 'Randomness is only our ignorance', style: 'intuition' },
      { text: 'I\'m not sure', state: 'unknown', style: 'intuition' } ] },
    entanglement: { q: 'Two entangled particles fly to opposite ends of the galaxy. You measure one. Can you use this to send a message to the other side instantly?', evidence: "the random results on each side", reality: "Each side alone sees a 50/50 random list. Only when the two lists are compared, by ordinary slower-than-light messages, does the link appear.", newProblem: "Each side alone only sees random results, so nothing readable arrives. So can entanglement carry a message?", options: [
      { text: 'No: the results are linked, but each side alone just sees random results, so no message gets through', state: 'known', style: 'experiment' },
      { text: 'Like two gloves in separate boxes: opening one tells you about the other, though the real story is stranger', state: 'known', style: 'analogy' },
      { text: 'Yes, measuring one instantly sends a signal to the other', state: 'mis', mis: 'Entanglement sends signals faster than light', style: 'intuition' },
      { text: 'I\'m not sure', state: 'unknown', style: 'intuition' } ] },
    interpretations: { q: 'Physicists agree on the predictions. What do they still argue about?', evidence: "the rival interpretations still debated today", reality: "Physicists still publish rival interpretations (collapse, many worlds, pilot waves) that predict the same results. The debate is about what is real.", newProblem: "The predictions are settled, but the rival interpretations are still debated today. So what exactly is still open?", options: [
      { text: 'What reality is like: does the wave "collapse", or do all outcomes happen in branching worlds?', state: 'known', style: 'intuition' },
      { text: 'Whether the wave function is a real physical thing or just our knowledge', state: 'known', style: 'formal' },
      { text: 'Nothing, quantum mechanics is fully understood now', state: 'mis', mis: 'There is nothing left to explain', style: 'intuition' },
      { text: 'I\'m not sure', state: 'unknown', style: 'intuition' } ] },
  },
  // (E) Matching weights for this domain. Peers: map = same knowledge states, frontier = same next concepts,
  // style = same way of reasoning, path = same first steps, sharedMis = per conjecture you both still hold.
  // v6: journey = per conjecture you both held and both revised after the same evidence. Frontier counts above style.
  matching: {
    peer: { map: 0.2, frontier: 0.3, journey: 0.2, sharedMis: 0.15, style: 0.1, path: 0.05 },
    guide: { covers: 0.55, style: 0.45 },
  },
  // (D) One question about how you reason, separate from what you know. Counts 3x a single answer.
  styleQuestion: { label: 'How you think', weight: 3,
    q: 'Last one, not about quantum. You want to understand why a moving bicycle stays upright. What do you do first?', options: [
      { text: 'Ride one and try steering, leaning and letting go to see what happens', style: 'experiment' },
      { text: 'Compare it to something I know, like a spinning top that won\'t fall over', style: 'analogy' },
      { text: 'Look up the physics: angular momentum, steering geometry, the equations', style: 'formal' },
      { text: 'Picture it in my head until it feels obvious', style: 'intuition' } ] },
  // (A, v6) Counterexample probes for key concepts: a case that breaks shallow understanding.
  // A concept only counts as known when your answer also survives its counterexample.
  probes: {
    duality: { evidence: "the dim-light photon experiment", reality: "Real dim-light experiments: each photon lands as one dot, and the dots still build stripes. Same behaviour as electrons: one kind of thing, both wave-like and lumpy.", q: 'Shine very dim light at a photo plate: it arrives as single dots, one at a time. Yet after an hour the dots form a stripe pattern. So is light a wave or a particle?', options: [
      { text: 'Neither alone: it is detected in lumps like a particle, but spreads and interferes like a wave', state: 'known', style: 'experiment' },
      { text: 'Like a rumour: it travels as something spread out, but each person hears it at one moment', state: 'known', style: 'analogy' },
      { text: 'Two kinds of light: some of it is waves, some of it is particles', state: 'mis', mis: 'There are two kinds of light', style: 'intuition' },
      { text: 'I\'m not sure', state: 'unknown', style: 'intuition' } ] },
    superposition: { evidence: "amplitudes that cancel out", reality: "A hidden heads-or-tails can't cancel itself out, but quantum amplitudes do: that cancellation is exactly the stripe pattern.", q: 'A coin is spinning on the table. Someone says "a qubit in superposition is just like that coin: really heads or tails, we just haven\'t looked". Are they right?', options: [
      { text: 'No: interference experiments show both options are really there together, not one hidden answer', state: 'known', style: 'experiment' },
      { text: 'No: the state is a sum a|0⟩ + b|1⟩, and the amplitudes can cancel, which a hidden answer can\'t do', state: 'known', style: 'formal' },
      { text: 'Yes: it is already heads or tails, we just don\'t know which', state: 'mis', mis: 'It secretly has a definite path', style: 'intuition' },
      { text: 'I\'m not sure', state: 'unknown', style: 'intuition' } ] },
    measurement: { evidence: "the recording nobody reads", reality: "Real experiments: the stripes stay gone whether or not anyone ever reads the record. Recording the path is enough.", q: 'The detector at the slits records the path, but nobody ever reads the recording. Do the stripes come back?', options: [
      { text: 'No: what matters is that the path was recorded somewhere, not that a person looked', state: 'known', style: 'experiment' },
      { text: 'Like a footprint in sand: the trace exists whether or not anyone comes to see it', state: 'known', style: 'analogy' },
      { text: 'Yes: until a conscious person looks, nothing has really been measured', state: 'mis', mis: 'A conscious observer is needed', style: 'intuition' },
      { text: 'I\'m not sure', state: 'unknown', style: 'intuition' } ] },
    entanglement: { evidence: "Bell tests", reality: "Bell tests (Aspect 1982, Nobel 2022) show correlations stronger than any pre-set answers can produce.", q: 'Someone says: "Entangled particles are just like two gloves: the answers were fixed when they were made." What do experiments say?', options: [
      { text: 'Bell tests rule that out: the results agree more often than any pre-set answers could allow', state: 'known', style: 'experiment' },
      { text: 'Pre-set answers obey Bell\'s inequality; measured correlations break it (up to 2√2 instead of 2)', state: 'known', style: 'formal' },
      { text: 'They\'re right: it\'s just like the gloves, the answers were set from the start', state: 'mis', mis: 'Entanglement is just pre-set answers', style: 'intuition' },
      { text: 'I\'m not sure', state: 'unknown', style: 'intuition' } ] },
  },
  // Sample profiles so matching works in the demo. role: learner | guide. Clearly labelled as samples in the UI.
  samples: [
    { name: 'Léa, 16', role: 'learner', states: { wave: 'known', quanta: 'known', duality: 'mis' }, mis: ['Particles split in two'], styles: { analogy: 3, intuition: 1 }, path: ['wave', 'quanta', 'duality'] },
    { name: 'Hugo, 17', role: 'learner', states: { wave: 'known', quanta: 'mis' }, mis: ['Light is a smooth continuous flow'], styles: { intuition: 2 }, path: ['wave', 'quanta'] },
    { name: 'Inès, 19', role: 'learner', revised: ['Particles split in two'], states: { wave: 'known', quanta: 'known', atoms: 'known', duality: 'learned', superposition: 'mis', uncertainty: 'known' }, mis: ['It secretly has a definite path'], styles: { experiment: 4, analogy: 1 }, path: ['wave', 'quanta', 'atoms', 'duality', 'uncertainty', 'superposition'] },
    { name: 'Malik, 24', role: 'learner', revised: ['It secretly has a definite path'], states: { wave: 'known', quanta: 'known', duality: 'known', superposition: 'learned', uncertainty: 'mis', measurement: 'known', entanglement: 'mis' }, mis: ['Uncertainty is just clumsy measuring', 'Entanglement sends signals faster than light'], styles: { analogy: 4, intuition: 2 }, path: ['wave', 'quanta', 'duality', 'uncertainty', 'superposition', 'measurement', 'entanglement'] },
    { name: 'Zoé, 15', role: 'learner', states: { wave: 'unknown', quanta: 'known' }, mis: [], styles: { experiment: 1, intuition: 1 }, path: ['wave', 'quanta'] },
    { name: 'Noah, 16', role: 'learner', states: { wave: 'known', quanta: 'known', duality: 'known', superposition: 'mis', uncertainty: 'mis' }, mis: ['It secretly has a definite path', 'Uncertainty is just clumsy measuring'], styles: { intuition: 3, analogy: 1 }, path: ['wave', 'quanta', 'duality', 'uncertainty', 'superposition'] },
    { name: 'Camille, 17', role: 'learner', revised: ['Particles split in two'], states: { wave: 'known', quanta: 'known', atoms: 'mis', duality: 'learned', superposition: 'known', uncertainty: 'known', measurement: 'mis' }, mis: ['Electrons orbit like planets', 'Looking changes nothing'], styles: { analogy: 5 }, path: ['wave', 'quanta', 'atoms', 'duality', 'uncertainty', 'superposition', 'measurement'] },
    { name: 'Sami, 18', role: 'learner', states: { wave: 'mis' }, mis: ['Waves bounce off each other'], styles: { intuition: 2 }, path: ['wave'] },
    { name: 'Jade, 21', role: 'learner', revised: ['Uncertainty is just clumsy measuring'], states: { wave: 'assumed', quanta: 'assumed', atoms: 'known', duality: 'known', uncertainty: 'learned', superposition: 'known', measurement: 'known', entanglement: 'mis', probability: 'known' }, mis: ['Entanglement sends signals faster than light'], styles: { experiment: 5, formal: 2 }, path: ['atoms', 'duality', 'uncertainty', 'superposition', 'measurement', 'entanglement', 'probability'] },
    { name: 'Lucas, 16', role: 'learner', states: { wave: 'known', quanta: 'known', duality: 'mis' }, mis: ['Particles split in two'], styles: { intuition: 2, experiment: 1 }, path: ['wave', 'quanta', 'duality'] },
    { name: 'Emma, 20', role: 'learner', revised: ['Light is a smooth continuous flow'], states: { wave: 'known', quanta: 'learned', atoms: 'known', duality: 'known', superposition: 'unknown', uncertainty: 'known' }, mis: [], styles: { experiment: 3, analogy: 2 }, path: ['wave', 'quanta', 'atoms', 'duality', 'uncertainty', 'superposition'] },
    { name: 'Adam, 15', role: 'learner', states: { wave: 'known', quanta: 'unknown' }, mis: [], styles: { analogy: 1 }, path: ['wave', 'quanta'] },
    { name: 'Chloé, 23', role: 'learner', revised: ['Looking changes nothing'], states: { wave: 'assumed', quanta: 'assumed', atoms: 'assumed', duality: 'known', uncertainty: 'known', superposition: 'known', measurement: 'learned', entanglement: 'known', probability: 'mis' }, mis: ['Randomness is only our ignorance'], styles: { formal: 5 }, path: ['duality', 'uncertainty', 'superposition', 'measurement', 'entanglement', 'probability'] },
    { name: 'Claire Dubois', role: 'guide', bio: 'High-school physics teacher, Lille', states: 'all', styles: { analogy: 5, experiment: 3 }, path: [] },
    { name: 'Dr. Karim Haddad', role: 'guide', bio: 'Quantum optics researcher', states: 'all', styles: { experiment: 6, formal: 2 }, path: [] },
    { name: 'Dr. Elena Rossi', role: 'guide', bio: 'Philosopher of physics', states: 'all', styles: { intuition: 4, formal: 3 }, path: [] },
    { name: 'Yanis Ait', role: 'guide', bio: 'Engineering student, tutors on weekends', states: { wave: 'known', quanta: 'known', atoms: 'known', duality: 'known', uncertainty: 'known', superposition: 'known', measurement: 'known' }, styles: { formal: 5, experiment: 1 }, path: [] },
  ],
};
