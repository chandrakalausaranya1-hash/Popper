// Deck: Bending space and time (general relativity). Authored data, no AI at play time.
// Lab readouts are summaries of the real experiments named in each card's source.
import set2 from './general-relativity-set2.js';

export default {
  id: 'gr',
  title: 'Bending space and time',
  subtitle: 'What is gravity, really?',
  short: 'General relativity',
  startCoins: 100,
  setName: 'Falling, clocks and starlight', // set 1 = experiments below; more sets in `sets` (same theory cards, new evidence)
  startHand: ['aristotle', 'newton', 'timeonly'],

  theories: {
    aristotle: { name: 'Heavy falls faster', claim: 'Heavier things are pulled down harder, so they fall faster.', icon: '🪨' },
    newton: { name: 'Newton\'s force', claim: 'Gravity is a force between masses, acting instantly. Space and time are fixed and the same for everyone.', icon: '🍎' },
    timeonly: { name: 'Slow time', claim: 'Gravity is time running slower closer to a mass. Things drift toward slower time. Space itself stays flat.', icon: '⏳' },
    curved: { name: 'Curved spacetime', claim: 'Mass curves both space and time, and things follow the straightest path through it. When masses move, the curve updates instantly everywhere.', icon: '🌀', unlock: 0 },
    rubber: { name: 'Rubber sheet', claim: 'Mass makes a dent in space, like a ball on a trampoline, and things roll into the dent. Time has nothing to do with it.', icon: '🛝', unlock: 3,
      consensus: { share: 71, text: 'The picture in most videos' } },
    einstein: { name: 'General relativity', claim: 'Mass curves space and time together, and things follow the straightest path. When masses move, the change spreads out at the speed of light, as waves.', icon: '🌌', unlock: 4 },
  },

  experiments: [
    { id: 'moon', title: 'A hammer and a feather', visual: 'chat',
      setup: 'On the Moon there is no air. An astronaut holds a hammer in one hand and a falcon feather in the other, and lets go of both at once.',
      question: 'Which one lands first?',
      chat: [
        { who: 'lab', text: '🌕 Moon surface. No air.' },
        { who: 'lab', text: 'Hammer and feather released together, about 1.6 m up.' },
        { who: 'lab', text: 'Falling…' },
      ],
      check: '🎥 Filmed live on Apollo 15 (1971): both hit the ground at the same moment, after about 1.4 seconds.',
      vague: 'They will fall',
      outcomes: {
        together: { text: 'They land at exactly the same moment', family: 'same', specific: 'They land together' },
        heavyFirst: { text: 'The hammer lands first', family: 'different', specific: 'The heavy one wins' },
      },
      result: 'together',
      fact: 'They land together. Without air, everything falls the same way, whatever its mass.',
      evidence: 'Apollo 15, astronaut David Scott, 1971',
      predicts: { aristotle: 'heavyFirst', newton: 'together', timeonly: 'together', curved: 'together', rubber: 'together', einstein: 'together' },
      excuse: 'Moon dust must have slowed the hammer',
      interpretations: [
        { text: 'Heavy things are pulled harder but are also harder to move, so it cancels', share: 45, pitfall: 'That is Newton\'s answer, and it works. But why should "pulled harder" and "harder to move" be exactly equal? Einstein took that coincidence as a clue.' },
        { text: 'Air was the only reason things ever fell differently', share: 35, pitfall: 'True for feathers on Earth. But it does not explain why gravity treats every mass exactly the same.' },
        { text: 'Falling is not being pulled: everything follows the same path', share: 20, pitfall: 'Bold. Then what decides the path? Keep this one: it is where Einstein started.' },
      ] },

    { id: 'gps', title: 'Clocks in orbit', visual: 'chat',
      setup: 'GPS satellites carry atomic clocks, 20,200 km above us where gravity is weaker. We compare them with identical clocks on the ground.',
      question: 'After one day, how do the satellite clocks compare?',
      chat: [
        { who: 'lab', text: '🛰 GPS satellite, 20,200 km up. Atomic clock on board.' },
        { who: 'lab', text: 'Compared with ground clocks for 24 hours…' },
        { who: 'lab', text: 'Weaker gravity up there: +45 µs.  Its high speed: −7 µs.' },
      ],
      check: '⏱ The satellite clock gains about 38 microseconds a day. GPS corrects for it; without the correction your map would drift by about 10 km a day.',
      vague: 'The clocks will show some time',
      outcomes: {
        fasterHigh: { text: 'The clocks up high run faster', family: 'differ', specific: 'The clocks disagree' },
        same: { text: 'They show exactly the same time', family: 'same', specific: 'The clocks agree' },
        slowerHigh: { text: 'The clocks up high run slower', family: 'differ', specific: 'The clocks disagree' },
      },
      result: 'fasterHigh',
      fact: 'Clocks higher up, in weaker gravity, run faster: about 38 microseconds a day for GPS. Time itself passes at different rates in different places.',
      evidence: 'the GPS system, corrected for this every day',
      predicts: { aristotle: 'same', newton: 'same', timeonly: 'fasterHigh', curved: 'fasterHigh', rubber: 'same', einstein: 'fasterHigh' },
      excuse: 'Space radiation must disturb the satellite clocks',
      interpretations: [
        { text: 'Gravity slows down time itself', share: 40, pitfall: 'Slower compared to what? Each clock ticks normally for whoever stands next to it. It is a difference between places, not a broken clock.' },
        { text: 'Gravity disturbs the clock\'s machinery', share: 35, pitfall: 'Every kind of clock (atomic, mechanical, even ageing) shifts by exactly the same amount. That points at time, not machinery.' },
        { text: 'Time is part of the shape of spacetime, and gravity is that shape', share: 25, pitfall: 'Powerful, but abstract: what does it mean for time to have a shape? The next experiment puts it to the test.' },
      ] },

    { id: 'eclipse', title: 'Starlight past the Sun', visual: 'chat',
      setup: 'During a total eclipse we photograph stars right next to the darkened Sun, then compare with the same stars at night, months later.',
      question: 'Have the stars moved, and by how much?',
      chat: [
        { who: 'lab', text: '🌑 Total solar eclipse, 29 May 1919.' },
        { who: 'lab', text: 'Photographing stars near the edge of the Sun…' },
        { who: 'lab', text: 'Comparing with night photos of the same stars…' },
      ],
      check: '📏 The stars appear shifted outward by about 1.75 arcseconds: twice what Newton\'s gravity gives for light.',
      vague: 'The stars will be somewhere',
      outcomes: {
        full: { text: 'Shifted by about 1.75″, twice Newton\'s value', family: 'bent', specific: 'The light bends' },
        half: { text: 'Shifted by about 0.87″, Newton\'s value', family: 'bent', specific: 'The light bends' },
        none: { text: 'Not shifted at all: light goes straight', family: 'straight', specific: 'The light goes straight' },
      },
      result: 'full',
      fact: 'Starlight bends by about 1.75 arcseconds, twice Newton\'s value. Curved time gives half of that, curved space the other half.',
      evidence: 'Eddington\'s 1919 eclipse expedition, confirmed precisely by radio telescopes since the 1970s',
      predicts: { aristotle: 'none', newton: 'half', timeonly: 'half', curved: 'full', rubber: 'half', einstein: 'full' },
      excuse: 'The photographic plates must have warped in the heat',
      interpretations: [
        { text: 'Space is bent like a rubber sheet', share: 38, consensus: true, pitfall: 'The rubber-sheet picture leaves out time, and on its own it gives only half of the bend that was measured.' },
        { text: 'Light follows the curve of spacetime: space and time', share: 32, pitfall: 'Curved time gives half the bend, curved space the other half. Neither picture alone is enough.' },
        { text: 'Light must have a tiny mass after all', share: 30, pitfall: 'Light has no mass, and treating it as a falling particle gives only half the bend that was seen.' },
      ] },

    { id: 'mercury', title: 'Mercury\'s wobble', visual: 'chat',
      setup: 'Mercury\'s orbit is an ellipse that slowly turns. Newton\'s gravity, including the pull of all the other planets, predicts how fast. We measure it.',
      question: 'Does the measurement match Newton?',
      chat: [
        { who: 'lab', text: '☿ Tracking Mercury\'s closest point to the Sun, century after century.' },
        { who: 'lab', text: 'Newton + the other planets predict: 532″ per century.' },
        { who: 'lab', text: 'Measured: 575″ per century.' },
      ],
      check: '➕ An extra 43″ per century: exactly what curved spacetime predicts. The hidden planet "Vulcan" proposed to explain it was never found.',
      vague: 'The orbit will keep turning',
      outcomes: {
        extra43: { text: 'It turns an extra 43″ per century, matching curved spacetime', family: 'extra', specific: 'It turns faster than Newton says' },
        part: { text: 'It turns a little extra, about a third of the gap', family: 'extra', specific: 'It turns faster than Newton says' },
        none: { text: 'It matches Newton exactly', family: 'match', specific: 'It matches Newton' },
      },
      result: 'extra43',
      fact: 'Mercury\'s orbit turns 43 arcseconds per century more than Newton predicts. Curved spacetime gives exactly 43; no hidden planet was ever found.',
      evidence: 'Le Verrier\'s observations (1859) and Einstein\'s calculation (1915)',
      predicts: { aristotle: 'none', newton: 'none', timeonly: 'part', curved: 'extra43', rubber: 'none', einstein: 'extra43' },
      excuse: 'There must be a hidden planet near the Sun',
      interpretations: [
        { text: 'Close to the Sun, spacetime is curved enough to show', share: 50, pitfall: 'Then the effect should be biggest for the closest planet and tiny for the others. It is.' },
        { text: 'There must be a hidden planet (Vulcan)', share: 30, pitfall: 'Astronomers searched for decades: no Vulcan. Adding an unseen thing just to save a theory is the ad hoc move.' },
        { text: 'Newton was a little wrong everywhere', share: 20, pitfall: 'Newton is superb almost everywhere. A better theory has to explain why the old one worked so well.' },
      ] },

    { id: 'ligo', title: 'A ripple from space', visual: 'chat', boss: true,
      setup: 'Boss round. Two detectors 3,000 km apart each measure the length of 4 km arms with lasers, to a tiny fraction of a proton\'s width.',
      question: 'When two black holes merge far away, does anything arrive?',
      chat: [
        { who: 'lab', text: '〰 LIGO detectors, Hanford and Livingston, USA.' },
        { who: 'lab', text: '14 September 2015, 09:50 UTC…' },
        { who: 'lab', text: 'Both detectors, 7 ms apart: a 0.2-second rising "chirp".' },
      ],
      check: '📈 The arms stretched and squeezed by less than a thousandth of a proton\'s width: a wave in spacetime from two black holes merging 1.3 billion light-years away.',
      vague: 'The detectors will record something',
      outcomes: {
        waves: { text: 'A ripple in spacetime arrives, stretching and squeezing the arms', family: 'signal', specific: 'Something arrives' },
        nothing: { text: 'Nothing: gravity changes instantly, nothing travels', family: 'quiet', specific: 'Nothing arrives' },
      },
      result: 'waves',
      fact: 'A ripple in spacetime itself arrived, from two black holes merging 1.3 billion light-years away. Changes in gravity travel, at the speed of light.',
      evidence: 'LIGO\'s first detection, GW150914 (Nobel Prize 2017)',
      predicts: { aristotle: 'nothing', newton: 'nothing', timeonly: 'nothing', curved: 'nothing', rubber: 'waves', einstein: 'waves' },
      excuse: 'It must have been a truck passing near the detector',
      interpretations: [
        { text: 'Spacetime itself can ripple', share: 55, pitfall: 'Then the ripples need a speed. In 2017, waves and light from a neutron-star collision 130 million light-years away arrived 2 seconds apart: the speed of light.' },
        { text: 'Gravity is a field like electricity, with waves', share: 30, pitfall: 'Close, but these waves stretch and squeeze space itself, not something sitting inside space.' },
        { text: 'It was noise in the detector', share: 15, pitfall: 'Two detectors 3,000 km apart saw the same signal 7 ms apart, with the exact shape predicted for merging black holes.' },
      ] },
  ],

  sets: [set2],

  samples: [
    { name: 'Ana, 17', bio: 'Lycée, Lille', calib: 0.64, rounds: [
      { played: 'aristotle', refuted: true, comeback: 'curved', interp: 0 }, { played: 'curved', interp: 0 }, { played: 'curved', interp: 1 },
      { played: 'curved', interp: 0 }, { played: 'curved', refuted: true, comeback: 'einstein', interp: 0 } ] },
    { name: 'Leo, 16', bio: 'Loves space documentaries', calib: 0.55, rounds: [
      { played: 'newton', interp: 0 }, { played: 'newton', refuted: true, comeback: 'curved', interp: 0 }, { played: 'curved', interp: 0 },
      { played: 'curved', interp: 0 }, { played: 'curved', refuted: true, comeback: 'einstein', interp: 0 } ] },
    { name: 'Fatou, 20', bio: 'Physics student', calib: 0.82, rounds: [
      { played: 'timeonly', interp: 2 }, { played: 'timeonly', interp: 2 }, { played: 'timeonly', refuted: true, comeback: 'curved', interp: 1 },
      { played: 'curved', interp: 0 }, { played: 'curved', refuted: true, comeback: 'einstein', interp: 0 } ] },
    { name: 'Pierre, 41', bio: 'Pilot', calib: 0.6, rounds: [
      { played: 'newton', interp: 0 }, { played: 'newton', refuted: true, adhoc: true, interp: 1 }, { played: 'newton', refuted: true, comeback: 'curved', interp: 2 },
      { played: 'curved', interp: 0 }, { played: 'curved', refuted: true, comeback: 'einstein', interp: 1 } ] },
    { name: 'Maya, 15', bio: 'Collège', calib: 0.48, rounds: [
      { played: 'aristotle', refuted: true, comeback: 'curved', interp: 1 }, { played: 'curved', interp: 0 }, { played: 'curved', interp: 0 },
      { played: 'curved', interp: 1 }, { played: 'curved', refuted: true, comeback: 'einstein', interp: 0 } ] },
    { name: 'Omar, 23', bio: 'Engineering student', calib: 0.79, rounds: [
      { played: 'timeonly', interp: 2 }, { played: 'timeonly', interp: 2 }, { played: 'timeonly', refuted: true, comeback: 'curved', interp: 1 },
      { played: 'curved', interp: 0 }, { played: 'curved', refuted: true, comeback: 'einstein', interp: 1 } ] },
    { name: 'Clara, 18', bio: 'Wants to study astronomy', calib: 0.7, rounds: [
      { played: 'newton', interp: 0 }, { played: 'newton', refuted: true, comeback: 'curved', interp: 1 }, { played: 'curved', interp: 0 },
      { played: 'curved', interp: 1 }, { played: 'curved', refuted: true, comeback: 'einstein', interp: 2 } ] },
    { name: 'Hiro, 30', bio: 'Software developer', calib: 0.66, rounds: [
      { played: 'aristotle', refuted: true, adhoc: true, interp: 1 }, { played: 'aristotle', refuted: true, comeback: 'curved', interp: 0 }, { played: 'curved', interp: 1 },
      { played: 'curved', interp: 0 }, { played: 'curved', refuted: true, comeback: 'einstein', interp: 0 } ] },
  ],
  future: ['Black holes', 'The expanding universe', 'Time travel?'],
};
