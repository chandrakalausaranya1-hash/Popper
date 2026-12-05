// Deck: What really knocks a boxer out? Authored data, no AI at play time.
// Arc: common beliefs (arm power, pain, raw force) -> body-driven punches and head rotation -> the brain,
// the neck, and damage that adds up. Sources are real studies; chat lines are illustrative lab readouts.
import set2 from './boxing-set2.js';

export default {
  id: 'boxing',
  title: 'What really knocks a boxer out?',
  subtitle: 'Boxing, punch by punch: power, brains and chins.',
  short: 'Boxing',
  startCoins: 100,
  setName: 'Labs and brain scans',
  startHand: ['arms', 'face', 'force'],

  theories: {
    arms: { name: 'Arm power', claim: 'Punch power comes from big arm and shoulder muscles. Stronger arms, bigger knockouts.', icon: '💪' },
    face: { name: 'Pain and damage', claim: 'You go down because your face or jaw is hurt. It is pain and injury, not the brain. No knockout, no harm.', icon: '🤕' },
    force: { name: 'Hardest hit', claim: 'Only the amount of force on the head matters. Same force, same effect, however it lands.', icon: '🔨' },
    twist: { name: 'The twist', claim: 'Power comes from the legs and hips. A knockout happens when the head twists fast. Being ready can\'t change physics.', icon: '🌀', unlock: 0 },
    chin: { name: 'Glass chin', claim: 'Some people are born with a weak chin, others with an iron one. You have it or you don\'t, for life.', icon: '🥊', unlock: 3,
      consensus: { share: 61, text: 'What most fans believe' } },
    brain: { name: 'Shaken brain', claim: 'Body-driven punches twist the head; the brain shears and switches off. A strong, ready neck helps. Every hit adds up over a career.', icon: '🧠', unlock: 3 },
  },

  experiments: [
    { id: 'chain', title: 'Where does the power come from?', visual: 'chat',
      setup: 'Scientists measure how much of a straight punch\'s force comes from the legs, the trunk and the arm, in top boxers and in beginners.',
      question: 'In top boxers, where does most of the force come from?',
      chat: [
        { who: 'lab', text: 'Force plates under the feet, sensors on trunk and arm', tag: 'Filimonov et al., 1985' },
        { who: 'lab', text: 'Beginners: trunk 46% · arm 38% · legs 17%' },
        { who: 'lab', text: 'Masters of sport: measuring…' },
      ],
      check: '📏 Top boxers: legs 38% · trunk 37% · arm only 24%. The arm mostly delivers what the body makes.',
      vague: 'The force will come from somewhere',
      outcomes: {
        body: { text: 'Mostly from the legs and trunk; the arm adds the smallest share', specific: 'Legs and trunk make most of it' },
        arms: { text: 'Mostly from the arm and shoulder muscles', specific: 'The arm makes most of it' },
      },
      result: 'body',
      fact: 'In top boxers, about three quarters of a punch\'s force comes from the legs and trunk. Beginners lean on the arm, and punch weaker.',
      evidence: 'Filimonov, Koptsev, Husyanov and Nazarov, NSCA Journal, 1985',
      habit: 'To punch harder (or throw, kick, serve), train the push from the floor and the turn of the hips, not just the arms.',
      predicts: { arms: 'arms', face: 'body', force: 'body', twist: 'body', chin: 'body', brain: 'body' },
      excuse: 'Those top boxers just had unusually strong legs',
      interpretations: [
        { text: 'A punch is a whip: the floor pushes, the hips turn, the fist arrives last', share: 49, consensus: true, pitfall: 'Good picture. But a harder punch is not automatically a knockout punch: keep that question open.' },
        { text: 'Heavier boxers punch harder, so weight is what counts', share: 33, pitfall: 'Weight helps, but beginners of the same weight punch weaker: it is how the weight is used.' },
        { text: 'Beginners just haven\'t built their arm muscles yet', share: 18, pitfall: 'Then their arm share should be small. It is bigger than in experts: they use the arm instead of the body.' },
      ] },

    { id: 'markers', title: 'A bout with no knockout', visual: 'chat',
      setup: 'Amateur boxers give a sample of spinal fluid a week after a bout, and again after 3 months without boxing. Most were never knocked out.',
      question: 'Are there signs of brain injury?',
      chat: [
        { who: 'lab', text: '14 amateur boxers, 10 non-boxers for comparison', tag: 'Zetterberg et al., 2006' },
        { who: 'lab', text: 'Markers: neurofilament light (nerve fibres), GFAP (support cells)' },
        { who: 'lab', text: '7–10 days after the bout: analysing…' },
      ],
      check: '🧪 Raised brain-injury markers after the bout, highest in boxers who took many hits. Lower again after 3 months of rest.',
      vague: 'The tests will show something',
      outcomes: {
        markers: { text: 'Yes: markers of brain-cell injury rise, most in those who took many hits', specific: 'Brain markers rise' },
        clean: { text: 'No: without a knockout, the brain is untouched', specific: 'No brain change' },
      },
      result: 'markers',
      fact: 'Even without a knockout, a bout raises markers of brain-cell injury, more with more hits. They fall again after months of rest.',
      evidence: 'Zetterberg et al., "Neurochemical aftermath of amateur boxing", Archives of Neurology, 2006',
      habit: 'In any contact sport, count hits to the head, not just knockouts, and take real rest after a heavy session.',
      predicts: { arms: 'markers', face: 'clean', force: 'markers', twist: 'markers', chin: 'markers', brain: 'markers' },
      excuse: 'Those boxers must have been knocked down and not reported it',
      interpretations: [
        { text: 'Every hit to the head is a small brain injury', share: 41, pitfall: 'Strong reading. But they recovered after rest: how much is too much, and how fast is recovery?' },
        { text: 'It\'s temporary, so it doesn\'t matter', share: 44, consensus: true, pitfall: 'One marker was still above non-boxers after 3 months. "Temporary" once does not mean harmless over 300 bouts.' },
        { text: 'Amateurs are fragile; professionals adapt', share: 15, pitfall: 'Nothing here shows brains toughen up. Test it: do professionals with more fights do better or worse?' },
      ] },

    { id: 'rotation', title: 'Push or spin?', visual: 'chat',
      setup: 'A classic (and grim) laboratory study gives heads the same acceleration in two ways: a straight push, or a push that also makes the head rotate.',
      question: 'Which one causes loss of consciousness?',
      chat: [
        { who: 'lab', text: 'Same peak acceleration, two kinds of motion', tag: 'Ommaya and Gennarelli, 1974' },
        { who: 'lab', text: 'Straight line (translation): …' },
        { who: 'lab', text: 'With rotation: …' },
      ],
      check: '📏 Straight pushes: no knockouts, even when strong. With rotation: knocked out. It is the spin that does it.',
      vague: 'One of them may have an effect',
      outcomes: {
        rotation: { text: 'Only the push with rotation knocks out; the straight one barely does', specific: 'Rotation knocks out' },
        same: { text: 'Both the same: same force, same knockout', specific: 'Same effect' },
      },
      result: 'rotation',
      fact: 'With the same acceleration, straight pushes caused no loss of consciousness; rotating ones did. Twisting makes the brain shear inside the skull.',
      evidence: 'Ommaya and Gennarelli, "Cerebral concussion and traumatic unconsciousness", Brain, 1974',
      habit: 'This is why a hook or uppercut to the jaw (a long lever that spins the head) is so dangerous. Protect the chin; keep it tucked.',
      predicts: { arms: 'same', face: 'same', force: 'same', twist: 'rotation', chin: 'rotation', brain: 'rotation' },
      excuse: 'The rotating pushes must have been stronger',
      interpretations: [
        { text: 'A punch to the jaw spins the head like a lever, and the brain twists', share: 46, consensus: true, pitfall: 'Good. Then can anything reduce how fast the head spins?' },
        { text: 'The brain is soft: it resists squashing but tears when twisted', share: 34, pitfall: 'Close to the physics (shear). What happens to many small twists over years?' },
        { text: 'Animal results don\'t apply to people', share: 20, pitfall: 'Fair caution. Crash-test heads and human sports sensors point the same way: rotation predicts concussion best.' },
      ] },

    { id: 'neck', title: 'The punch you don\'t see', visual: 'chat',
      setup: 'Volunteers\' heads get a sudden pull from a cable, either by surprise or after a warning so they can tense their neck. Neck strength is measured too.',
      question: 'Does being ready change how much the head moves?',
      chat: [
        { who: 'lab', text: 'Sudden load on the head, measured by sensors', tag: 'Eckner et al., 2014' },
        { who: 'lab', text: 'Surprise: head moves a lot' },
        { who: 'lab', text: 'Warned, neck tensed: measuring…' },
      ],
      check: '📏 Tensed and stronger necks: smaller, slower head movement. Being ready helps; the surprise punch is the dangerous one.',
      vague: 'The head will move',
      outcomes: {
        helps: { text: 'Yes: a ready, strong neck moves the head less', specific: 'A ready neck helps' },
        same: { text: 'No: the head moves the same, physics is physics', specific: 'No difference' },
      },
      result: 'helps',
      fact: 'When the neck is tensed in advance, and when it is stronger, the head moves less from the same hit. The punch you don\'t see does more harm.',
      evidence: 'Eckner et al., American Journal of Sports Medicine, 2014',
      habit: 'Train the neck, keep your eyes on your partner, and never spar tired: tired fighters stop seeing punches coming.',
      predicts: { arms: 'same', face: 'helps', force: 'same', twist: 'same', chin: 'helps', brain: 'helps' },
      excuse: 'The warned volunteers must have moved their heads away',
      interpretations: [
        { text: 'A ready neck makes the head and body move as one heavier block', share: 39, pitfall: 'Yes: more mass, less spin. But can it protect against everything?' },
        { text: 'Tough fighters can take any punch', share: 45, consensus: true, pitfall: 'Readiness helps, toughness of will does not change physics. And it doesn\'t stop damage adding up.' },
        { text: 'So knockouts are just bad luck', share: 16, pitfall: 'Not luck: seeing the punch, neck strength and fatigue all change the odds. That is what defence training is for.' },
      ] },

    { id: 'career', title: 'Many fights later', visual: 'chat', boss: true,
      setup: 'Boss round. Brain scans and reaction tests of hundreds of professional boxers and MMA fighters, compared by how many fights and years they have had.',
      question: 'Does a fighter\'s brain stay the same over a career?',
      chat: [
        { who: 'lab', text: 'Professional Fighters Brain Health Study, Las Vegas', tag: 'Bernick et al., 2015' },
        { who: 'lab', text: 'MRI volumes + processing speed vs number of fights' },
        { who: 'lab', text: 'Few fights → many fights: comparing…' },
      ],
      check: '🧠 More fights, smaller deep-brain structures and slower thinking speed, building up over the years.',
      vague: 'Some fighters will differ',
      outcomes: {
        worsens: { text: 'Brain changes build up with the number of fights', specific: 'Damage builds up' },
        fixed: { text: 'No pattern: your chin and brain are what you were born with', specific: 'It stays the same' },
      },
      result: 'worsens',
      fact: 'The more fights, the smaller some deep brain structures and the slower the processing speed. A "chin" is not fixed: damage accumulates.',
      evidence: 'Bernick et al., Professional Fighters\' Brain Health Study, British Journal of Sports Medicine, 2015',
      habit: 'Fewer hard sparring rounds, more technique. Fighters\' brains are not a renewable resource.',
      predicts: { arms: 'fixed', face: 'fixed', force: 'worsens', twist: 'worsens', chin: 'fixed', brain: 'worsens' },
      excuse: 'Those fighters just had weak chins from the start',
      interpretations: [
        { text: 'Fighters "lose their chin" because damage adds up', share: 37, pitfall: 'This is the shaken-brain view. What could a sport change to protect fighters?' },
        { text: 'Some people are just born more fragile', share: 46, consensus: true, pitfall: 'Differences exist, but they don\'t explain why the same fighter gets worse with more fights.' },
        { text: 'It\'s age, not boxing', share: 17, pitfall: 'The study compared fighters by fights and years of fighting, not only age. The fights mattered.' },
      ] },
  ],

  sets: [set2],

  // Sample players so "Thinkers like you" works in the demo. Clearly labelled as samples.
  samples: [
    { name: 'Yanis, 16', bio: 'Boxes twice a week in Roubaix', calib: 0.66, rounds: [
      { played: 'arms', refuted: true, comeback: 'twist', interp: 0 }, { played: 'twist', interp: 1 }, { played: 'twist', interp: 0 }, { played: 'twist', refuted: true, comeback: 'chin', interp: 1 }, { played: 'chin', refuted: true, comeback: 'brain', interp: 1 }] },
    { name: 'Inès, 17', bio: 'Watches every big fight', calib: 0.58, rounds: [
      { played: 'force', interp: 1 }, { played: 'force', interp: 1 }, { played: 'force', refuted: true, comeback: 'twist', interp: 0 }, { played: 'twist', refuted: true, comeback: 'chin', interp: 1 }, { played: 'chin', refuted: true, comeback: 'brain', interp: 0 }] },
    { name: 'Coach Malik', bio: 'Amateur boxing coach', calib: 0.79, rounds: [
      { played: 'force', interp: 0 }, { played: 'force', interp: 0 }, { played: 'force', refuted: true, comeback: 'twist', interp: 1 }, { played: 'twist', refuted: true, comeback: 'brain', interp: 0 }, { played: 'brain', interp: 0 }] },
    { name: 'Lucas, 15', bio: 'Collège, plays rugby', calib: 0.61, rounds: [
      { played: 'face', interp: 0 }, { played: 'face', refuted: true, comeback: 'twist', interp: 1 }, { played: 'twist', interp: 2 }, { played: 'twist', refuted: true, comeback: 'chin', interp: 1 }, { played: 'chin', refuted: true, comeback: 'brain', interp: 1 }] },
    { name: 'Sara, 18', bio: 'Wants to study medicine', calib: 0.74, rounds: [
      { played: 'arms', refuted: true, comeback: 'twist', interp: 0 }, { played: 'twist', interp: 0 }, { played: 'twist', interp: 1 }, { played: 'twist', refuted: true, comeback: 'brain', interp: 0 }, { played: 'brain', interp: 0 }] },
    { name: 'Hugo, 16', bio: 'Does kickboxing', calib: 0.55, rounds: [
      { played: 'arms', refuted: true, adhoc: true, interp: 1 }, { played: 'face', refuted: true, comeback: 'twist', interp: 1 }, { played: 'twist', interp: 0 }, { played: 'twist', refuted: true, comeback: 'chin', interp: 1 }, { played: 'chin', refuted: true, comeback: 'brain', interp: 1 }] },
  ],

  future: ['Defence and footwork', 'Making weight', 'Should headgear come back?'],
};
