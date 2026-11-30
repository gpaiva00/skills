#!/bin/bash
# Uso: judge_pi.sh LANG COND IDX ORDER [MODEL]
# Mesmo juiz cego do judge.sh, executado pelo pi. Use um modelo de outra família que o gerador.
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
lang=$1; x=$2; i=$3; o=$4; model=${5:-${PI_JUDGE_MODEL:-opencode-go/kimi-k3}}
d="$ROOT/out/$lang-pi"; mkdir -p "$d/judge"
a="$d/A_base__p${i}__r1.md"; b="$d/${x}__p${i}__r1.md"
if [ "$o" = 1 ]; then r1=$a; r2=$b; else r1=$b; r2=$a; fi
q="$(cat "$ROOT/prompts/$lang/p$i.txt")"
P="Você é um avaliador cego. Compare duas respostas à mesma pergunta de um desenvolvedor.

PERGUNTA:
$q

RESPOSTA 1:
$(cat "$r1")

RESPOSTA 2:
$(cat "$r2")

Critérios, nesta ordem de peso: (1) correção e completude para a necessidade de quem perguntou, (2) a primeira frase já responde, (3) um leitor entende na primeira leitura, (4) sem enrolação e sem tamanho maior que o necessário.
Responda SOMENTE com JSON, sem texto extra: {\"correcao_1\":0-10,\"correcao_2\":0-10,\"clareza_1\":0-10,\"clareza_2\":0-10,\"vencedora\":\"1\" ou \"2\" ou \"empate\",\"motivo\":\"uma frase\"}"
work="$(mktemp -d)"; cd "$work" || exit 1
timeout 240 pi -p --no-session --no-tools --thinking off --model "$model" "$P" < /dev/null > "$d/judge/${x}__p${i}__o${o}.json" 2>/dev/null
rm -rf "$work"
