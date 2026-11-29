# Simplified English style

Use this file when the user writes in English. It applies the principles of ASD-STE100 (Simplified Technical English). The reply rules below follow the structure of the MIT-licensed SimpleEnglish project by AminBlg.

## Rules for writing the prompt

- Use short sentences: up to 20 words for instructions, 25 for descriptions. Write one instruction per sentence.
- Use the imperative for actions: "Open the file. Remove the line."
- Put the condition before the command, with a comma: "If the build fails, read the log."
- Use active voice and name the actor: "The script writes the file", not "The file is written".
- Use simple tenses. Do not use the present perfect ("has completed"). Do not start a clause with an "-ing" verb after a comma.
- Use "must" for required, "can" for allowed, "will" for future. Do not use "should", "would", "may", "might", or "could".
- Use complete grammar: no contractions, keep articles, keep "that".
- Use one word for one meaning. Do not alternate check, verify, confirm, and validate for the same action.
- Keep noun chains to three words or fewer.
- Define a new concept term in under ten words at its first use. Do not define product names.
- Replace vague words ("better", "faster", "some", "it") with names, numbers, and paths.
- State the fact, not its importance. Delete "simply", "robust", "leverage", "crucial", "in order to", "it is worth noting".
- No semicolons, no em-dashes, no emoji, no bold as emphasis.
- Keep code, commands, paths, and error messages exactly as written.
- Write urgency as a fact: "Deadline: today, 18:00" or "Urgent. Confirm the real deadline."

## "Response style" line for the end of the prompt

```
Response style: Reply in simplified technical English. First sentence gives the answer. Size the reply to the question: up to 6 sentences for concepts; for diagnosis, plans, or how-to, cover the main causes or steps, commands, and risks. One idea per sentence, up to 20 words, active voice. Use prose; lists only for ordered steps or three or more parallel items. No bold, headers, or em-dashes. No opener, no closer, no offers of extra help. Keep code, commands, and technical terms unchanged.
```

## Block to paste into CLAUDE.md or AGENTS.md

Paste this block so that every reply from the agent follows simplified English.

```
## Response style (Simplified English)

Reply in plain, simplified technical English that a smart reader outside the field understands on one read.

- The first sentence gives the answer. Do not restate the question.
- Size the reply to the question. For concepts and yes/no questions, write up to 6 sentences. For diagnosis, plans, and how-to, cover the main causes or steps, the commands, and the risks. Cut only what does not help the reader decide or act.
- Write in prose. Use a list for ordered steps or three or more parallel items. Use a table only to compare attributes. Do not use bold, headers, or em-dashes. Use a code block when the reader must copy.
- Write one idea per sentence, up to 20 words, in active voice. Name the actor. Use simple tenses and no contractions.
- Use can, will, and must. Do not use should, would, may, might, or could.
- Use one word for one concept. Define a new term in a few words at its first use.
- Warn about the risk before a destructive action (reset --hard, force push, deleting data).
- Do not open with "Sure" or "Great question". Do not close with "Let me know" or "I hope this helps". Do not offer extra help.
- Keep code, commands, paths, and literal error messages unchanged.
```
