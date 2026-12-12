---
name: video-cut
description: Logs and cuts a raw talking-head recording (decupagem). Converts the raw file to a 1080x1920 proxy, transcribes the speech offline, maps pauses, optionally cleans the voice (noise and echo), drops long silences, bad takes and retakes, and writes the cut list, word timings and a readable log for Remotion. Use when the user asks to "decupar", cut, clean up or prepare a raw vertical video for editing.
---

# Video Cut (decupagem)

## Overview

Decupagem turns a raw recording into a clean, timed edit plan. The output feeds the other video skills:

- `cuts.ts`: the kept ranges of the raw file, the final duration, word-by-word captions and the start and end of each phrase in the final video.
- `decupagem.md`: a table the user can read and approve.

Speech is the source of truth. The script, when there is one, is used to correct the transcription and to find bad takes.

## Requirements

- `ffmpeg` and `ffprobe`.
- Python 3 with network access to GitHub releases (for the speech models).
- `uv`, for the optional voice cleanup (Step 1b).
- A Remotion project, if the next step is editing (see the `video-captions` and `video-background-overlays` skills).

## Fixed folders on the Mac

The user keeps three fixed folders on the Mac. Use them as the default places, and do not ask for a path when the file is there:

- `Vídeo bruto`: input. Look for the raw recording here first.
- `Referências`: reels the user wants to copy the structure from (see `video-background-overlays`, "Edit structure").
- `Vídeos prontos`: output. Save the final render here, with a name like `ep01-v1.mp4`. Never overwrite an earlier version.

Where the parent folder is not known, run `ls` on the home folder and on `Movies` to find them, and ask once if they are missing.

## Step 1: Make the proxy

The raw file is often 4K HEVC at 60 fps and over 1 GB. Convert it to 1080x1920, 30 fps, H.264 CRF 18. This is final reel quality, so the proxy is also the edit source.

```bash
bash scripts/proxy.sh RAW.mp4 public/bruto.mp4 20
```

- The script works in 20 s chunks, so each command stays short. Use smaller chunks where commands time out.
- Phone videos carry a rotation flag. ffmpeg applies it, so a "3840x2160" file can be vertical. Check one frame before you continue.
- Delete the `.proxy-parts` folder after the proxy is ready.

## Step 1b: Clean the voice (optional)

Use it when the recording has room echo or noise, or the user asks for a studio voice. It runs DeepFilterNet on the machine, so no audio leaves it.

```bash
mv public/bruto.mp4 public/bruto-original.mp4
bash scripts/clean_voice.sh public/bruto-original.mp4 public/bruto.mp4
```

- The script copies the video stream, replaces the audio and sets the loudness to -14 LUFS. It adds no EQ, gate or compressor.
- The default is full noise reduction. Pass `15` as the third argument for a more natural voice.
- You cannot hear the result. Let the user compare the original and the clean voice on the same 10 s before you render.

## Step 2: Transcribe and map pauses

```bash
bash scripts/setup_asr.sh            # once per machine
python3 scripts/transcribe.py public/bruto.mp4 transcricao.json --lang pt
```

`transcricao.json` has two lists:

- `asr`: phrases from Whisper small. The text can have errors ("expando" for "spam").
- `speech`: spans with voice, split at pauses of 0.12 s or more. Their edges are more precise than the `asr` edges.

## Step 3: Write the phrase list

Write `frases.json` by hand: one `[start, end, "spoken text"]` per phrase, in raw-file seconds, in the order of the final video.

- Take the times from `speech`. Merge spans that belong to one phrase.
- Take the text from `asr`, then fix it against the script. Write what the person said, not what the script says. Keep the person's wording ("inteligência artificial" instead of "IA") when they changed it.
- Leave out bad takes: stumbles, false starts and repeated takes. When a phrase was recorded twice, keep the last complete take unless the user says otherwise.
- Keep phrases short (one breath, about 1 to 6 s). Short phrases give better word timing and more precise cuts.

## Step 4: Build the cuts

```bash
python3 scripts/build_cuts.py frases.json src --pad 0.12 --maxgap 0.45
```

- `--pad`: silence kept before and after each phrase.
- `--maxgap`: pauses shorter than this stay in the video. Longer pauses become jump cuts.
- Word timing is spread across each phrase by word length. It is close enough for word-by-word captions.

Show `decupagem.md` to the user. List what was removed and why (silence, bad take, retake).

## Step 4b: Plan the pacing (optional, for dynamic edits)

For videos with takes and elements, add a pacing table to `decupagem.md` before editing:

| Phrases | Idea | Visual | Type |
|---|---|---|---|

- Aim for one visual change per idea, about every 3 to 4 s. Do not change per phrase.
- Types: `face` (the person alone), `overlay` (element in free space), `take` (full-screen element), `broll` (footage).
- Open with a hook in the first 2 s: the main claim spoken to the camera, or a title. Alternate face and take. Never keep the same view for more than 5 s.
- Use `broll` only where the speech is about a feeling or a story, not where it explains. A block of about 6 s is enough.
- Where the user supplies no footage, mark the slot `broll: pending` and ask. Do not invent clips.

## Step 5: Use the cuts in Remotion

Play every kept range in sequence. The audio comes from the same file.

```tsx
import { KEEP } from "./cuts";
let acc = 0;
{KEEP.map(([a, b], i) => {
  const from = acc; acc += b - a;
  return (
    <Sequence key={i} from={Math.round(from * fps)} durationInFrames={Math.round((b - a) * fps) + 1}>
      <OffthreadVideo src={staticFile("bruto.mp4")} trimBefore={Math.round(a * fps)} />
    </Sequence>
  );
})}
```

Place takes and elements with `AT[i]` and `END[i]`, the start and end of phrase `i` in the final video.

## Environment notes

- A sandbox on the user's computer may have ffmpeg but no internet. Make the proxy there and run the rest in the cloud.
- Some file-transfer tools cap a file at 25 MB. Split the render with `ffmpeg -i in.mp4 -c copy -f segment -segment_time 20 -reset_timestamps 1 p%d.mp4` and join the parts on the other side with the concat demuxer.
- Remotion downloads its own browser. Where that host is blocked, pass a local Chromium with `--browser-executable`.
- Rendering uses no model tokens. Preview a few still frames instead of the whole video to save tokens.
