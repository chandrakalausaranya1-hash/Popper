// Demo problems and an offline critic, so the demo never breaks even without network or API key.
// Each rule: regex on the learner's conjecture -> a scripted Popperian critique (never the answer).

export const PROBLEMS = [
  { key: 'seasons', guesses: { en: ['Because the Earth is closer to the Sun in summer', 'The Earth\'s axis is tilted, so each half faces the Sun differently'], fr: ['Parce que la Terre est plus proche du Soleil en été', 'L\'axe de la Terre est incliné, chaque moitié fait face au Soleil différemment'] }, emoji: '🌍',
    en: { q: 'Why is it colder in winter than in summer?', sub: 'Everyone "knows" this one. Can your explanation survive criticism?' },
    fr: { q: "Pourquoi fait-il plus froid en hiver qu'en été ?", sub: 'Tout le monde « le sait ». Ton explication survivra-t-elle à la critique ?' } },
  { key: 'ships', guesses: { en: ['Because it is full of air', 'It pushes aside a huge amount of water'], fr: ['Parce qu\'il est plein d\'air', 'Il déplace une énorme quantité d\'eau'] }, emoji: '🚢',
    en: { q: 'Why does a 100,000-tonne steel ship float when a steel nail sinks?', sub: 'Same material, opposite fate.' },
    fr: { q: "Pourquoi un navire d'acier de 100 000 tonnes flotte alors qu'un clou en acier coule ?", sub: 'Même matériau, destin opposé.' } },
  { key: 'moon', guesses: { en: ['The Earth\'s shadow covers part of the Moon', 'The Sun always lights half the Moon, and we see that half from different angles'], fr: ['L\'ombre de la Terre cache une partie de la Lune', 'Le Soleil éclaire toujours une moitié de la Lune, et on la voit sous différents angles'] }, emoji: '🌙',
    en: { q: 'Why does the Moon change shape during the month?', sub: 'Full, half, crescent… what is really going on?' },
    fr: { q: 'Pourquoi la Lune change-t-elle de forme au cours du mois ?', sub: 'Pleine, demi, croissant… que se passe-t-il vraiment ?' } },
  // follow-on problems (reached through the loop)
  { key: 'seasons2', guesses: { en: ['The Earth\'s axis is tilted, so the north and south halves take turns facing the Sun'], fr: ['L\'axe de la Terre est incliné, le nord et le sud font face au Soleil à tour de rôle'] }, hidden: true,
    en: { q: 'How can Australia have summer at the very moment France has winter, at the same distance from the Sun?' },
    fr: { q: "Comment l'Australie peut-elle être en été au moment même où la France est en hiver, à la même distance du Soleil ?" } },
  { key: 'seasons3', guesses: { en: ['The equator should have almost no seasons, and the poles the most extreme ones'], fr: ['L\'équateur devrait presque ne pas avoir de saisons, et les pôles les plus extrêmes'] }, hidden: true,
    en: { q: 'If tilt causes seasons, what should seasons be like at the equator and at the poles? Predict, then check.' },
    fr: { q: "Si l'inclinaison cause les saisons, à quoi devraient ressembler les saisons à l'équateur et aux pôles ? Prédis, puis vérifie." } },
  { key: 'ships2', guesses: { en: ['The bowl shape pushes aside much more water than the flat sheet'], fr: ['La forme de bol déplace beaucoup plus d\'eau que la plaque plate'] }, hidden: true,
    en: { q: 'A flat steel sheet sinks, but the same steel shaped into a bowl floats. What changed?' },
    fr: { q: "Une plaque d'acier plate coule, mais le même acier en forme de bol flotte. Qu'est-ce qui a changé ?" } },
  { key: 'ships3', guesses: { en: ['Higher, because salty water is heavier, so it pushes up harder'], fr: ['Plus haut, car l\'eau salée est plus lourde et pousse plus fort'] }, hidden: true,
    en: { q: 'Would the same ship float higher or lower in the very salty Dead Sea? Predict before you check.' },
    fr: { q: 'Le même navire flotterait-il plus haut ou plus bas dans la mer Morte, très salée ? Prédis avant de vérifier.' } },
  { key: 'moon2', guesses: { en: ['The Sun always lights half the Moon, and we see that half from different angles'], fr: ['Le Soleil éclaire toujours une moitié de la Lune, et on la voit sous différents angles'] }, hidden: true,
    en: { q: 'Why do we see a thin crescent Moon close to the Sun just after sunset, when the Earth cannot be between them?' },
    fr: { q: "Pourquoi voit-on un fin croissant de Lune près du Soleil juste après le coucher, alors que la Terre ne peut pas être entre les deux ?" } },
  { key: 'moon3', guesses: { en: ['The Moon would look dark, a new Moon, and Earth would look full from the Moon'], fr: ['La Lune paraîtrait sombre, la nouvelle Lune, et la Terre paraîtrait pleine depuis la Lune'] }, hidden: true,
    en: { q: 'If that is right, what does the Moon look like from Earth when it sits between the Earth and the Sun? And what would Earth look like from the Moon?' },
    fr: { q: "Si c'est juste, à quoi ressemble la Lune vue de la Terre quand elle est entre la Terre et le Soleil ? Et la Terre vue de la Lune ?" } },
];

const R = (status, htv, bold, en, fr, nextKey, newText) => ({ status, hard_to_vary: htv, boldness: bold, en, fr, nextKey, newText });

const RULES = {
  seasons: [
    [/distan|far|clos|near|loin|proche|ellip|orbit/i, R('refuted', 2, 4,
      { strength: 'Bold and testable: distance really does change how much sunlight arrives.', criticism: 'Here is a problem: when it is winter in France, it is summer in Australia, on the same planet, at the same moment, at the same distance from the Sun. In fact Earth is closest to the Sun in early January, in the middle of the northern winter.', refutation_test: 'If distance were the cause, both hemispheres would have the same season at the same time. Do they?' },
      { strength: 'Audacieux et testable : la distance change bien la quantité de lumière reçue.', criticism: "Problème : quand c'est l'hiver en France, c'est l'été en Australie, sur la même planète, au même moment, à la même distance du Soleil. En fait, la Terre est au plus près du Soleil début janvier, en plein hiver boréal.", refutation_test: "Si la distance était la cause, les deux hémisphères auraient la même saison en même temps. Est-ce le cas ?" }, 'seasons2')],
    [/tilt|axis|axe|inclin|angle|oblique|slant|pench/i, R('survives', 5, 4,
      { strength: 'This survives the hemisphere test: tilt explains why seasons are opposite north and south.', criticism: 'Good explanation, and hard to vary: you cannot change the tilt story much without breaking it. But a good explanation reaches further than the problem it solved. It should make risky predictions about places you have never been.', refutation_test: 'Which place on Earth would have almost no seasons if you are right?' },
      { strength: "Ça survit au test des hémisphères : l'inclinaison explique pourquoi les saisons sont inversées au nord et au sud.", criticism: "Bonne explication, et difficile à varier : on ne peut pas modifier l'histoire de l'inclinaison sans la casser. Mais une bonne explication va plus loin que le problème résolu : elle doit faire des prédictions risquées sur des endroits où tu n'es jamais allé.", refutation_test: "Quel endroit de la Terre n'aurait presque pas de saisons si tu as raison ?" }, 'seasons3')],
    [/god|myth|dieu|persep|spirit|nature want|magic/i, R('refuted', 1, 2,
      { strength: '', criticism: 'This is easy to vary: swap the god, change the story, and it still "explains" winter equally well. An explanation that fits any story explains nothing. It also says nothing about why Australia gets summer when we get winter.', refutation_test: 'What observation could ever show this story wrong? If none, it is not yet an explanation.' },
      { strength: '', criticism: "C'est facile à varier : change de dieu, modifie l'histoire, et elle « explique » toujours aussi bien l'hiver. Une explication compatible avec n'importe quelle histoire n'explique rien. Et elle ne dit pas pourquoi l'Australie est en été quand nous sommes en hiver.", refutation_test: 'Quelle observation pourrait montrer que cette histoire est fausse ? Si aucune, ce n\'est pas encore une explication.' }, 'seasons2')],
  ],
  seasons2: [
    [/tilt|axis|axe|inclin|angle|lean|pench|oblique/i, null], // reuse seasons tilt rule
    [/distan|far|clos|loin|proche/i, R('refuted', 2, 3,
      { strength: '', criticism: 'Both hemispheres are at the same distance from the Sun at any moment, so distance cannot make them different. Something about the Earth itself must differ between north and south.', refutation_test: 'What is different between the northern and southern halves of the Earth, relative to the Sun?' },
      { strength: '', criticism: "Les deux hémisphères sont à la même distance du Soleil à tout moment, donc la distance ne peut pas les différencier. Quelque chose dans la Terre elle-même doit différer entre le nord et le sud.", refutation_test: "Qu'est-ce qui diffère entre les moitiés nord et sud de la Terre, par rapport au Soleil ?" }, 'seasons2')],
  ],
  ships: [
    [/air|hollow|empty|creux|vide/i, R('weakened', 3, 3,
      { strength: 'Promising: the inside of a ship matters, and a nail has no inside.', criticism: 'But a solid log of wood has no air pockets, and it floats. And a ship that is "full of air" sinks the moment a hole lets water in, even though the steel is unchanged. So air alone cannot be the whole story.', refutation_test: 'If air is the cause, would a sealed steel box full of air always float, whatever its size?' },
      { strength: "Prometteur : l'intérieur d'un navire compte, et un clou n'a pas d'intérieur.", criticism: "Mais une bûche de bois pleine n'a pas de poches d'air, et elle flotte. Et un navire « plein d'air » coule dès qu'un trou laisse entrer l'eau, alors que l'acier n'a pas changé. L'air seul ne suffit donc pas.", refutation_test: "Si l'air est la cause, une boîte d'acier fermée pleine d'air flotterait-elle toujours, quelle que soit sa taille ?" }, 'ships2')],
    [/shape|flat|wide|big|large|forme|plat|large|grand|surface/i, R('weakened', 3, 3,
      { strength: 'Good instinct: shape does matter here.', criticism: 'But hammer the nail into a wide, flat, thin sheet and it still sinks. So "wide" or "flat" is not enough. What exactly about the shape of a ship matters?', refutation_test: 'If width were the cause, would a large flat steel plate float? Try it in your mind.' },
      { strength: 'Bonne intuition : la forme compte vraiment ici.', criticism: "Mais aplatis le clou en une grande feuille fine et elle coule quand même. « Large » ou « plat » ne suffit donc pas. Qu'est-ce qui compte exactement dans la forme d'un navire ?", refutation_test: 'Si la largeur était la cause, une grande plaque d\'acier plate flotterait-elle ? Essaie dans ta tête.' }, 'ships2')],
    [/light|weigh|heavy|léger|lourd|poids/i, R('refuted', 2, 2,
      { strength: '', criticism: 'The ship is about ten billion times heavier than the nail, yet the ship floats and the nail sinks. So "light things float" is refuted by the very problem you are trying to solve.', refutation_test: 'Can you find something very heavy that floats, and something very light that sinks?' },
      { strength: '', criticism: "Le navire est environ dix milliards de fois plus lourd que le clou, et pourtant c'est lui qui flotte. « Les choses légères flottent » est réfuté par le problème même que tu veux résoudre.", refutation_test: 'Peux-tu trouver un objet très lourd qui flotte, et un objet très léger qui coule ?' }, 'ships2')],
    [/push|displac|archim|pouss|volume|densit|déplac|water.*(up|weight)/i, R('survives', 5, 4,
      { strength: 'Strong: this connects the ship to the water it pushes aside, which a nail barely does.', criticism: 'This is hard to vary, and it explains both the ship and the nail. But a good explanation should predict things you have not tested yet, in situations that are different from the original one.', refutation_test: 'Your idea predicts something about the waterline. What should change if the water itself were heavier?' },
      { strength: "Solide : cela relie le navire à l'eau qu'il déplace, ce que le clou fait à peine.", criticism: "C'est difficile à varier, et ça explique à la fois le navire et le clou. Mais une bonne explication doit prédire des choses pas encore testées, dans des situations différentes.", refutation_test: "Ton idée prédit quelque chose sur la ligne de flottaison. Que devrait-il changer si l'eau elle-même était plus lourde ?" }, 'ships3')],
  ],
  moon: [
    [/shadow|ombre|eclipse|éclipse/i, R('refuted', 2, 4,
      { strength: 'Bold and testable: a shadow really can hide part of something.', criticism: "If Earth's shadow made the phases, the dark part would always face away from the Sun. But we see a thin crescent Moon close to the Sun just after sunset, where Earth's shadow cannot reach. And when Earth's shadow really does fall on the Moon, we call it an eclipse: rare, and reddish.", refutation_test: 'Where in the sky is the crescent Moon compared to the Sun? Could Earth be between them?' },
      { strength: 'Audacieux et testable : une ombre peut bien cacher une partie de quelque chose.', criticism: "Si l'ombre de la Terre faisait les phases, la partie sombre serait toujours à l'opposé du Soleil. Or on voit un fin croissant près du Soleil juste après son coucher, là où l'ombre de la Terre ne peut pas aller. Et quand l'ombre de la Terre tombe vraiment sur la Lune, c'est une éclipse : rare et rougeâtre.", refutation_test: 'Où est le croissant de Lune dans le ciel par rapport au Soleil ? La Terre peut-elle être entre les deux ?' }, 'moon2')],
    [/cloud|nuage/i, R('refuted', 1, 2,
      { strength: '', criticism: 'Clouds come and go in hours and differ from city to city, but the Moon\'s phase is the same for everyone on Earth on the same night, and follows a perfect monthly rhythm.', refutation_test: 'Would two people in different countries see the same phase on the same night?' },
      { strength: '', criticism: "Les nuages vont et viennent en quelques heures et varient d'une ville à l'autre, mais la phase de la Lune est la même pour tout le monde sur Terre la même nuit, avec un rythme mensuel parfait.", refutation_test: 'Deux personnes dans des pays différents voient-elles la même phase la même nuit ?' }, 'moon2')],
    [/lit|light|half|angle|position|orbit|side|éclair|moitié|tourne|soleil|sun/i, R('survives', 5, 4,
      { strength: 'This survives: the Moon is always half lit by the Sun, and we see different amounts of that lit half.', criticism: 'Hard to vary and it explains the crescent near the Sun. Now push it further: a good explanation should tell you what you would see from somewhere you have never been.', refutation_test: 'If you are right, during a new Moon, what would an astronaut on the Moon see when looking at Earth?' },
      { strength: 'Ça survit : la Lune est toujours à moitié éclairée par le Soleil, et nous voyons une part plus ou moins grande de cette moitié.', criticism: "Difficile à varier, et ça explique le croissant près du Soleil. Pousse plus loin : une bonne explication doit dire ce que tu verrais depuis un endroit où tu n'es jamais allé.", refutation_test: 'Si tu as raison, pendant la nouvelle Lune, que verrait un astronaute sur la Lune en regardant la Terre ?' }, 'moon3')],
  ],
};
RULES.seasons2[0][1] = RULES.seasons.find(r => r[1].nextKey === 'seasons3')[1];
RULES.ships2 = [RULES.ships.find(r => /push/.test(r[0].source)), RULES.ships.find(r => /shape/.test(r[0].source))];
RULES.moon2 = RULES.moon.filter(r => /lit/.test(r[0].source) || /shadow/.test(r[0].source));

RULES.seasons3 = [
  [/equat|équat|tropic|no season|pas de saison|same all year|toute l'année|pole|pôle/i, R('survives', 5, 5,
    { strength: 'A risky prediction, and it checks out: near the equator the year is close to one long season, and the poles swing from months of daylight to months of night.', criticism: 'Your explanation now reaches places you have never been, which is the mark of a good one. But it raises a puzzle of its own about the poles.', refutation_test: 'If someone measured big summer/winter swings right on the equator, your explanation would be in trouble. Do they find that?' },
    { strength: "Une prédiction risquée, et elle se vérifie : près de l'équateur, l'année ressemble à une seule longue saison, et les pôles alternent des mois de jour et des mois de nuit.", criticism: "Ton explication atteint maintenant des endroits où tu n'es jamais allé : c'est la marque d'une bonne explication. Mais elle soulève une nouvelle énigme sur les pôles.", refutation_test: "Si l'on mesurait de grands écarts été/hiver juste sur l'équateur, ton explication serait en difficulté. Est-ce le cas ?" }, null,
    { en: 'In polar summer the Sun shines 24 hours a day. So why is it still colder there than in Paris?', fr: "En été polaire, le Soleil brille 24 heures sur 24. Alors pourquoi y fait-il quand même plus froid qu'à Paris ?" })],
];
RULES.ships3 = [
  [/low|down|plus bas|enfonc|deeper/i, R('weakened', 3, 4,
    { strength: 'You made a clear, testable prediction. Good.', criticism: 'Check it against your own explanation: the ship sinks in until the water it pushes aside weighs as much as the ship. If every litre of water is heavier, does the ship need to push aside more litres, or fewer?', refutation_test: 'Try it: does an egg sink or float in very salty water?' },
    { strength: 'Tu as fait une prédiction claire et testable. Bien.', criticism: "Confronte-la à ta propre explication : le navire s'enfonce jusqu'à ce que l'eau déplacée pèse autant que lui. Si chaque litre d'eau est plus lourd, faut-il en déplacer plus, ou moins ?", refutation_test: "Essaie : un œuf coule-t-il ou flotte-t-il dans de l'eau très salée ?" }, 'ships3')],
  [/higher|high|plus haut|monte|float more|flotte plus/i, R('survives', 5, 5,
    { strength: 'A bold prediction that follows from your explanation, and the Dead Sea agrees: people float there without trying.', criticism: 'Your explanation keeps working in new situations. Now test it against a ship that does sink.', refutation_test: 'If ships sat lower in very salty water, your explanation would be refuted. What would you measure?' },
    { strength: "Une prédiction audacieuse qui découle de ton explication, et la mer Morte lui donne raison : on y flotte sans effort.", criticism: "Ton explication marche encore dans de nouvelles situations. Teste-la maintenant contre un navire qui coule.", refutation_test: "Si les navires s'enfonçaient plus dans l'eau très salée, ton explication serait réfutée. Que mesurerais-tu ?" }, null,
    { en: 'When a hole lets water into a ship, the steel weighs exactly the same. So why does it sink?', fr: "Quand un trou laisse entrer l'eau dans un navire, l'acier pèse exactement pareil. Alors pourquoi coule-t-il ?" })],
];
RULES.moon3 = [
  [/dark|new moon|invisible|nouvelle|sombre|noir|full earth|terre pleine|pleine/i, R('survives', 5, 5,
    { strength: 'Exactly the kind of risky prediction a good explanation makes, and astronauts have confirmed it: a "full Earth" hangs in the Moon\'s sky at new Moon.', criticism: 'Your explanation survives every test so far. But if the Moon passes between us and the Sun every month, something else should happen every month too. Does it?', refutation_test: 'What would you expect to see in the daytime sky if the Moon lined up exactly with the Sun?' },
    { strength: "C'est exactement le type de prédiction risquée d'une bonne explication, et les astronautes l'ont confirmée : une « pleine Terre » brille dans le ciel lunaire à la nouvelle Lune.", criticism: "Ton explication survit à tous les tests jusqu'ici. Mais si la Lune passe entre nous et le Soleil chaque mois, autre chose devrait arriver chaque mois. Est-ce le cas ?", refutation_test: "Que verrais-tu dans le ciel en plein jour si la Lune s'alignait exactement avec le Soleil ?" }, null,
    { en: 'If the Moon goes around us every month, why is there not a solar eclipse every month?', fr: "Si la Lune tourne autour de nous chaque mois, pourquoi n'y a-t-il pas une éclipse de Soleil chaque mois ?" })],
];

const GENERIC = {
  en: { strength: 'You committed to a guess. That is the first step every discovery takes.', criticism: 'Right now your conjecture could be changed in many details and still "explain" the same thing, which makes it easy to vary. A good explanation sticks its neck out: it forbids some things from happening.', refutation_test: 'Name one thing that, if you observed it, would prove your guess wrong.', new_problem: 'What does your guess predict that a rival guess does not?' },
  fr: { strength: "Tu t'es engagé sur une hypothèse. C'est la première étape de toute découverte.", criticism: "Pour l'instant, ta conjecture pourrait changer sur bien des détails et « expliquer » toujours la même chose : elle est facile à varier. Une bonne explication prend des risques : elle interdit que certaines choses arrivent.", refutation_test: 'Cite une chose qui, si tu l\'observais, prouverait que tu as tort.', new_problem: 'Que prédit ton hypothèse qu\'une hypothèse rivale ne prédit pas ?' },
};

export function offlineCritique(key, conjecture, lang, problemText) {
  const rules = RULES[key] || [];
  for (const [re, r] of rules) {
    if (r && re.test(conjecture)) {
      const next = PROBLEMS.find(p => p.key === r.nextKey);
      return { status: r.status, hard_to_vary: r.hard_to_vary, boldness: r.boldness, ...r[lang], new_problem: next ? next[lang].q : (r.newText ? r.newText[lang] : GENERIC[lang].new_problem), nextKey: r.nextKey, offline: true };
    }
  }
  const vague = conjecture.trim().split(/\s+/).length < 6;
  return { status: 'weakened', hard_to_vary: vague ? 1 : 2, boldness: vague ? 1 : 3, ...GENERIC[lang], offline: true, nextKey: null };
}
