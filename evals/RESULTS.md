# Results

Model: Claude Sonnet, headless (`claude -p`), no tools. 12 Portuguese questions and 10 English questions about everyday development topics. One generation per cell unless noted.

## Portuguese: seven variants of the block (12 questions, one run)

| Variant | Words | Bold | Headers | List items | Table rows | Closing offers | Judge wins (variant / baseline) |
|---|---:|---:|---:|---:|---:|---:|---|
| A. No block | 341 | 8.3 | 3.8 | 10.3 | 2.7 | 1.1 | n/a |
| B. First block (v1) | 293 | 5.2 | 3.2 | 13.6 | 2.7 | 0.4 | 10 / 14 |
| C. Micro (max 6 sentences) | 145 | 0 | 0 | 2.8 | 0 | 0.1 | 3 / 21 |
| D. Micro + self-check | 127 | 0 | 0 | 1.8 | 0 | 0.1 | 6 / 18 |
| E. Long (about 50 rules) | 247 | 2.5 | 2.2 | 10.8 | 1.1 | 0.2 | 7 / 17 |
| **F. Adaptive (chosen)** | **256** | **0** | **0** | **5.8** | **0.4** | **0.1** | **13 / 11** |
| G. Adaptive + self-check | 259 | 0 | 0 | 7.2 | 0 | 0 | 11 / 13 |

Each judge cell is 24 comparisons (12 questions, both orders). Judge scores from 0 to 10, variant against baseline:

| Variant | Correctness | Clarity |
|---|---|---|
| B | 8.33 / 8.75 | 8.67 / 8.17 |
| C | 7.62 / 9.04 | 8.83 / 8.04 |
| D | 7.79 / 9.06 | 8.92 / 7.92 |
| E | 8.29 / 8.98 | 8.67 / 8.25 |
| F | 8.46 / 8.83 | 8.83 / 8.21 |
| G | 8.46 / 8.79 | 8.62 / 8.29 |

- **Short rule sets win.** The long set (E) moved formatting less than F, and the judge preferred the baseline 17 to 7.
- **A fixed length cap loses content.** C and D cut causes, commands, and risks in diagnosis and plan questions (correctness 7.6 against 9.0).
- **F sizes the reply to the question.** Concepts get up to 6 sentences. Diagnosis, plans, and how-to keep their causes, steps, commands, and risks.
- **A self-check before sending (G) added nothing** over F and costs tokens on every reply.
- A second run of A, B, and F gave the same pattern: words 359, 281, and 243, with bold and headers at 0 for F.

Reproduced with the scripts in this folder (A and F, one run): words 347 against 260, bold 8.8 against 0, headers 3.8 against 0, table rows 2.4 against 0. Judge: 16 wins for F, 8 for the baseline.

## English: the English block (10 questions, one run)

| Variant | Words | Bold | Headers | List items | Table rows | Judge wins (variant / baseline / tie) |
|---|---:|---:|---:|---:|---:|---|
| A. No block | 353 | 8.9 | 2.3 | 9.9 | 1.5 | n/a |
| F. English block | 282 | 0 | 0 | 5.0 | 0 | 9 / 10 / 1 |

## Prompt tail: the `Response style` line (4 English prompts)

| Line at the end of the prompt | Words | Bold | Headers | Table rows |
|---|---:|---:|---:|---:|
| None | 772 | 13.8 | 5.8 | 11.8 |
| One short sentence about style | 634 | 19.8 | 7.0 | 7.8 |
| The full line used by `clear-prompt` | 292 | 0 | 0 | 0 |

A short style sentence made the reply use more bold. The full line carries the same rules as the block.

## Limits

- One model, one or two generations per cell, small question sets.
- The block enters as a system prompt. A real `CLAUDE.md` reaches the model as user context, so the effect can be smaller.
- Formatting metrics come from simple scripts. They do not check facts. The judge is the same model family as the replies.
- Informal developer questions only. Marketing text, long documents, and agent-to-agent messages are not covered.
