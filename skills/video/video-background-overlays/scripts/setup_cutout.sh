#!/usr/bin/env bash
# Instala o recorte de pessoa: MediaPipe + modelo selfie_multiclass (fundo, cabelo, pele, rosto, roupa).
set -euo pipefail
DIR="${CUTOUT_DIR:-$HOME/.cache/video-cutout}"; mkdir -p "$DIR"
pip install -q mediapipe numpy
# MediaPipe precisa da libEGL no Linux
python3 -c "import ctypes;ctypes.CDLL('libEGL.so.1')" 2>/dev/null || (apt-get install -y -q libegl1 libgles2 || (apt-get update -q && apt-get install -y -q libegl1 libgles2))
[ -f "$DIR/selfie_multiclass.tflite" ] || curl -sL -o "$DIR/selfie_multiclass.tflite" \
  https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_multiclass_256x256/float32/latest/selfie_multiclass_256x256.tflite
echo "recorte pronto em $DIR"
