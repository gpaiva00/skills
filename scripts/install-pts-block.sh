#!/usr/bin/env bash
# Instala (ou remove) o bloco "Estilo de resposta (PTS)" em arquivos de instruções de agentes.
# Funciona no macOS (bash 3.2) e no Linux. Por padrão só mostra o que faria (dry-run).
#
# Uso:
#   install-pts-block.sh [--apply] [--remove] [--root PASTA] [--file ARQUIVO]... [--no-global] [--create-global]
#
#   --apply          grava as mudanças (sem isso, só mostra)
#   --remove         tira o bloco dos arquivos (usa os marcadores)
#   --root PASTA     procura CLAUDE.md dentro dela (até 4 níveis). Padrão: /Volumes/Paiva
#   --file ARQUIVO   também instala em ARQUIVO (use para as instruções do OpenBot). Repita se precisar.
#   --no-global      não mexe em ~/.claude/CLAUDE.md
#   --create-global  cria ~/.claude/CLAUDE.md se não existir
#
# O bloco fica entre os marcadores PTS:start e PTS:end. Rodar de novo atualiza o bloco, sem duplicar.
# Antes de mudar um arquivo, o script guarda uma cópia em ARQUIVO.bak-pts (só na primeira vez).
set -euo pipefail

APPLY=0; REMOVE=0; ROOT="/Volumes/Paiva"; GLOBAL=1; CREATE_GLOBAL=0; EXTRA=()
while [ $# -gt 0 ]; do
  case "$1" in
    --apply) APPLY=1 ;;
    --remove) REMOVE=1 ;;
    --root) ROOT="$2"; shift ;;
    --file) EXTRA+=("$2"); shift ;;
    --no-global) GLOBAL=0 ;;
    --create-global) CREATE_GLOBAL=1 ;;
    -h|--help) sed -n '2,16p' "$0"; exit 0 ;;
    *) echo "Opção desconhecida: $1" >&2; exit 1 ;;
  esac
  shift
done

BLOCK="$(mktemp)"; trap 'rm -f "$BLOCK" "$BLOCK".*' EXIT
cat > "$BLOCK" <<'PTS_BLOCK'
<!-- PTS:start (gpaiva00/skills) -->
## Estilo de resposta (PTS)

Responda em português brasileiro técnico simplificado. O leitor deve entender na primeira leitura.

- A primeira frase dá a resposta. Não repita a pergunta.
- Ajuste o tamanho à pergunta. Em pergunta de conceito ou de sim ou não, escreva até 6 frases. Em pergunta de diagnóstico, plano ou "como fazer", cubra as causas ou os passos principais, os comandos e os riscos. Corte só o que não ajuda o leitor a decidir ou agir.
- Escreva em prosa. Use lista para passos em ordem ou para três ou mais itens paralelos. Use tabela só para comparar atributos. Não use negrito, cabeçalho nem travessão (—). Use bloco de código quando o leitor precisa copiar.
- Escreva uma ideia por frase, com até 20 palavras. Mantenha cada item de lista curto.
- Use voz ativa e diga quem faz a ação. Não use gerúndio ("vou estar enviando"), "deveria", "poderia" nem "-se" passivo ("instala-se").
- Use um termo para cada conceito. Defina um termo novo em poucas palavras na primeira vez.
- Antes de uma ação destrutiva (reset --hard, force push, apagar dados), avise o risco.
- Não abra com "Claro" ou "Ótima pergunta". Não feche com "Se quiser..." nem "Espero ter ajudado". Não ofereça ajuda extra.
- Mantenha em inglês: termos técnicos (commit, branch, deploy, pull request, build, bug), código-fonte, comandos, caminhos e mensagens de erro literais.
<!-- PTS:end -->
PTS_BLOCK

has_block() { grep -q '<!-- PTS:start' "$1"; }

backup_once() { [ -e "$1.bak-pts" ] || cp "$1" "$1.bak-pts"; }

rewrite() { # $1 arquivo, $2 modo: replace|remove
  local f="$1" mode="$2" tmp; tmp="$(mktemp)"
  if [ "$mode" = remove ]; then
    awk '/<!-- PTS:start/{skip=1; blank=0; next} skip{ if (/<!-- PTS:end/) skip=0; next } /^$/{blank++; next} { for (i=0;i<blank;i++) print ""; blank=0; print }' "$f" > "$tmp"
  else
    awk -v blk="$BLOCK" 'BEGIN{while((getline l < blk)>0) b=b l "\n"} /<!-- PTS:start/{printf "%s", b; skip=1} !skip{print} /<!-- PTS:end/{skip=0}' "$f" > "$tmp"
  fi
  cat "$tmp" > "$f"; rm -f "$tmp"
}

handle() { # $1 arquivo, $2 criar se faltar (0/1)
  local f="$1" create="${2:-0}"
  if [ ! -e "$f" ]; then
    if [ "$create" = 1 ] && [ "$REMOVE" = 0 ]; then
      if [ "$APPLY" = 1 ]; then mkdir -p "$(dirname "$f")"; cp "$BLOCK" "$f"; echo "  criado     $f"
      else echo "  criaria    $f"; fi
    else echo "  não existe $f (ignorado)"; fi
    return
  fi
  if [ "$REMOVE" = 1 ]; then
    if has_block "$f"; then
      if [ "$APPLY" = 1 ]; then backup_once "$f"; rewrite "$f" remove; echo "  removido   $f"; else echo "  removeria  $f"; fi
    else echo "  sem bloco  $f"; fi
    return
  fi
  if has_block "$f"; then
    if [ "$APPLY" = 1 ]; then backup_once "$f"; rewrite "$f" replace; echo "  atualizado $f"; else echo "  atualizaria $f"; fi
  else
    if [ "$APPLY" = 1 ]; then
      backup_once "$f"
      [ -s "$f" ] && [ "$(tail -c1 "$f" | wc -l)" -eq 0 ] && printf '\n' >> "$f"
      [ -s "$f" ] && printf '\n' >> "$f"
      cat "$BLOCK" >> "$f"; echo "  instalado  $f"
    else echo "  instalaria $f"; fi
  fi
}

[ "$APPLY" = 1 ] && echo "Modo: APLICAR" || echo "Modo: simulação (use --apply para gravar)"
if [ "$GLOBAL" = 1 ]; then echo "Global:"; handle "$HOME/.claude/CLAUDE.md" "$CREATE_GLOBAL"; fi
echo "Projetos em $ROOT:"
if [ -d "$ROOT" ]; then
  FOUND=0
  while IFS= read -r f; do FOUND=1; handle "$f" 0; done < <(find "$ROOT" -maxdepth 4 -name CLAUDE.md -not -path '*/node_modules/*' -not -path '*/.git/*' -not -path '*/.claude/*' 2>/dev/null | sort)
  [ "$FOUND" = 1 ] || echo "  nenhum CLAUDE.md encontrado"
else echo "  pasta não encontrada: $ROOT"; fi
if [ ${#EXTRA[@]} -gt 0 ]; then echo "Arquivos extras:"; for f in "${EXTRA[@]}"; do handle "$f" 0; done; fi
