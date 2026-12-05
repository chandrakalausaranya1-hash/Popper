# System Architecture

This document describes conceptual components and information flow only. It does not select a framework, provider, database or implementation.

## Components

### Learner interface
Collects the learner's question and goals, presents diagnostic questions, and lets the learner inspect and correct their understanding summary.

### Diagnostic mediator
Selects the next question based on the learner's previous responses and the concepts that remain uncertain. It records evidence and uncertainty rather than assigning a score.

### Understanding map
Maintains a topic-specific, revisable representation of concepts, explanations, examples, open questions and possible misconceptions. Every inferred item should be traceable to learner responses.

### Expert profile
Represents an expert's subject knowledge, availability and possible conceptual pathways. Profiles should be built from comparable evidence where practical, and may contain more than one pathway through a topic.

### Matching and explanation
Compares the learner's current map and stated goal with expert profiles. It returns a small set of candidates with reasons, trade-offs and uncertainty. The system should not present a match as a guarantee.

### Consent and handover
Lets the learner review exactly what will be shared. Only approved information is sent to the selected expert. Consent is specific to the handover and can be withheld.

## Conceptual flow

1. The learner submits a question and goal.
2. The mediator asks diagnostic questions and records responses.
3. The understanding map is updated as new evidence arrives.
4. The learner reviews and edits the map.
5. Matching considers the map, goal and available expert profiles.
6. The learner reviews match explanations and chooses whether to proceed.
7. A consented summary is shared with the selected expert.

## Data boundaries

- Keep raw diagnostic answers separate from the learner-facing summary.
- Share the minimum context needed for the chosen interaction.
- Make the purpose of each stored field clear.
- Avoid inferring sensitive personal attributes.
- Define retention and deletion behavior before collecting real user data.
- Label synthetic expert profiles and simulated outcomes in any prototype.

## Open implementation decisions

Storage, identity, model provider, question-generation strategy, matching representation, deployment and evaluation remain undecided. The hackathon team should choose only what is needed to demonstrate and assess the core journey.