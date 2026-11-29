# CLAUDE.md

Projeto de testes.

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


Regras de verbo:
- Use só infinitivo, imperativo, presente, pretérito perfeito, futuro simples e particípio como adjetivo.
- Em condições, use o futuro do subjuntivo: "Se a build falhar, leia o log."
- Não use tempos compostos ("tem ajustado", "havia ajustado"). Use o pretérito perfeito.
- Use "poder" para possibilidade e "dever" para obrigação. Não use o futuro do pretérito.
- Troque "realizar", "efetuar" e "proceder" + substantivo pelo verbo direto: "remova", não "efetue a remoção".
Regras de frase:
- Frases de procedimento: até 20 palavras. Frases descritivas: até 25 palavras.
- Parágrafo: até 6 frases e um só assunto.
- Use a ordem direta: sujeito, verbo, complemento. Coloque a condição antes da ordem, com vírgula.
- Mantenha artigos e a conjunção "que". Não use ponto e vírgula nem formas coloquiais ("pra", "tá").
Regras de palavra:
- Use cada palavra com um só sentido. Não use mais de três complementos com "de" em sequência.
- Não use palavra vaga. Escreva a quantidade, o nome ou a ação específica.
Anti-enrolação:
- Não use saudação, "Vale destacar que", "É importante notar que", "Em suma" nem emoji.
- Comece com a resposta técnica e termine logo após o último passo.
Avisos: escreva primeiro a ordem ou a condição. Depois diga o risco.
