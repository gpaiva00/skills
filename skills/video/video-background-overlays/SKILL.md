---
name: video-background-overlays
description: Replaces the neutral background of a talking-head video with playful animated backgrounds that change with the topic, and adds visual elements that appear in sync with the spoken words, always in free space and never over the face. Use only when the user asks for this kind of edit ("trocar o fundo", "elementos visuais", "edição dinâmica"), not for every video.
---

# Video Background and Overlays

## Overview

This edit turns a plain talking-head recording into an illustrated explanation:

- The person is cut out of the neutral background frame by frame.
- The background changes with the topic of each section.
- Each element appears when its word is spoken, in the free area of the frame. No element covers the face.

It builds on the `video-cut` skill (`cuts.ts` with `KEEP`, `CAPTIONS`, `AT`, `END`) and the `video-captions` skill.

## When to use

Use it when the user asks for a dynamic edit or a background change, and the video was recorded against a plain, neutral background. Do not apply it by default. Many videos only need cuts and captions.

## Step 1: Cut out the person

```bash
bash scripts/setup_cutout.sh       # once per machine
python3 scripts/cutout.py public/bruto.mp4 public/pessoa-alpha.webm src/faceTrack.json
```

- The model is MediaPipe selfie_multiclass (background, hair, skin, face, clothes).
- `pessoa-alpha.webm` is VP9 with transparency. Play it with `<OffthreadVideo transparent muted />`, cut with the same `KEEP` ranges as the audio.
- `faceTrack.json` stores, for each source frame, the head box `[x0, y0, x1, chinY]`.
- Speed is about 3 to 5 frames per second on 4 cores. Run it in the background and watch the log.
- The edge can show a thin halo near hair and shoulders. Tell the user. A heavier model (BiRefNet portrait) is more precise and much slower.

## Step 2: Plan the edit from the script

Read the script or the phrase list and make a table before you write code:

| Section (phrases) | Background | Elements and the word that triggers each |
|---|---|---|

- One background per idea, not per phrase. Change it when the topic changes.
- Pick backgrounds that illustrate the idea: question marks for a question, app icons for daily use, rays and shapes for "create", a universe of words for "patterns learned from text".
- Big words in the background can sit behind the head (the cut-out person covers them). This gives depth.
- One element per idea. Show concrete things: icons, cards, a picture, a short label. Use the channel style (white or yellow card, black 4 px border, hard shadow, pink or yellow highlight).
- Full-screen takes stay useful for longer explanations. Keep them in the plan.

## Edit structure (default for dynamic edits)

Based on the reference reel the user approved (08/12). Keep the neo-brutalist look of the channel, copy the structure:

- The top card never covers the face: it sits in the free top zone (`spotFor`, `top`), and the head box decides its size.
- Real background most of the time. Swap it only when the user asks.
- The face alternates with full-screen takes (`FullTake` in `assets/FullTake.tsx`). One element per take, centered, with a short title. A take lasts 2 to 5 s.
- One visual change per idea, about every 3 to 4 s.
- Overlays go in the free top third (`spotFor`), never over the face. A big title (`BigTitle`) can sit there too.
- Some elements go behind the person: draw the original video, then the element, then the cut-out person on top. This gives depth.
- A word behind the person must stay readable: one line only, and the head covers at most one third of it. Place its base a little below the top of the head (use `faceTrack.json`). A two-line word got hidden in the ep. 1 test.
- Hook in the first 2 s, with a title or the key claim.
- B-roll blocks of about 6 s only for feelings or stories (see `video-cut`, step 4b).
- Captions: 1 to 3 words, position by range with `zones` (see `video-captions`). Below the element during a take.
- Animate every entry and exit: fade plus scale in 5 to 6 frames.
- Inside a `FullTake`, the element must fill the frame. The channel cards are about 300 px wide, so `FullTake` scales its child by 1.6 by default (`scale` prop). Titles (`BigTitle`) never wrap.

Layer order for this structure, from back to front: original video, elements behind the person, cut-out person, overlays on top, `FullTake` blocks, captions.

## Step 3: Build it in Remotion

Copy the assets into the project:

- `assets/layout.ts` to `src/layout.ts`
- `assets/Backgrounds.tsx`, `assets/Elements.tsx`, `assets/Pop.tsx`, `assets/FullTake.tsx`, `assets/SmartElements.tsx` to `src/components/`
- `SmartElements.tsx` has the pieces used most: `Smart` (element in free space), `Tile` (icon card), `BehindWord` and `WordCloud` (both go behind the person).
- `assets/Example.tsx` is a complete real example. Read it first.

Layer order, from back to front:

1. Backgrounds, each in a `Sequence`, with `FadeIn`.
2. Background words (behind the person).
3. The person: `pessoa-alpha.webm` with the `KEEP` cuts. The voice: `<Audio src="bruto.mp4">` with the same cuts.
4. Elements, with `Smart`.
5. Full-screen takes.
6. Captions.

### Smart placement

`spotFor(t0, t1, w, h, prefer)` in `layout.ts` reads the head box over the whole time window and returns a position and a scale:

- Zones: `top` (between the safe top at y 150 and the top of the head), `left` and `right` (beside the head), `below` (between the chin and the captions at y 1620).
- It picks the zone where the element is largest, with a small bonus for the order in `prefer`.
- It scales the element down to fit. It never places it on the head.

`Smart` in `Example.tsx` wraps this: `<Smart name t0 t1 w h prefer rotate>`. Give `w` and `h` as the natural size of the element.

### Sync with speech

`wordAt("palavra", after, n)` returns the second when a word is spoken, in the final video. Use it for `t0`. Inside an element, time sub-parts from the same values (for example, three tiles that pop in one by one as each word is said).

## Step 4: Check and render

- Save the final file in the `Vídeos prontos` folder (see `video-cut`). Read reference reels from `Referências`.

- Render 6 to 8 stills at key moments, at `--scale=0.35`, and put them in one grid image. Check that no element covers the face and that the texts fit.
- Then render the full video with `--crf=18`.

## Rules

- Never cover the face. If an element does not fit, make it smaller or move it, or drop it.
- Every element must match a word or an idea the person says at that moment.
- Keep the text on elements short and exact. Use the same wording as the speech.
- Keep the background calm behind the head. Move fast things to the edges.
