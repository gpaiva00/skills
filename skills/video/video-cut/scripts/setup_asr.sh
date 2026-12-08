#!/usr/bin/env bash
# Instala o reconhecimento de fala offline: sherpa-onnx + Whisper small (multilíngue) + Silero VAD.
# Os modelos vêm do GitHub releases do k2-fsa, que funciona mesmo onde o Hugging Face é bloqueado.
set -euo pipefail
DIR="${ASR_DIR:-$HOME/.cache/video-cut}"; mkdir -p "$DIR"; cd "$DIR"
pip install -q sherpa-onnx soundfile
R=https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models
[ -d sherpa-onnx-whisper-small ] || (curl -sL -o small.tar.bz2 $R/sherpa-onnx-whisper-small.tar.bz2 && tar xjf small.tar.bz2 && rm small.tar.bz2)
[ -f silero_vad.onnx ] || curl -sL -o silero_vad.onnx $R/silero_vad.onnx
echo "ASR pronto em $DIR"
