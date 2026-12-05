// The prompt players give to the best AI chatbot they can use, to write a Popper deck for any topic.
// The AI only writes the deck (offline, once). The game itself never calls an AI.
// {{TOPIC}}, {{LEVEL}} and {{LANGUAGE}} are filled in by the "Create with AI" screen.

export const DECK_PROMPT = `You are designing a deck for POPPER, a learning card game based on Karl Popper's idea that we learn by making bold guesses and letting reality refute them.

TOPIC: {{TOPIC}}
PLAYERS: {{LEVEL}}
LANGUAGE OF ALL PLAYER-FACING TEXT: {{LANGUAGE}}

HOW THE GAME WORKS (so you design for it)
- The player holds THEORY cards: competing explanations of the topic. Each theory makes a definite prediction for every experiment.
- Each round an EXPERIMENT card is revealed: a real experiment, observation or documented case. The player backs one theory and bets on it.
- Reality answers. Every theory in the player's hand that predicted the wrong outcome is REFUTED, whatever the bet.
- After a refutation the player can make a COMEBACK: pick a new theory (cards that "unlock" over time) that must fit EVERY fact seen so far. Or rescue the old theory with an ad hoc EXCUSE (it survives but is worth less).
- After each fact the player picks an INTERPRETATION. The fact is settled; its meaning is open. Each interpretation shows what share of people pick it and a PITFALL card.
- Goal: understand the concept better, not memorise answers. The deck should walk the player from common intuitions, through popular misconceptions, to the best current explanation.

DESIGN RULES
1. Experiments: 5 (3 to 8 allowed), real and well documented, in an order where each one kills at least one theory. The last one is the "boss": a counterexample that defeats the popular wrong idea. Use real names, dates and numbers. Never invent a study, a source or a number. If you are not sure a source exists, choose another experiment.
2. Theories: 6 (3 to 10 allowed).
   - 3 start in the hand ("startHand"): natural first intuitions, each refuted at some point.
   - 1 or 2 "comeback" theories that unlock after an early experiment ("unlock": index of the experiment after which it appears, 0 = after the first). Make one of them good but still refuted by the boss.
   - 1 popular misconception with "consensus": { "share": <realistic % of people who believe it>, "text": "What most people assume" }. It should look attractive and fail a fact the player has already seen, or fail the boss.
   - Exactly ONE theory (the best current explanation) survives every experiment. It unlocks late (e.g. "unlock": 3).
   - Every theory must give a prediction for EVERY experiment in "predicts", even the ones before it unlocks.
3. Outcomes: 2 to 4 per experiment, short, concrete, all plausible beforehand. "result" is the outcome reality actually gave. "specific" is a 3 to 8 word label of that outcome, used as a fact chip.
4. "vague": a hedge that cannot fail ("Something will show up on the screen"). "excuse": the ad hoc patch a believer would use to save a refuted theory.
5. Interpretations: 2 to 4 per experiment. Real, reasonable readings of the fact, no single right answer. "share" = rough % of people (they should add up to about 100). Mark the most common one "consensus": true. Each "pitfall" (1 to 2 sentences) names the trap in that reading, kindly, and suggests what to test next.
6. "visual": always "chat". Tell each experiment as 2 to 4 short lines in "chat": "who" is "lab" (a measurement readout), "you" (a person asking) or "ai" (an AI chatbot answering). "check" is one line that settles what happened (start it with an emoji such as 🔍 or 📏).
7. "habit" (optional): one everyday habit the experiment teaches, if the topic is practical.
8. Write for the PLAYERS above. Plain words, no maths unless they know it. Theory claims under 25 words. Facts under 40 words.
9. ids: lowercase letters/digits only, short (e.g. "ripple", "exp1").
10. Optional, only if the person asks for more variety: add "sets": [{ "id": "b", "name": "Short set name", "experiments": [ ...5 more experiments... ] }]. A set reuses the SAME theories with DIFFERENT real experiments, and must follow rules 1 to 8 on its own (same unlocks, the same single survivor). Give set 1 a name with "setName".

BEFORE YOU ANSWER, CHECK (silently):
- Make a table: rows = theories, columns = experiments, cell = predicted outcome id. Mark where prediction != result.
- Each start-hand theory fails at least once. Exactly one theory never fails. The consensus theory fails. Each experiment refutes at least one theory.
- Every "result" and every "predicts" value is one of that experiment's outcome ids.
- Every source is real.

OUTPUT: only the JSON below, filled in, with no comments and no text before or after it. The player will save it as a .json file and import it into Popper.

{
  "format": "popper-deck/1",
  "id": "short-topic-id",
  "title": "Catchy question-style title",
  "subtitle": "What is X, really? One line.",
  "short": "Topic in 1 to 3 words",
  "author": "Made with AI, checked by <name>",
  "language": "{{LANGUAGE}}",
  "startCoins": 100,
  "startHand": ["a", "b", "c"],
  "theories": {
    "a": { "name": "Short name", "claim": "What this theory says, in one sentence.", "icon": "🔎" },
    "b": { "name": "...", "claim": "...", "icon": "..." },
    "c": { "name": "...", "claim": "...", "icon": "..." },
    "d": { "name": "...", "claim": "...", "icon": "...", "unlock": 0 },
    "e": { "name": "...", "claim": "...", "icon": "...", "unlock": 3, "consensus": { "share": 60, "text": "What most people assume" } },
    "f": { "name": "...", "claim": "...", "icon": "...", "unlock": 3 }
  },
  "experiments": [
    {
      "id": "exp1",
      "title": "Short title",
      "visual": "chat",
      "boss": false,
      "setup": "What we do, in one or two sentences.",
      "question": "What happens?",
      "chat": [
        { "who": "lab", "text": "A readout line" },
        { "who": "lab", "text": "Another readout line" }
      ],
      "check": "🔍 One line that settles it.",
      "vague": "A hedge that cannot fail",
      "outcomes": {
        "x": { "text": "Outcome X, concrete", "specific": "Short label of X" },
        "y": { "text": "Outcome Y, concrete", "specific": "Short label of Y" }
      },
      "result": "x",
      "fact": "What reality showed, in plain words.",
      "evidence": "Real source: who, where, year",
      "habit": "Optional everyday habit",
      "predicts": { "a": "y", "b": "x", "c": "x", "d": "x", "e": "x", "f": "x" },
      "excuse": "The ad hoc excuse a believer would give",
      "interpretations": [
        { "text": "One reading of the fact", "share": 55, "consensus": true, "pitfall": "The trap in this reading, and what to test next." },
        { "text": "Another reading", "share": 30, "pitfall": "..." },
        { "text": "A third reading", "share": 15, "pitfall": "..." }
      ]
    }
  ],
  "future": ["Next topic 1", "Next topic 2"]
}`;

export function fillPrompt({ topic, level, language }) {
  return DECK_PROMPT
    .replaceAll('{{TOPIC}}', (topic || '').trim() || 'a topic of your choice')
    .replaceAll('{{LEVEL}}', (level || '').trim() || 'curious adults and high-school students, no maths')
    .replaceAll('{{LANGUAGE}}', (language || '').trim() || 'English');
}
