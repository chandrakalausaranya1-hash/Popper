// Deck: Why is summer hot? Authored data, no AI at play time.
// Arc: the famous wrong answer (closer to the Sun), a hotter Sun, "it's just the weather" -> longer days ->
// the tempting "the tilted half is closer" -> tilt + sun angle + day length. Facts are real measurements;
// chat lines are illustrative readouts of them.
import set2 from './seasons-set2.js';

export default {
  id: 'seasons',
  title: 'Why is summer hot?',
  subtitle: 'The seasons: is it the distance to the Sun, or something else?',
  short: 'Seasons',
  startCoins: 100,
  setName: 'Orbits, cities and sunlight',
  startHand: ['distance', 'hotter', 'weather'],

  theories: {
    distance: { name: 'Closer to the Sun', claim: 'Summer is hot because Earth is closer to the Sun in summer, and far away in winter.', icon: '☀️' },
    hotter: { name: 'The Sun heats up', claim: 'The Sun itself shines stronger in summer and weaker in winter, for the whole planet at once.', icon: '🔥' },
    weather: { name: 'Just the weather', claim: 'Sunlight is the same all year. Summer heat is brought by winds and warm air, not by the sky.', icon: '🌬️' },
    days: { name: 'Longer days', claim: 'Summer days are longer, so the Sun shines more hours. Hours of sunshine are all that matter.', icon: '⏳', unlock: 0 },
    lean: { name: 'Leaning closer', claim: 'Earth is tilted, so the half leaning toward the Sun is closer to it. Being closer makes it warmer.', icon: '↗️', unlock: 3,
      consensus: { share: 58, text: 'What most adults say once they hear about the tilt' } },
    tilt: { name: 'Tilt and angle', claim: 'Earth\'s axis is tilted. The half tilted toward the Sun gets the Sun high in the sky (light falls straight down, concentrated) and long days. Distance barely matters.', icon: '🌍', unlock: 3 },
  },

  experiments: [
    { id: 'closest', title: 'When are we closest to the Sun?', visual: 'chat',
      setup: 'Astronomers track Earth\'s distance to the Sun all year. Earth\'s path is an ellipse, so there is a closest day and a farthest day.',
      question: 'When is Earth closest to the Sun?',
      chat: [
        { who: 'lab', text: 'Distance Earth to Sun, measured all year', tag: 'NASA / US Naval Observatory' },
        { who: 'lab', text: 'Farthest day: about 152.1 million km' },
        { who: 'lab', text: 'Closest day: about 147.1 million km, on…' },
      ],
      check: '📏 Closest in early January (147.1 million km), farthest in early July. Europe is closest to the Sun in midwinter.',
      vague: 'Some time during the year',
      outcomes: {
        january: { text: 'In early January, in the middle of Europe\'s winter', specific: 'Closest in January' },
        july: { text: 'In July, in the middle of Europe\'s summer', specific: 'Closest in July' },
      },
      result: 'january',
      fact: 'Earth is closest to the Sun around 3 January and farthest around 4 July. Paris has winter when the whole Earth is closest to the Sun.',
      evidence: 'Perihelion and aphelion dates, NASA and US Naval Observatory almanac data',
      habit: 'When an explanation feels obvious ("closer = hotter"), ask for one number that could prove it wrong, then look it up.',
      predicts: { distance: 'july', hotter: 'january', weather: 'january', days: 'january', lean: 'january', tilt: 'january' },
      excuse: 'Maybe the measurements are for the southern half of the world',
      interpretations: [
        { text: 'Distance can\'t be the main cause of seasons', share: 44, consensus: true, pitfall: 'Good. But then what does change between January and July in Paris?' },
        { text: 'Being closer must make January a bit less cold than it would be', share: 33, pitfall: 'A fair idea: sunlight is about 7% stronger in January. Small next to the summer and winter gap. Keep it in mind.' },
        { text: 'Maybe the dates are wrong', share: 23, pitfall: 'They are measured every year and printed in every almanac. Doubting the data is the easy way out.' },
      ] },

    { id: 'sydney', title: 'Christmas on the beach', visual: 'chat',
      setup: 'Weather services compare average daytime highs in Paris and in Sydney, Australia, in January and in July.',
      question: 'Do Paris and Sydney have summer at the same time?',
      chat: [
        { who: 'lab', text: 'Average daytime highs, 30-year climate normals', tag: 'Météo-France and Australian Bureau of Meteorology' },
        { who: 'lab', text: 'Paris: January 7 °C · July 25 °C' },
        { who: 'lab', text: 'Sydney: January … · July …' },
      ],
      check: '🌡️ Sydney: January 26 °C, July 17 °C. Opposite seasons: when Paris has winter, Sydney has summer.',
      vague: 'The two cities will differ',
      outcomes: {
        opposite: { text: 'Opposite: Sydney has summer in January, winter in July', specific: 'Opposite seasons' },
        same: { text: 'The same: both are hot in July and cold in January', specific: 'Same seasons' },
      },
      result: 'opposite',
      fact: 'The northern and southern halves of Earth have opposite seasons. Australians have Christmas in summer.',
      evidence: 'Climate normals, Météo-France (Paris) and Australian Bureau of Meteorology (Sydney Observatory Hill)',
      habit: 'A good test compares two cases where your idea predicts the same thing. If they differ, your idea is missing something.',
      predicts: { distance: 'same', hotter: 'same', weather: 'opposite', days: 'opposite', lean: 'opposite', tilt: 'opposite' },
      excuse: 'Australia just has a strange climate',
      interpretations: [
        { text: 'One thing heats one half of Earth while the other half cools', share: 42, consensus: true, pitfall: 'Yes: whatever it is, it must favour one half at a time. A brighter Sun would warm both.' },
        { text: 'Seasons are local, caused by each country\'s weather', share: 36, pitfall: 'Then why are they so regular, and always opposite between the two halves?' },
        { text: 'The Sun is closer to Australia in January', share: 22, pitfall: 'Interesting: closer to one half? Hold that thought, it comes back later.' },
      ] },

    { id: 'sunlight', title: 'Measure the sunlight', visual: 'chat',
      setup: 'Sensors on the ground measure how much solar energy falls on each square metre in Paris, averaged over many years, in June and in December.',
      question: 'Is the sunlight reaching Paris the same in June and December?',
      chat: [
        { who: 'lab', text: 'Solar energy on flat ground, daily average', tag: 'PVGIS, European Commission JRC' },
        { who: 'lab', text: 'Day length: June 16 h · December 8 h' },
        { who: 'lab', text: 'Energy per m²: June … · December …' },
      ],
      check: '☀️ June: about 6 kWh per m² per day. December: about 1. Around 6 times more solar energy in summer, though days are only twice as long.',
      vague: 'It will vary a bit',
      outcomes: {
        more: { text: 'Much more sunlight energy in June, several times December\'s', specific: 'Much more in summer' },
        same: { text: 'About the same: the sky gives the same light all year', specific: 'About the same' },
      },
      result: 'more',
      fact: 'Paris gets around 6 times more solar energy per square metre on a June day than on a December day. Days are only twice as long: something else multiplies it.',
      evidence: 'PVGIS solar radiation database, European Commission Joint Research Centre',
      habit: 'Notice when a number is bigger than your explanation can produce: 2 times longer days cannot by themselves make 6 times more energy.',
      predicts: { distance: 'more', hotter: 'more', weather: 'same', days: 'more', lean: 'more', tilt: 'more' },
      excuse: 'Winter is just cloudier, that\'s all',
      interpretations: [
        { text: 'Longer days explain it', share: 47, consensus: true, pitfall: 'Twice the hours, six times the energy. The hours explain part of it. What explains the rest?' },
        { text: 'Clouds in winter block the light', share: 30, pitfall: 'Clouds play a part, but clear-sky models show a big gap too. Clouds don\'t explain Sydney\'s opposite seasons.' },
        { text: 'The Sun must be stronger in summer after all', share: 23, pitfall: 'Then Sydney would get it too. Something is different for Paris itself.' },
      ] },

    { id: 'equinox', title: 'Same day length, different heat', visual: 'chat',
      setup: 'On the equinox (around 20 March), every place on Earth has about 12 hours of daylight. Compare the daily sunlight in Singapore (near the equator) and Oslo (far north).',
      question: 'With the same 12 hours of daylight, do they get the same solar energy?',
      chat: [
        { who: 'lab', text: 'Equinox: 12 h of daylight everywhere', tag: 'Solar geometry, NASA POWER data' },
        { who: 'lab', text: 'Noon Sun height: Singapore 89° · Oslo 30°' },
        { who: 'lab', text: 'Energy per m²: comparing…' },
      ],
      check: '📐 Oslo gets about half the energy per m² of Singapore. Same hours, but the low Sun spreads its light over twice the ground.',
      vague: 'They may differ a little',
      outcomes: {
        different: { text: 'No: Oslo gets about half, because its Sun is low in the sky', specific: 'Oslo gets half' },
        same: { text: 'Yes: same hours of sunshine, same energy', specific: 'The same energy' },
      },
      result: 'different',
      fact: 'With equal day length, a low Sun gives much less energy per square metre: its light hits the ground at a slant and spreads out (like a torch tilted on a table).',
      evidence: 'Lambert\'s cosine law (Photometria, 1760); daily sunlight from NASA POWER',
      habit: 'Try it tonight: shine a phone torch straight down on paper, then at a slant. Same torch, the spot gets bigger and dimmer.',
      predicts: { distance: 'different', hotter: 'different', weather: 'same', days: 'same', lean: 'different', tilt: 'different' },
      excuse: 'Oslo must be cloudier on that day',
      interpretations: [
        { text: 'The height of the Sun matters as much as the hours', share: 40, pitfall: 'Yes. Now: what makes Paris\'s Sun high in June and low in December?' },
        { text: 'Oslo is just colder because it is far north', share: 43, consensus: true, pitfall: 'True but circular: why is the north colder? Because its Sun is low.' },
        { text: 'Singapore is closer to the Sun', share: 17, pitfall: 'It is a few thousand km closer, out of 150 million. Is that enough? The next test checks.' },
      ] },

    { id: 'howclose', title: 'How much closer is "closer"?', visual: 'chat', boss: true,
      setup: 'Boss round. Earth\'s axis is tilted 23.4°, so in June the northern half leans toward the Sun. Satellites also measure sunlight above the air all year.',
      question: 'Does leaning bring the northern half close enough to matter?',
      chat: [
        { who: 'lab', text: 'Earth radius 6,371 km · tilt 23.4°', tag: 'NASA Earth fact sheet; SORCE satellite' },
        { who: 'lab', text: 'Leaning brings the north at most ~2,500 km closer' },
        { who: 'lab', text: 'January vs July: Earth is 5,000,000 km closer, sunlight 7% stronger…' },
      ],
      check: '🧮 The lean changes distance by 0.002%. Even 5 million km closer (January) leaves the north in winter. Distance can\'t do it; the Sun\'s height and day length do.',
      vague: 'It may matter somewhat',
      outcomes: {
        tiny: { text: 'No: it is tiny, 2,000 times smaller than the January change that doesn\'t matter', specific: 'Far too small' },
        matters: { text: 'Yes: leaning closer is what makes summer hot', specific: 'Leaning closer matters' },
      },
      result: 'tiny',
      fact: 'Leaning moves the northern half only about 2,500 km closer. In January the whole Earth is 5 million km closer and gets 7% more sunlight, yet the north has winter. The tilt works through angle and day length, not distance.',
      evidence: 'NASA Earth fact sheet; total solar irradiance from the SORCE satellite (about 1,412 W/m² in January, 1,321 in July)',
      habit: 'When two explanations use the same word ("tilt"), ask how each one works. The mechanism is the understanding.',
      predicts: { distance: 'matters', hotter: 'tiny', weather: 'tiny', days: 'tiny', lean: 'matters', tilt: 'tiny' },
      excuse: 'A small distance can still add up over a whole summer',
      interpretations: [
        { text: 'The tilt makes the Sun high and days long; that is the whole story', share: 38, pitfall: 'The core of it. Oceans and land store heat too: why is the hottest month July, not June?' },
        { text: 'So leaning closer is still part of it', share: 45, consensus: true, pitfall: 'Run the numbers: 2,500 km is too small to measure in the heat. The tilt matters, the closeness doesn\'t.' },
        { text: 'Distance doesn\'t matter at all, ever', share: 17, pitfall: 'It matters a little (7%). On Mars, with a more stretched orbit, distance matters far more.' },
      ] },
  ],

  sets: [set2],

  // Sample players so "Thinkers like you" works in the demo. Clearly labelled as samples.
  samples: [
    { name: 'Emma, 15', bio: 'Collège in Lille, likes astronomy', calib: 0.66, rounds: [
      { played: 'distance', refuted: true, comeback: 'days', interp: 0 }, { played: 'days', interp: 1 }, { played: 'days', interp: 0 }, { played: 'days', refuted: true, comeback: 'lean', interp: 1 }, { played: 'lean', refuted: true, comeback: 'tilt', interp: 1 }] },
    { name: 'Karim, 17', bio: 'Lycée, wants to be a pilot', calib: 0.58, rounds: [
      { played: 'weather', interp: 1 }, { played: 'weather', interp: 1 }, { played: 'weather', refuted: true, comeback: 'days', interp: 0 }, { played: 'days', refuted: true, comeback: 'lean', interp: 1 }, { played: 'lean', refuted: true, comeback: 'tilt', interp: 0 }] },
    { name: 'Ms Dubois', bio: 'Physics teacher', calib: 0.79, rounds: [
      { played: 'weather', interp: 0 }, { played: 'weather', interp: 0 }, { played: 'weather', refuted: true, comeback: 'days', interp: 1 }, { played: 'days', refuted: true, comeback: 'tilt', interp: 0 }, { played: 'tilt', interp: 0 }] },
    { name: 'Tom, 14', bio: 'Plays football', calib: 0.61, rounds: [
      { played: 'hotter', interp: 0 }, { played: 'hotter', refuted: true, comeback: 'days', interp: 1 }, { played: 'days', interp: 2 }, { played: 'days', refuted: true, comeback: 'lean', interp: 1 }, { played: 'lean', refuted: true, comeback: 'tilt', interp: 1 }] },
    { name: 'Léa, 18', bio: 'Wants to study geography', calib: 0.74, rounds: [
      { played: 'distance', refuted: true, comeback: 'days', interp: 0 }, { played: 'days', interp: 0 }, { played: 'days', interp: 1 }, { played: 'days', refuted: true, comeback: 'tilt', interp: 0 }, { played: 'tilt', interp: 0 }] },
    { name: 'Nathan, 16', bio: 'Loves the beach', calib: 0.55, rounds: [
      { played: 'distance', refuted: true, adhoc: true, interp: 1 }, { played: 'hotter', refuted: true, comeback: 'days', interp: 1 }, { played: 'days', interp: 0 }, { played: 'days', refuted: true, comeback: 'lean', interp: 1 }, { played: 'lean', refuted: true, comeback: 'tilt', interp: 1 }] },
  ],

  future: ['Why is July hotter than June?', 'Seasons on Mars', 'Why the equator has no winter'],
};
