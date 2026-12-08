#!/usr/bin/env bash
# Troca o áudio de um vídeo pela voz tratada, sem reencodar a imagem.
# Uso: bash mux_voice.sh VIDEO.mp4 VOZ.wav SAIDA.mp4
set -euo pipefail
ffmpeg -v error -y -i "$1" -i "$2" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -ar 48000 -shortest "$3"
ffprobe -v error -show_entries format=duration -of default=nw=1 "$1" "$3"
