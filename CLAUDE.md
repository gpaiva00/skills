# CLAUDE.md

This is the root of the skills repository. Each skill lives in its own directory under `skills/<category>/<skill-name>/` and contains a `SKILL.md` file.

## Repository Structure

```
skills/
  <category>/
    <skill-name>/
      SKILL.md
      README.md (optional)
      ...
```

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

## Adding a New Skill

1. Create a directory under `skills/<category>/<skill-name>/`
2. Add a `SKILL.md` with the skill definition
3. Update this README.md with the skill reference
4. Commit and push
