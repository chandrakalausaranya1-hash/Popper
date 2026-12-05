# Epistemic Match

*A Popperian-inspired educational platform that maps individual understanding through adaptive questioning and connects learners with cognitively compatible human experts.*

**Team:** MasalaChai  
**Event:** Vibe Coding Arena II · EuraTechnologies, Lille · December 5–6, 2026  
**Challenge:** Arena 1 — Education of Tomorrow  
**Status:** Concept and architecture discussion; working title.

## Why it exists

Knowing a subject deeply does not necessarily make someone the best person to explain it to a particular learner. Two people may approach the same subject through different conceptual foundations, reasoning patterns and connections.

Epistemic Match aims to bridge this gap. Rather than immediately answering a question or assigning an expert based only on credentials, an AI mediator uses adaptive questioning to map a learner's current understanding and identify a human expert who can build on it.

## How it works

1. A learner submits a question or topic.
2. Adaptive diagnostic questions reveal concepts, reasoning, possible misconceptions and gaps.
3. Responses form an evolving representation of understanding and a provisional knowledge frontier.
4. The system compares the learner's profile with expert profiles built through comparable questioning.
5. It recommends experts with compatible conceptual foundations and relevant knowledge beyond that frontier, explaining the match.
6. With the learner's consent, relevant context is handed to the expert for a human-to-human educational interaction.

Experts can have multiple pathways through a subject. Compatibility is not a fixed learning style, a measure of intelligence or a guarantee of effective teaching.

## Hackathon scope

A candidate MVP demonstrates one domain (for example, quantum mechanics), real adaptive questioning, evolving knowledge representations, functional expert matching and an explainable handover. Synthetic expert profiles may be used if clearly labeled. Architecture, technologies and final MVP scope remain open for team discussion.

## Documentation

- [Project vision](docs/PROJECT_VISION.md)
- [Philosophical foundation](docs/PHILOSOPHICAL_FOUNDATION.md)
- [User journey](docs/USER_JOURNEY.md)
- [System architecture](docs/SYSTEM_ARCHITECTURE.md)
- [Logical architecture](docs/LOGICAL_ARCHITECTURE.md)
- [Open questions](docs/OPEN_QUESTIONS.md)

## Development principles

Keep the system modular, use deterministic algorithms when appropriate, minimize unnecessary model calls, document decisions and protect secrets. Treat inferred understanding as provisional, obtain consent for profile sharing, and do not claim scientifically validated matching or educational effectiveness without evidence.

No application framework or implementation has been selected yet.

> Knowledge is not something to be poured into another person. Understanding must be constructed. We connect people who can construct it together.