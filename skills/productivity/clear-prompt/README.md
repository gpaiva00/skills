# clear-prompt

An AI agent skill that turns a colloquial request, in any language, into one clear, structured prompt written in **simplified technical language**.

It does not translate. It finds what the user means, resolves the ambiguities, adds a little project context, and writes the prompt in the same language as the user.

| The user writes | The prompt comes out in |
|---|---|
| Colloquial Brazilian Portuguese | PTS (Português Técnico Simplificado) |
| Colloquial English | Simplified English |
| Another language | That language, with the same principles |

The style follows the principles of [ASD-STE100](https://www.asd-ste100.org) (Simplified Technical English): short sentences, active voice, one idea per sentence, one word per concept.

## What it does

1. **Finds the intent.** "ta lento" becomes a performance problem, and the prompt asks which one.
2. **Resolves ambiguities.** Each vague word becomes a measurable one, or a stated assumption.
3. **Reads minimal context.** At most 3 read-only lookups: the file the user names, `CLAUDE.md` or `AGENTS.md`, and one search.
4. **Writes the prompt.** Structure: Purpose, Context, Requirements, Constraints, Expected deliverable, Edge cases, Response style.
5. **Stops.** It delivers the prompt and the assumptions. It does not do the task.

The last section, `Response style`, tells the agent to answer in the same simplified style.

## Two ways to use the style

1. **Per request:** the skill writes the prompt and ends it with the `Response style` section.
2. **Always on:** paste a block into your `CLAUDE.md` or `AGENTS.md` so every reply follows the style.
   - Portuguese block: `references/style-pt-br.md`
   - English block: `references/style-en.md`

## Install

```bash
npx skills@latest add gpaiva00/skills --skill clear-prompt
```

## Evidence

The blocks were tuned with a blind benchmark. In the chosen Portuguese variant, replies were about 25% shorter, with no bold, headers, or table clutter, and the judge scored them level with the baseline. See [`/evals`](/evals/RESULTS.md).

## Credits

- [SimpleEnglish](https://github.com/AminBlg/SimpleEnglish) (MIT): the reply rules and the way of measuring what a reader sees.
- [portugues-tecnico-simplificado](https://github.com/gusthanks/portugues-tecnico-simplificado) (MIT): the Portuguese verb rules and the filter against filler.
- ASD-STE100 is a trademark of ASD. This skill is not an official ASD document, does not certify compliance, and does not include the official dictionary.
