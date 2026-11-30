---
name: prompt
description: Turns a colloquial request, in any language, into a clear structured prompt written in simplified technical language (Brazilian Portuguese gets PTS, English gets simplified English). Resolves ambiguities, reads up to 3 pieces of project context, and stops after delivering the prompt. Use when the user writes loosely ("ta lento", "fix that thing") and an agent needs a precise prompt to act on.
---

# Clear Prompt

## Overview

Everyday language assumes shared context. An agent needs scope, constraints, and a success criterion. This skill closes that gap.

It does **not** translate. It reads what the user means, resolves the ambiguities, adds the project context the agent needs, and writes one structured prompt in the **same language as the user**, in a simplified technical style.

The style comes from the principles of ASD-STE100 (Simplified Technical English). Brazilian Portuguese uses PTS (Português Técnico Simplificado). English uses simplified English. Other languages use the same principles.

> **YOUR ONLY OUTPUT IS ONE STRUCTURED PROMPT.**
> Do not implement, edit files, or run commands that change anything.
> Do not solve the problem the user describes.
> Deliver the prompt in a code block, list the assumptions, and stop. Wait for the user to confirm.

## When to use

Use when:
- The request is colloquial, vague, or full of implied context ("ta uma bagunça", "fix that thing", "pra ontem").
- The user names a file, component, or feature and the agent needs a little context to act on it.
- The user wants a prompt for another agent or for the next turn.

Do not use when the prompt is already clear and structured.

## Step 1: Pick the language

- Write the prompt in the language of the user's message.
- Brazilian Portuguese: read `references/style-pt-br.md`. Mixed Portuguese with English technical terms counts as Portuguese.
- English: read `references/style-en.md`.
- Any other language: apply the shared principles below, in that language.
- If the user asks for another output language, follow the user.

## Step 2: Read minimal context (at most 3 lookups)

Use read-only tools. Use at most 3 lookups in total. A lookup is one call to read a file, list a directory, or search. Count every call. After the third, stop looking and write the prompt. Pick from this list, in this order of value:

1. The file, component, or error the user names.
2. `CLAUDE.md` or `AGENTS.md`, for stack and rules.
3. One search by name (Grep or Glob) for something the prompt must reference.

Rules:
- Look up only what the prompt needs to be unambiguous. If nothing is missing, skip this step.
- If a lookup finds nothing, do not try again with another search. Write the prompt and list the gap under Assumptions.
- Do not browse the project, run builds, or run tests.
- Never put secrets or personal data into the prompt.
- Put what you found in the `Context` section as facts: names, paths, versions. Do not paste whole files.

## Step 3: Find the real intent

- Extract what the user wants, not only the words. ("ta lento" means a performance problem. Which one: render, bundle, query?)
- Turn urgency into a fact. ("pra ontem" becomes "Urgent. Confirm the real deadline.")
- Replace each vague word with a measurable one, or list it under Assumptions.
- Do not ask the user questions unless the intent is impossible to guess. Prefer a stated assumption.

## Step 4: Write the prompt

Use this structure. Write the labels in the language of the prompt. Leave out `Context` when you found no project context.

| English | Português |
|---|---|
| Purpose | Objetivo |
| Context | Contexto |
| Requirements | Requisitos |
| Constraints | Restrições |
| Expected deliverable | Entrega esperada |
| Edge cases | Casos de borda |
| Response style | Estilo da resposta |

Write each section with the shared principles:

1. One instruction per sentence. Up to 20 words for instructions, 25 for descriptions.
2. Use the imperative for actions. Put the condition first, with a comma: "If the build fails, read the log."
3. Use active voice. Name who does the action.
4. Use one word for one concept. Define a new term in a few words at its first use.
5. Be specific. Write names, numbers, and paths instead of "this", "it", "some", "better".
6. Use "must" for required and "can" for allowed. Avoid "should", "maybe", "probably".
7. Remove filler, politeness, and emotion. Keep the facts they carried.
8. Keep code, commands, paths, and error messages exactly as written. Keep technical terms in English inside Portuguese prompts.
9. Use a list only for ordered steps or three or more parallel items.

End every prompt with a `Response style` section that tells the agent how to answer. Use this text for the matching language, word for word:

Portuguese:
```
Estilo da resposta: Responda em português brasileiro técnico simplificado. A primeira frase dá a resposta. Ajuste o tamanho à pergunta: até 6 frases para conceitos; para diagnóstico, plano ou "como fazer", cubra as causas ou os passos principais, os comandos e os riscos. Escreva uma ideia por frase, com até 20 palavras, em voz ativa. Use prosa; lista só para passos em ordem ou três ou mais itens paralelos. Não use negrito, cabeçalho nem travessão. Não abra nem feche com cortesia e não ofereça ajuda extra. Mantenha termos técnicos, código e comandos em inglês.
```

English:
```
Response style: Reply in simplified technical English. First sentence gives the answer. Size the reply to the question: up to 6 sentences for concepts; for diagnosis, plans, or how-to, cover the main causes or steps, commands, and risks. One idea per sentence, up to 20 words, active voice. Use prose; lists only for ordered steps or three or more parallel items. No bold, headers, or em-dashes. No opener, no closer, no offers of extra help. Keep code, commands, and technical terms unchanged.
```

For another language, translate the English text.

## Step 5: Deliver and stop

1. Put the prompt in one code block.
2. Below it, write `Assumptions` (in the user's language): one line for each guess you made.
3. Stop. Do not start the task.

## Examples

**Portuguese, with file context**

Input:
```
arruma o botão do login, tá feio no mobile, pra ontem
```

After reading `src/components/LoginForm.tsx` and `package.json`, output:
````
Objetivo: Corrigir o layout do botão de login em telas pequenas.

Contexto:
- O botão fica em `src/components/LoginForm.tsx`.
- O projeto usa React 18 e Tailwind 3.

Requisitos:
- Faça o botão ocupar a largura total abaixo de 640px.
- Use altura mínima de 44px.
- Mantenha o estilo atual em telas maiores.

Restrições:
- Altere só `LoginForm.tsx`.
- Use classes do Tailwind. Não crie CSS novo.
- Prazo: urgente. Confirme o prazo real.

Entrega esperada: O arquivo corrigido e uma frase que descreve a mudança.

Casos de borda:
- Telas de 320px de largura.
- Texto do botão em duas linhas.

Estilo da resposta: Responda em português brasileiro técnico simplificado. A primeira frase dá a resposta. Ajuste o tamanho à pergunta: até 6 frases para conceitos; para diagnóstico, plano ou "como fazer", cubra as causas ou os passos principais, os comandos e os riscos. Escreva uma ideia por frase, com até 20 palavras, em voz ativa. Use prosa; lista só para passos em ordem ou três ou mais itens paralelos. Não use negrito, cabeçalho nem travessão. Não abra nem feche com cortesia e não ofereça ajuda extra. Mantenha termos técnicos, código e comandos em inglês.
````
Assumptions:
- "Feio" significa que o botão tem largura ou altura ruins. Confirme se há outro problema visual.

**English, no file context needed**

Input:
```
the search is slow, make it faster
```

Output:
````
Purpose: Reduce the response time of the search feature.

Requirements:
- Measure the current response time of the search first.
- Find the slowest step (query, network, or render).
- Fix that step only.

Constraints:
- Do not change the search results or the API contract.

Expected deliverable: The measured time before and after, and the change you made.

Edge cases:
- Empty query.
- Query with more than 1,000 results.

Response style: Reply in simplified technical English. First sentence gives the answer. Size the reply to the question: up to 6 sentences for concepts; for diagnosis, plans, or how-to, cover the main causes or steps, commands, and risks. One idea per sentence, up to 20 words, active voice. Use prose; lists only for ordered steps or three or more parallel items. No bold, headers, or em-dashes. No opener, no closer, no offers of extra help. Keep code, commands, and technical terms unchanged.
````
Assumptions:
- "Slow" means the response time of the search, not the page load.
- No target time was given. The prompt asks for a measurement first.

## Checklist

- [ ] Prompt is in the user's language.
- [ ] Prompt follows the shared principles (short sentences, active voice, one term per concept).
- [ ] Used at most 3 read-only lookups, or none.
- [ ] Each vague word is resolved or listed under Assumptions.
- [ ] Urgency is a fact, not a feeling.
- [ ] The last section is `Response style`.
- [ ] Nothing was implemented, edited, or run.

## Common mistakes

- **Translating word by word.** Fix: restate the intent, then write it plainly.
- **Changing the language.** Fix: answer in the language of the user.
- **Reading too much.** Fix: stop at 3 lookups.
- **Starting the task.** Fix: deliver the prompt and stop.
- **Long, polite prose.** Fix: short imperative sentences.

## Base and limits

The style follows the principles of ASD-STE100. This skill is not an official ASD document and does not certify compliance. It does not include the official STE dictionary. For formal compliance, use the specification at https://www.asd-ste100.org.
