#!/usr/bin/env bash
# Limpa a voz com DeepFilterNet (local, sem enviar áudio) e normaliza o volume em -14 LUFS.
# Uso: clean_voice.sh ENTRADA.mp4 SAIDA.mp4 [limite_db]
# Sem limite_db, a redução é total. Com 15, a voz fica mais natural e sobra mais ambiente.
set -euo pipefail
[ $# -ge 2 ] || { echo "uso: $0 ENTRADA.mp4 SAIDA.mp4 [limite_db]" >&2; exit 1; }
IN=$1; OUT=$2; LIM=${3:-}
[ -e "$OUT" ] && { echo "$OUT já existe" >&2; exit 1; }
VENV="${DF_DIR:-$HOME/.cache/video-cut}/deepfilter"
if [ ! -x "$VENV/bin/deepFilter" ]; then
  uv venv --python 3.11 "$VENV"
  # torch 2.1.2: versões novas do torchaudio quebram o deepfilternet 0.5.6
  VIRTUAL_ENV="$VENV" uv pip install deepfilternet==0.5.6 torch==2.1.2 torchaudio==2.1.2 'numpy<2' soundfile
fi
TMP=$(mktemp -d); trap 'rm -rf "$TMP"' EXIT
ffmpeg -v error -i "$IN" -vn -ac 1 -ar 48000 "$TMP/voz.wav"
"$VENV/bin/deepFilter" "$TMP/voz.wav" ${LIM:+--atten-lim "$LIM"} -o "$TMP/df"
ffmpeg -v error -i "$TMP"/df/*.wav -af loudnorm=I=-14:TP=-1.5:LRA=7 -ar 48000 "$TMP/voz_14.wav"
ffmpeg -v error -i "$IN" -i "$TMP/voz_14.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -ac 2 -movflags +faststart "$OUT"
echo "voz limpa em $OUT"
