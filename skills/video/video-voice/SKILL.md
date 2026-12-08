---
name: video-voice
description: Cleans the voice of a talking-head recording to sound closer to a studio voice, with DeepFilterNet run locally (strong mode) and loudness set to -14 LUFS for Reels. Use when the user asks to improve the voice, remove noise or room echo ("melhorar a voz", "tirar o eco", "voz de estúdio") before or during editing.
---

# Video Voice

## Overview

The voice goes through one model and one level step. Nothing else.

1. DeepFilterNet 3, strong mode (no attenuation limit). It removes background noise and part of the room sound.
2. `loudnorm` to -14 LUFS, true peak -1.5 dB. This is the usual level for Reels and TikTok.

The user approved this chain on 08/12/2026 ("depois forte ficou perfeito"). Do not add EQ, noise gate, compressor or spectral noise reduction on top. An earlier test with WPE dereverb, noisereduce, EQ, gate and compressor sounded like a cheap microphone and was rejected.

All processing is local. Do not upload the user's audio to an external service unless the user asks.

## Requirements

- `ffmpeg`.
- Python 3.11 (3.10 also works) and internet access to PyPI for the first setup.
- About 400 MB of disk for the venv.
- Run it where PyPI and the user's files are both reachable. On macOS arm64 the PyPI torch wheel is CPU only and small. In a Linux cloud sandbox, the PyPI torch wheel pulls CUDA packages and the PyTorch index can be blocked, so prefer the user's Mac.

## Step 1: Set up once

```bash
bash scripts/setup_voice.sh            # venv in ~/.cache/video-voice/venv
```

DeepFilterNet 0.5.6 needs torch 2.1.x. It also needs the `soundfile` package to read audio. The script pins both.

## Step 2: Clean the voice

```bash
bash scripts/clean_voice.sh RAW.mp4 voz.wav
```

- It takes about 2 s of model time per minute of audio, plus loading.
- For a softer result, pass `--atten-lim 15`. Use it only if the user finds the strong mode too processed.

## Step 3: Put the voice back in the video

Do this on the edit source (the proxy from `video-cut`), before editing. Keep a backup of the original.

```bash
mv public/bruto.mp4 public/bruto-original.mp4
bash scripts/mux_voice.sh public/bruto-original.mp4 voz.wav public/bruto.mp4
```

Check that both durations match. The cuts in `cuts.ts` stay valid, because the timing does not change.

## Step 4: Let the user compare

When you change the chain, make a short before and after clip: the same 10 to 15 s twice, with an "ANTES" and a "DEPOIS" label on top. Set both to the same loudness, or the louder one will seem better. You cannot hear the result, so the user decides.

## Limits

- DeepFilterNet targets noise. It reduces room echo only in part. Strong reverb needs a better recording (closer microphone, softer room).
- It can cut breaths and very soft syllables. Ask the user to listen to the whole video once.
