#!/usr/bin/env bash
# Instala o DeepFilterNet num venv isolado (Python 3.11). Tudo roda local, sem serviço externo.
# Uso: bash setup_voice.sh [PASTA_DO_VENV]   (padrão: ~/.cache/video-voice/venv)
set -euo pipefail
VENV="${1:-$HOME/.cache/video-voice/venv}"
mkdir -p "$(dirname "$VENV")"
if command -v uv >/dev/null; then uv venv --python 3.11 "$VENV"; else python3.11 -m venv "$VENV"; fi
# shellcheck disable=SC1091
source "$VENV/bin/activate"
if command -v uv >/dev/null; then uv pip install deepfilternet "torch==2.1.2" "torchaudio==2.1.2" soundfile; else pip install -q deepfilternet "torch==2.1.2" "torchaudio==2.1.2" soundfile; fi
deepFilter --version || true
echo "pronto: source $VENV/bin/activate"
