#!/bin/bash
# Uso: run_pi.sh LANG COND IDX RUN [MODEL]
# Gera uma resposta com o `pi`, usando o bloco como CLAUDE.md REAL na pasta de trabalho.
# Requer: pi (@earendil-works/pi-coding-agent) e OPENCODE_API_KEY (ou outro provedor configurado).
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
lang=$1; c=$2; i=$3; r=$4; model=${5:-${PI_MODEL:-opencode-go/glm-5.3}}
out="$ROOT/out/$lang-pi"; mkdir -p "$out"
work="$(mktemp -d)"
{ printf '# Projeto de testes\n\n'; cat "$ROOT/conditions/$lang/$c.md"; } > "$work/CLAUDE.md"
cd "$work" || exit 1
timeout 240 pi -p --no-session --no-tools --thinking off --model "$model" "$(cat "$ROOT/prompts/$lang/p$i.txt")" < /dev/null > "$out/${c}__p${i}__r${r}.md" 2>/dev/null
rm -rf "$work"
