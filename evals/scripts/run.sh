#!/bin/bash
# Uso: run.sh LANG COND IDX RUN
# Gera uma resposta com `claude -p`, com ou sem o bloco da condição em --append-system-prompt.
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
lang=$1; c=$2; i=$3; r=$4
mkdir -p "$ROOT/out/$lang"
work="$(mktemp -d)"; cd "$work" || exit 1
prompt="$(cat "$ROOT/prompts/$lang/p$i.txt")"
block="$ROOT/conditions/$lang/$c.md"
out="$ROOT/out/$lang/${c}__p${i}__r${r}.md"
if [ -s "$block" ]; then
  timeout 240 claude -p "$prompt" --tools "" --setting-sources project --append-system-prompt "$(cat "$block")" < /dev/null > "$out" 2>/dev/null
else
  timeout 240 claude -p "$prompt" --tools "" --setting-sources project < /dev/null > "$out" 2>/dev/null
fi
rmdir "$work" 2>/dev/null
