#!/usr/bin/env bash
# Limpa a voz com DeepFilterNet (modo forte) e nivela em -14 LUFS, sem EQ, gate nem compressor.
# Uso: bash clean_voice.sh VIDEO_OU_AUDIO SAIDA.wav [--atten-lim DB]
set -euo pipefail
IN="$1"; OUT="$2"; shift 2
VENV="${VOICE_VENV:-$HOME/.cache/video-voice/venv}"
# shellcheck disable=SC1091
source "$VENV/bin/activate"
TMP="$(mktemp -d)"
ffmpeg -v error -y -i "$IN" -vn -ac 1 -ar 48000 "$TMP/orig.wav"
deepFilter "$TMP/orig.wav" -o "$TMP/df" "$@"
DF="$(ls "$TMP"/df/*.wav | head -1)"
ffmpeg -v error -y -i "$DF" -af loudnorm=I=-14:TP=-1.5:LRA=7 -ar 48000 "$OUT"
rm -rf "$TMP"
echo "ok $OUT"
