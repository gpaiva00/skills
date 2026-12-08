# Skills

![Bloco para CLAUDE.md: respostas do agente 40% mais curtas](assets/cover.png)

Skills for AI agents. Straight from my `.claude` directory.

## Quickstart

```bash
npx skills@latest add gpaiva00/skills
```

## Skills

### Productivity

- **[prompt](/skills/productivity/prompt/SKILL.md)** — Turns a colloquial request, in any language, into a clear structured prompt in simplified technical language (PTS for Portuguese, simplified English for English). Resolves ambiguities, reads up to 3 pieces of project context, and includes paste-ready `CLAUDE.md` blocks for simplified replies.
- **[pt-prompt](/skills/productivity/pt-prompt/SKILL.md)** — *Deprecated, use prompt.* Interprets colloquial Brazilian Portuguese and structures English prompts.

### Video

- **[video-cut](/skills/video/video-cut/SKILL.md)** — Logs and cuts a raw talking-head recording (decupagem): 1080x1920 proxy, offline transcription, pause map, removal of silences and retakes, and a cut list with word timings for Remotion.
- **[video-captions](/skills/video/video-captions/SKILL.md)** — Word-by-word captions in Remotion, in a neo-brutalist style: white card, black border, hard shadow, spoken word highlighted in pink.
- **[video-voice](/skills/video/video-voice/SKILL.md)** — Cleans the voice of a recording with DeepFilterNet run locally (strong mode) and sets loudness to -14 LUFS, without extra EQ or compression.
- **[video-background-overlays](/skills/video/video-background-overlays/SKILL.md)** — Cuts the person out of a neutral background, swaps in playful backgrounds that follow the topic, and places elements in sync with speech, in free space, never over the face.

## Evals

The [`/evals`](/evals/RESULTS.md) folder holds the benchmark behind the simplified response style, with scripts to reproduce it.

## About

Skills for AI agents. Straight from my `.claude` directory.

## License

MIT
