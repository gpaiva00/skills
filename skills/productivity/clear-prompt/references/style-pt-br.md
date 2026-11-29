# Estilo PTS (português do Brasil)

Use este arquivo quando o usuário escrever em português. O PTS adapta os princípios do ASD-STE100 para a gramática do português.

## Regras para escrever o prompt

- Use frases curtas: até 20 palavras em instruções e 25 em descrições. Escreva uma instrução por frase.
- Use o imperativo na forma "você": "Abra", "Remova", "Confira".
- Coloque a condição antes da ordem, com vírgula. Use o futuro do subjuntivo: "Se o build falhar, leia o log."
- Use voz ativa e diga quem faz a ação. Evite o "-se" passivo ("instala-se") e "ser" + particípio.
- Não use gerúndio ("vou estar fazendo", "fazendo isso"). Não use "deveria", "poderia", "seria" nem "talvez".
- Use "deve" só para obrigação e "pode" só para permissão.
- Troque "realizar", "efetuar" e "proceder" + substantivo pelo verbo direto: "remova", não "efetue a remoção".
- Use um termo para cada conceito. Não alterne função, método e rotina para a mesma coisa.
- Troque "isso", "ele" e "aquilo" pelo nome do item quando houver dúvida.
- Escreva "para", "está" e "você". Não use "pra", "tá" nem gíria.
- Mantenha em inglês os termos técnicos (commit, branch, deploy, pull request, build, bug), o código-fonte, os comandos, os caminhos e as mensagens de erro.
- Escreva números e nomes exatos. Não escreva "melhor", "mais rápido" ou "bonito" sem uma medida.
- Escreva a urgência como fato: "Prazo: hoje, 18h" ou "Prazo: urgente. Confirme o prazo real."

## Linha "Estilo da resposta" para o fim do prompt

```
Estilo da resposta: Responda em português brasileiro técnico simplificado. A primeira frase dá a resposta. Ajuste o tamanho à pergunta: até 6 frases para conceitos; para diagnóstico, plano ou "como fazer", cubra as causas ou os passos principais, os comandos e os riscos. Escreva uma ideia por frase, com até 20 palavras, em voz ativa. Use prosa; lista só para passos em ordem ou três ou mais itens paralelos. Não use negrito, cabeçalho nem travessão. Não abra nem feche com cortesia e não ofereça ajuda extra. Mantenha termos técnicos, código e comandos em inglês.
```

## Bloco para colar no CLAUDE.md ou AGENTS.md

Cole este bloco para que todas as respostas do agente sigam o PTS.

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
```
