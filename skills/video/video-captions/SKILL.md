---
name: video-captions
description: Adds word-by-word captions to a vertical video in Remotion, in Gabriel's visual style (white card, black border, hard shadow, Bricolage Grotesque, the spoken word highlighted in pink). Use when the user asks to "legendar", caption or subtitle a video, after the speech has word timings (see the video-cut skill).
---

# Video Captions

## Overview

The caption shows 1 to 4 words at a time in a white card near the bottom of the frame. The word being spoken gets a pink highlight, a small tilt and a slight scale-up. Pages break at punctuation, after 4 words, or at a pause.

## Visual style

- Card: white (`#ffffff`), 4 px black border, radius 18, hard shadow `7px 7px 0 #111`.
- Text: Bricolage Grotesque 800, 58 px, letter spacing -0.02em, centered, black.
- Active word: pink background (`#ff3eb5`), radius 8, `rotate(-1.5deg) scale(1.06)`.
- Position: card center at y = 1740 of 1920, max width 960. This leaves the face free.
- Entry: the card scales from 0.85 to 1 in 5 frames.

The design tokens of the channel are in `assets/design.ts` (beige `#f2ede6`, yellow `#ffd84d`, pink `#ff3eb5`, black `#111111`, line `#ddd6cc`).

## Step 1: Add the files

Copy into the Remotion project:

- `assets/WordCaptions.tsx` to `src/components/WordCaptions.tsx`
- `assets/design.ts` to `src/design.ts`
- `assets/fonts.ts` to `src/fonts.ts`
- `assets/fonts/` to `src/fonts/` (Bricolage Grotesque and DM Sans, SIL Open Font License)

The project needs `@remotion/captions`, with the same version as `remotion`.

## Step 2: Get word timings

Use `CAPTIONS` from `cuts.ts`, made by the `video-cut` skill. Each item is a `Caption`: `{ text, startMs, endMs, timestampMs, confidence }`, with times in the final video. The `text` of every word after the first starts with a space.

Without a recording, `captionsFromScript([[start, end, "phrase"], ...])` in `WordCaptions.tsx` spreads the script over fixed times. Use it only for tests.

## Step 3: Render the captions

Put the captions last, so they sit on top of everything:

```tsx
import { useFonts } from "./fonts";
import { WordCaptions } from "./components/WordCaptions";
import { CAPTIONS } from "./cuts";

export const Video = () => {
  useFonts();
  return (
    <AbsoluteFill>
      {/* video, takes, elements */}
      <Sequence name="Legendas"><WordCaptions captions={CAPTIONS} /></Sequence>
    </AbsoluteFill>
  );
};
```

Props: `y` (vertical center, default 1740), `maxWords` (default 4) and `zones`.

`zones` moves the caption by time range: `[{ fromSec, toSec, y }]`, in seconds of the final video. Use it to follow the layout:

- Over a full-screen take, put the caption just below the element (for example y = 1500).
- When a big title or element takes the bottom, move the caption above the head (y near 250).
- Outside the zones, the caption stays at `y`. Use 1 to 3 words per caption (`maxWords={3}`) by default, as in the reference reel.

## Rules

- The caption text is what the person said, with correct spelling. Fix transcription errors before you render.
- Keep the caption below the chin. If an element must use the bottom area, move the element, not the caption.
- Check 3 or 4 still frames (`npx remotion still`) before the full render: one per section of the video.
