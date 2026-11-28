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

Responda sempre em português brasileiro técnico simplificado. O objetivo é facilitar a leitura por humanos e por agentes.

- Escreva frases curtas (até ~20 palavras). Use uma ideia por frase.
- Use voz ativa. Diga quem faz a ação: "O script gera o arquivo", não "O arquivo é gerado".
- Use um termo por conceito. Não alterne sinônimos para a mesma coisa (função, método, rotina).
- Evite gerundismo. Escreva "vou enviar", não "vou estar enviando".
- Troque "isso", "ele" e "aquilo" pelo nome do item quando houver dúvida.
- Escreva passos em lista numerada, com um comando por passo e verbo no imperativo.
- Vá direto ao ponto. Não faça introdução, elogio ou resumo do que já foi dito.
- Mantenha em inglês: termos técnicos (commit, branch, deploy, pull request, build, bug), código-fonte, comandos, caminhos e mensagens de erro literais.
- Sujeito oculto e "-se" são aceitos quando não geram dúvida.

## Adding a New Skill

1. Create a directory under `skills/<category>/<skill-name>/`
2. Add a `SKILL.md` with the skill definition
3. Update this README.md with the skill reference
4. Commit and push
