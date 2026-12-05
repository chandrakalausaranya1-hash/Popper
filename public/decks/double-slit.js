// Deck: The double slit. Authored data, no AI at play time. (An LLM can draft decks offline; people review them.)
// Card types:
//   experiment     settled facts. They decide bets and refute theories. Nobody argues with them.
//   theory         your conjectures. Each one predicts an outcome for every experiment.
//   interpretation open, rival explanations of the same fact. No winner; raw material for better conjectures.
//   consensus      what most people believe (badge + share), always shown with its pitfall.
//   pitfall        a case built to break a shallow or popular view. The last experiment is the boss round.
import set2 from './double-slit-set2.js';

export default {
  id: 'double-slit',
  title: 'The double slit',
  subtitle: 'What is an electron, really?',
  short: 'Quantum mechanics',
  startCoins: 100,
  setName: 'Electrons, one at a time', // set 1 = experiments below; more sets in `sets` (same theory cards, new evidence)
  startHand: ['ball', 'ripple', 'split'],

  theories: {
    ball: { name: 'Tiny balls', claim: 'Electrons are tiny marbles flying in straight lines.', icon: '●' },
    ripple: { name: 'Ripples', claim: 'Electrons are spread-out waves, like ripples on a pond.', icon: '≈' },
    split: { name: 'Splitters', claim: 'Each electron splits in two at the slits, and the halves meet again on the screen.', icon: '◐' },
    wavelump: { name: 'Wave-lump', claim: 'An electron travels like a wave through both slits, but always lands as one whole dot.', icon: '◉', unlock: 0 },
    observer: { name: 'The observer', claim: 'Electrons behave like waves until a conscious mind looks. Looking makes them pick a slit.', icon: '👁', unlock: 3,
      consensus: { share: 64, text: 'The most popular explanation online' } },
    record: { name: 'Which-path record', claim: 'Wave-lump, plus: once the path is recorded anywhere, the two paths can no longer mix.', icon: '⎘', unlock: 3 },
  },

  experiments: [
    { id: 'beam', title: 'A beam of electrons', visual: 'stripes', speed: 'fast',
      setup: 'We fire a strong beam of electrons at a wall with two thin slits. A screen behind it glows where electrons land.',
      question: 'What appears on the screen?',
      vague: 'Something will show up on the screen',
      outcomes: {
        stripes: { text: 'Many stripes, brightest in the centre', family: 'pattern', specific: 'A pattern of several bands' },
        twoBands: { text: 'Two bright bands, one behind each slit', family: 'bands', specific: 'Bands roughly behind the slits' },
      },
      result: 'stripes',
      fact: 'Many stripes, not two bands. Two openings make a pattern that one opening never makes.',
      evidence: 'Jönsson\'s electron double slit, 1961',
      predicts: { ball: 'twoBands', ripple: 'stripes', split: 'stripes', wavelump: 'stripes', observer: 'stripes', record: 'stripes' },
      excuse: 'The beam must have been misaligned',
      interpretations: [
        { text: 'Electrons are waves', share: 48, pitfall: 'A wave spreads out. Does a single electron spread out too? Experiment 2 asks exactly that.' },
        { text: 'Electrons bump into each other and make the pattern', share: 31, pitfall: 'Then sending them one at a time should kill the stripes. Experiment 3 does that.' },
        { text: 'The edges of the slits bend them', share: 21, pitfall: 'Cover one slit and the stripes vanish, though its edges are still there.' },
      ] },

    { id: 'single', title: 'One electron', visual: 'dots', speed: 'single',
      setup: 'We turn the beam down until only one electron is in flight at a time. Watch a single electron arrive.',
      question: 'What does the screen record for one electron?',
      vague: 'The screen will register something',
      outcomes: {
        dot: { text: 'One small dot, a whole electron in one place', family: 'lumps', specific: 'It arrives as a lump, in one place' },
        smear: { text: 'A faint smear across the whole screen', family: 'spread', specific: 'It arrives spread out' },
      },
      result: 'dot',
      fact: 'Every electron lands as one whole dot. Never a smear, never half an electron.',
      evidence: 'single-electron detectors',
      predicts: { ball: 'dot', ripple: 'smear', split: 'dot', wavelump: 'dot', observer: 'dot', record: 'dot' },
      excuse: 'The screen is too slow to see the smear',
      interpretations: [
        { text: 'Electrons are particles after all', share: 57, pitfall: 'Then where did the stripes in experiment 1 come from?' },
        { text: 'A spread-out wave "collapses" to one point when it hits', share: 28, pitfall: 'What counts as hitting? Nobody agrees what triggers a collapse.' },
        { text: 'A real particle, guided by a real wave (pilot wave)', share: 15, pitfall: 'It works, but the guiding wave must react instantly to changes far away.' },
      ] },

    { id: 'hour', title: 'One at a time, for an hour', visual: 'stripes', speed: 'build',
      setup: 'Same setup: one electron at a time, so no two can ever meet. We let it run for an hour.',
      question: 'What builds up on the screen?',
      vague: 'Some pattern will build up',
      outcomes: {
        dotStripes: { text: 'Dot by dot, the same stripes build up', family: 'stripes', specific: 'Stripes appear' },
        smoothStripes: { text: 'A smooth glow forms the stripes, no dots', family: 'stripes', specific: 'Stripes appear' },
        dotBands: { text: 'Dot by dot, two plain bands build up', family: 'bands', specific: 'Two bands, no stripes' },
      },
      result: 'dotStripes',
      fact: 'Dot by dot, the stripes build up. Each electron lands in one place, yet together they make the wave pattern.',
      evidence: 'Tonomura\'s one-electron-at-a-time experiment, 1989',
      predicts: { ball: 'dotBands', ripple: 'smoothStripes', split: 'dotStripes', wavelump: 'dotStripes', observer: 'dotStripes', record: 'dotStripes' },
      excuse: 'Electrons must still be talking to each other somehow',
      interpretations: [
        { text: 'Each electron goes through both slits', share: 52, pitfall: 'Then why does it always land in exactly one place?' },
        { text: 'Only the odds are real: don\'t ask where it is between shots', share: 30, pitfall: 'It predicts perfectly, but refuses to say what happens. Is that an explanation?' },
        { text: 'Every path happens, and the paths interfere (many worlds)', share: 18, pitfall: 'It means all outcomes happen, in branches we never see.' },
      ] },

    { id: 'detector', title: 'Catch it in the act', visual: 'bands', speed: 'build', prop: 'eye',
      setup: 'We put a detector at the slits that tells us which slit each electron goes through. Someone watches the readout.',
      question: 'What happens?',
      vague: 'The detector will change something, or not',
      outcomes: {
        wholeNoStripes: { text: 'Each electron is caught whole at one slit, and the stripes vanish', family: 'noStripes', specific: 'The stripes disappear' },
        halvesStripes: { text: 'Half an electron is caught at each slit, and the stripes stay', family: 'stripes', specific: 'The stripes stay' },
        wholeStripes: { text: 'Each electron is caught whole at one slit, and the stripes stay', family: 'stripes', specific: 'The stripes stay' },
      },
      result: 'wholeNoStripes',
      fact: 'The detector always finds a whole electron at one slit, and the stripes vanish: two plain bands.',
      evidence: 'which-path experiments (done with photons and atoms)',
      predicts: { ball: 'wholeNoStripes', ripple: 'halvesStripes', split: 'halvesStripes', wavelump: 'wholeStripes', observer: 'wholeNoStripes', record: 'wholeNoStripes' },
      excuse: 'The detector was faulty',
      interpretations: [
        { text: 'Looking disturbs the electron', share: 64, consensus: true, pitfall: 'Partly right, but misleading: even a gentle detector that barely touches it kills the stripes. It is the information, not the bump.' },
        { text: 'Recording the path destroys the mix of both paths', share: 24, pitfall: 'Then what exactly counts as a record?' },
        { text: 'The detector just breaks the experiment', share: 12, pitfall: 'A detector that is switched on but records no path leaves the stripes alone.' },
      ] },

    { id: 'unread', title: 'Nobody looks', visual: 'bands', speed: 'build', prop: 'tape', boss: true,
      setup: 'Boss round. The detector records every path onto a hard drive, but nobody ever reads it. The screen is in a sealed room.',
      question: 'What builds up on the screen?',
      vague: 'Something will be on the screen',
      outcomes: {
        noStripes: { text: 'Still two plain bands, even though nobody looked', family: 'noStripes', specific: 'No stripes' },
        stripesBack: { text: 'The stripes come back, because nobody looked', family: 'stripes', specific: 'Stripes' },
      },
      result: 'noStripes',
      fact: 'Still two plain bands. A record is enough: no mind has to look.',
      evidence: 'the unread which-path record',
      predicts: { ball: 'noStripes', ripple: 'stripesBack', split: 'stripesBack', wavelump: 'stripesBack', observer: 'stripesBack', record: 'noStripes' },
      excuse: 'Someone must have peeked at the record',
      interpretations: [
        { text: 'The record exists in the world, and that is enough', share: 61, pitfall: 'Then "measurement" happens all the time, everywhere. Where is the line?' },
        { text: 'Everything branches: each record splits the world', share: 19, pitfall: 'No experiment yet tells this apart from the others.' },
        { text: 'A conscious mind is still needed, somehow', share: 20, pitfall: 'This is the popular view this experiment was built to break: nobody looked, and the stripes stayed gone.' },
      ] },
  ],

  // Sample players so "Thinkers like you" works in the demo. Clearly labelled as samples.
  // journey: per experiment, the theory they backed, whether it was refuted, their comeback card, ad hoc, interpretation index.
  sets: [set2],

  samples: [
    { name: 'Léa, 16', bio: 'Lycée, Lille', calib: 0.71, rounds: [
      { played: 'ball', refuted: true, comeback: 'wavelump', interp: 0 }, { played: 'wavelump', interp: 1 }, { played: 'wavelump', interp: 0 },
      { played: 'wavelump', refuted: true, comeback: 'observer', interp: 0 }, { played: 'observer', refuted: true, comeback: 'record', interp: 0 } ] },
    { name: 'Hugo, 17', bio: 'Loves experiments', calib: 0.58, rounds: [
      { played: 'ball', refuted: true, adhoc: true, interp: 2 }, { played: 'ball', interp: 0 }, { played: 'ball', refuted: true, comeback: 'wavelump', interp: 0 },
      { played: 'wavelump', refuted: true, comeback: 'observer', interp: 0 }, { played: 'observer', refuted: true, comeback: 'record', interp: 2 } ] },
    { name: 'Inès, 19', bio: 'Physics student', calib: 0.84, rounds: [
      { played: 'ripple', interp: 0 }, { played: 'ripple', refuted: true, comeback: 'wavelump', interp: 1 }, { played: 'wavelump', interp: 1 },
      { played: 'wavelump', refuted: true, comeback: 'record', interp: 1 }, { played: 'record', interp: 0 } ] },
    { name: 'Malik, 24', bio: 'Engineer, curious', calib: 0.66, rounds: [
      { played: 'split', interp: 0 }, { played: 'split', interp: 0 }, { played: 'split', interp: 0 },
      { played: 'split', refuted: true, comeback: 'record', interp: 1 }, { played: 'record', interp: 0 } ] },
    { name: 'Zoé, 15', bio: 'Collège', calib: 0.49, rounds: [
      { played: 'ball', refuted: true, comeback: 'wavelump', interp: 0 }, { played: 'wavelump', interp: 0 }, { played: 'wavelump', interp: 0 },
      { played: 'wavelump', refuted: true, comeback: 'observer', interp: 0 }, { played: 'observer', refuted: true, adhoc: true, interp: 2 } ] },
    { name: 'Camille, 17', bio: 'Draws comics about science', calib: 0.62, rounds: [
      { played: 'ripple', interp: 0 }, { played: 'ripple', refuted: true, comeback: 'wavelump', interp: 2 }, { played: 'wavelump', interp: 0 },
      { played: 'wavelump', refuted: true, comeback: 'observer', interp: 0 }, { played: 'observer', refuted: true, comeback: 'record', interp: 0 } ] },
    { name: 'Noah, 16', bio: 'Video-game fan', calib: 0.55, rounds: [
      { played: 'split', interp: 1 }, { played: 'split', interp: 0 }, { played: 'split', interp: 2 },
      { played: 'split', refuted: true, comeback: 'observer', interp: 0 }, { played: 'observer', refuted: true, comeback: 'record', interp: 1 } ] },
    { name: 'Chloé, 23', bio: 'Maths teacher in training', calib: 0.88, rounds: [
      { played: 'ripple', interp: 0 }, { played: 'ripple', refuted: true, comeback: 'wavelump', interp: 2 }, { played: 'wavelump', interp: 2 },
      { played: 'wavelump', refuted: true, comeback: 'record', interp: 1 }, { played: 'record', interp: 1 } ] },
  ],
  future: ['Uncertainty', 'Entanglement', 'Tunnelling'],
};
