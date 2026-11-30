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
| The full line used by `prompt` | 292 | 0 | 0 | 0 |

A short style sentence made the reply use more bold. The full line carries the same rules as the block.

## Validation with `pi` and a real CLAUDE.md (OpenCode Go, `glm-5.3`)

A second agent harness and a second model family. The block is a real `CLAUDE.md` in the working directory, which `pi` loads by itself. The judge is `kimi-k3`, a different family from the generator. One run per cell.

| Language | Variant | Words | Bold | Headers | Table rows | Em-dashes | Judge wins (variant / baseline) | Correctness (var. / base) | Clarity (var. / base) |
|---|---|---:|---:|---:|---:|---:|---|---|---|
| PT (12 q) | No block | 236 | 6.1 | 3.4 | 2.4 | 3.2 | n/a | n/a | n/a |
| PT (12 q) | Block F | 141 | 0 | 0 | 0 | 0 | 11 / 13 | 8.33 / 9.29 | 9.12 / 8.96 |
| EN (10 q) | No block | 234 | 5.7 | 1.9 | 1.1 | 3.2 | n/a | n/a | n/a |
| EN (10 q) | English block | 142 | 0 | 0 | 0 | 0 | 10 / 10 | 8.40 / 8.65 | 9.15 / 8.90 |

- **The `CLAUDE.md` channel works.** Without the block `pi` says the rule does not exist. With it, `pi` quotes the first line.
- **The formatting effect holds on another model:** about 40% fewer words and no bold, headers, tables, or em-dashes.
- **The cost is larger here.** In Portuguese, correctness dropped 0.96 point (8.33 against 9.29), against 0.4 on Claude. The block cuts more on `glm-5.3`. Test your own model before you ship the block to a team.

### Skill `prompt` (4 requests, 2 runs, `glm-5.3`)

Fixture project: `evals/fixtures/project`. Run with `python3 -I scripts/skill_pi.py` (needs `pi`).

| Check | Result |
|---|---|
| Prompt in the language of the request | 8 of 8 |
| Prompt delivered in a code block, with assumptions | 8 of 8 |
| All sections present | 7 of 8 (one run left out `Context` when no context existed. The skill now says to omit it) |
| At most 3 project lookups | 7 of 8 (one run used 4) |
| Reply to the generated prompt in the right language, in a fresh session without the skill | 8 of 8 |
| Reply to the generated prompt without bold | 7 of 8 (one run used bold) |

Two early runs failed because of provider errors, and the harness now retries. A first version of the skill allowed 3 lookups in total, and `pi` still used 4 in some runs, so the text now says that listing a directory counts as a lookup.

## Limits

- One model, one or two generations per cell, small question sets.
- The block enters as a system prompt. A real `CLAUDE.md` reaches the model as user context, so the effect can be smaller.
- Formatting metrics come from simple scripts. They do not check facts. The judge is the same model family as the replies.
- Informal developer questions only. Marketing text, long documents, and agent-to-agent messages are not covered.
