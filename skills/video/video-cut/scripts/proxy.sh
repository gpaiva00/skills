#!/usr/bin/env bash
# Converte o bruto (4K, HEVC, 60fps, qualquer orientação) em 1080x1920 30fps H.264 CRF 18.
# Trabalha em pedaços pra caber em ambientes com limite de tempo por comando.
# Uso: proxy.sh BRUTO.mp4 SAIDA.mp4 [segundos_por_pedaco=20]
set -euo pipefail
IN="$1"; OUT="$2"; CH="${3:-20}"
TMP="$(dirname "$OUT")/.proxy-parts"; mkdir -p "$TMP"
DUR=$(ffprobe -v error -show_entries format=duration -of default=nw=1:nk=1 "$IN")
N=$(python3 -c "import math;print(math.ceil($DUR/$CH))")
: > "$TMP/list.txt"
for ((i=0;i<N;i++)); do
  P="$TMP/p$i.mp4"
  if [ ! -s "$P" ]; then
    ffmpeg -v error -y -ss $((i*CH)) -i "$IN" -t "$CH" \
      -vf "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30" \
      -c:v libx264 -preset veryfast -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k "$P"
  fi
  echo "file p$i.mp4" >> "$TMP/list.txt"
done
ffmpeg -v error -y -f concat -i "$TMP/list.txt" -c copy -movflags +faststart "$OUT"
echo "ok $OUT (partes em $TMP, apague depois)"
