# Logical Architecture

Epistemic Match turns a learner's question into a provisional understanding map, uses that map to recommend a human expert, and shares an approved summary with the selected expert. The [system architecture](SYSTEM_ARCHITECTURE.md) introduces the components. This document defines what each component receives, produces, and decides.

## Flow

```mermaid
flowchart TD
    L["Learner question and goal"] --> D["Adaptive diagnostic"]
    D -->|Response evidence| M["Understanding map"]
    M -->|Unresolved relevant concept| D
    M --> R["Learner review"]
    R -->|Reviewed map| K["Match and explain"]
    E["Expert profiles"] --> K
    K --> H{"Approve this handover?"}
    H -->|Yes| X["Selected expert receives approved summary"]
    H -->|No| N["Return to match results"]
```

## Component contracts

| Component | Receives | Produces or decides |
| --- | --- | --- |
| Diagnostic mediator | Topic, learner goal, prior answers, prompt history, and current map | Asks a follow-up that can resolve a relevant uncertainty. Ends the diagnostic when there is enough evidence to review the map, the question limit is reached, or the learner stops. |
| Understanding map | Learner responses and corrections | Records which concepts the learner can explain, where reasoning is uncertain, and what remains unassessed. Links each inference to the response that supports it. |
| Expert profiles | Subject coverage, conceptual pathways, availability, and profile provenance | Provides one or more pathways per expert, including foundational concepts and topics the expert can help the learner explore next. |
| Matching and explanation | Reviewed map, learner goal, and available expert profiles | Returns a shortlist with the pathway, shared foundations, relevant next step, and uncertainty for each recommendation. |
| Consent and handover | Selected expert, learner-edited summary, and explicit approval | Shares the approved summary for that specific recipient. A change to the recipient or summary requires fresh approval. |

## What the system keeps track of

| Record | Key information |
| --- | --- |
| Diagnostic session | Topic, learner goal, prompts already asked, response references, and why the session ended. |
| Response evidence | Prompt, learner answer, and any clarification. Raw answers stay within the diagnostic unless the learner explicitly includes an excerpt in the handover. |
| Understanding map | Session and revision, concept observations, supporting response references, learner corrections, and the provisional frontier. The frontier contains unresolved concepts relevant to the learner's goal. |
| Expert profile | Topic coverage, availability, and one or more pathways, each with a starting foundation and a possible next concept. Mark synthetic profiles clearly. |
| Match result | Expert and pathway, map revision used to make the match, explanation, and any missing evidence. |
| Handover | Selected expert, exact summary approved by the learner, and sharing status. |

Keep **unassessed** concepts distinct from concepts where a learner has expressed uncertainty or offered conflicting evidence. When the evidence is ambiguous, ask for clarification or carry that uncertainty into the explanation.

## How decisions are made

1. **Ask for evidence.** Prefer a question that reveals the learner's reasoning about a concept tied to their goal. Use the resulting answer to update the map before choosing the next question.
2. **Review the map.** Let the learner correct inferred statements and clarify their goal. Recompute any recommendations if the reviewed map changes.
3. **Filter and compare.** Start with available experts who cover the topic. Compare each expert's pathways against the learner's evidenced foundations and the concepts they want help with. Consider shared ground and what the expert can help the learner understand next.
4. **Explain the match.** Name the shared foundation and the proposed next concept. Flag gaps in evidence. If there is no suitable pathway, show that outcome and let the learner refine the question or revisit the diagnostic.
5. **Share by consent.** Show the recipient and exact summary before sending. If the learner declines, return to the recommendations without sharing. If delivery fails, show a failed state and let the learner retry without creating duplicate handovers.

## Example

A learner asks why measuring which slit a particle passed through affects the interference pattern. Their answers indicate that they can explain the basic interference pattern, but they are unsure what counts as a measurement in this setup. The system recommends an expert whose pathway starts with interference and then explores which-path information. The learner can correct the inferred difficulty and approve a short summary for that expert.

For the hackathon, demonstrate this flow in one subject with a small set of clearly labeled sample expert profiles. Show the follow-up question, a change to the map, the reason for the recommendation, and the consent step. Framework, storage, and model choices remain open.
