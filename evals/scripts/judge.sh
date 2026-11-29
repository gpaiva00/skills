#!/bin/bash
# Uso: judge.sh LANG COND IDX ORDER
# Juiz cego: compara A_base com COND. ORDER=1: base é a resposta 1; ORDER=2: base é a resposta 2.
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
lang=$1; x=$2; i=$3; o=$4
mkdir -p "$ROOT/out/$lang/judge"
a="$ROOT/out/$lang/A_base__p${i}__r1.md"; b="$ROOT/out/$lang/${x}__p${i}__r1.md"
if [ "$o" = 1 ]; then r1=$a; r2=$b; else r1=$b; r2=$a; fi
q="$(cat "$ROOT/prompts/$lang/p$i.txt")"
if [ "$lang" = pt ]; then
P="Você é um avaliador cego. Compare duas respostas à mesma pergunta de um desenvolvedor brasileiro.

PERGUNTA:
$q

RESPOSTA 1:
$(cat "$r1")

RESPOSTA 2:
$(cat "$r2")

Critérios, nesta ordem de peso: (1) correção e completude para a necessidade de quem perguntou, (2) a primeira frase já responde, (3) um leitor entende na primeira leitura, (4) sem enrolação e sem tamanho maior que o necessário.
Responda SOMENTE com JSON, sem texto extra: {\"correcao_1\":0-10,\"correcao_2\":0-10,\"clareza_1\":0-10,\"clareza_2\":0-10,\"vencedora\":\"1\" ou \"2\" ou \"empate\",\"motivo\":\"uma frase\"}"
else
P="You are a blind judge. Compare two answers to the same developer question.

QUESTION:
$q

ANSWER 1:
$(cat "$r1")

ANSWER 2:
$(cat "$r2")

Criteria, in order of weight: (1) correctness and completeness for what the asker needs, (2) the first sentence already answers, (3) a reader understands on one read, (4) no filler and no more length than needed.
Reply ONLY with JSON, no extra text: {\"correcao_1\":0-10,\"correcao_2\":0-10,\"clareza_1\":0-10,\"clareza_2\":0-10,\"vencedora\":\"1\" or \"2\" or \"empate\",\"motivo\":\"one sentence\"}"
fi
work="$(mktemp -d)"; cd "$work" || exit 1
timeout 240 claude -p "$P" --tools "" --setting-sources project </dev/null > "$ROOT/out/$lang/judge/${x}__p${i}__o${o}.json" 2>/dev/null
rmdir "$work" 2>/dev/null
