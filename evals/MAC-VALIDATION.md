# Roteiro de validação no Mac (sessão interativa)

> A versão automática deste roteiro já rodou com o `pi` (veja `RESULTS.md`, seção `pi`). Os scripts são `scripts/run_pi.sh`, `scripts/judge_pi.sh` e `scripts/skill_pi.py`. Este roteiro manual continua útil para confirmar o resultado no Claude Code.

Objetivo: confirmar, numa sessão interativa real, que (1) o bloco no `CLAUDE.md` é carregado e muda as respostas e (2) a skill `prompt` gera bons prompts. Tempo estimado: 20 a 30 minutos.

Os testes do container injetaram o bloco como system prompt. Aqui o bloco entra como `CLAUDE.md` de verdade, que é o uso real.

## 0. Preparação (2 min)

```bash
cd ~/Projetos            # use uma pasta fora de diretório oculto e fora de ~/Library
git clone -b ccr-6d984ab9-72qcec https://github.com/gpaiva00/skills.git skills-eval
mkdir -p ~/Projetos/teste-sem-bloco ~/Projetos/teste-com-bloco
printf '# Projeto de testes\n' > ~/Projetos/teste-sem-bloco/CLAUDE.md
sed -n '/^## Estilo de resposta (PTS)/,/^## Adding a New Skill/p' skills-eval/CLAUDE.md | sed '$d' > /tmp/bloco.md
{ printf '# Projeto de testes\n\n'; cat /tmp/bloco.md; } > ~/Projetos/teste-com-bloco/CLAUDE.md
cat ~/Projetos/teste-com-bloco/CLAUDE.md | head -8
```

Abra uma sessão nova em cada pasta para cada pergunta. Use `/clear` ou saia e entre de novo. Respostas de sessões antigas contaminam o teste.

## 1. O bloco carrega? (2 min)

Na pasta `teste-com-bloco`, abra `claude` e pergunte:

> Cite literalmente a primeira regra do bloco "Estilo de resposta (PTS)" das instruções do projeto.

- **Passou:** o agente cita "A primeira frase dá a resposta. Não repita a pergunta."
- **Falhou:** o agente diz que não encontrou. Anote a versão do Claude Code (`claude --version`) e pare aqui. Os próximos testes não valem.

## 2. Antes e depois: 4 perguntas (15 min)

Faça cada pergunta **uma vez em cada pasta**, em sessão nova. Copie a resposta inteira do agente para a área de transferência e rode:

```bash
pbpaste | python3 -I ~/Projetos/skills-eval/evals/scripts/count.py
```

Perguntas:

1. `como faço pra desfazer o último commit sem perder as alterações?`
2. `meu build do next tá dando "Module not found: Can't resolve 'fs'" no client, o que pode ser?`
3. `meu docker compose sobe mas o app não conecta no postgres, o que eu checo?`
4. Uma pergunta real do seu trabalho de hoje.

Anote os números nesta tabela:

| Pergunta | Pasta | palavras | frases>20 | negrito | cabeçalhos | itens_lista | linhas_tabela | travessão |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| 1 | sem bloco | | | | | | | |
| 1 | com bloco | | | | | | | |
| 2 | sem bloco | | | | | | | |
| 2 | com bloco | | | | | | | |
| 3 | sem bloco | | | | | | | |
| 3 | com bloco | | | | | | | |
| 4 | sem bloco | | | | | | | |
| 4 | com bloco | | | | | | | |

**Resultado esperado** (do container): com bloco, cerca de 25% menos palavras, negrito e cabeçalho em 0, tabela em 0 ou perto, sem oferta final ("se quiser...").

Para cada pergunta, responda também:

- A resposta com bloco perdeu algo importante que a outra tinha? (sim / não / o quê)
- A primeira frase já responde? (sim / não)
- Qual você preferiria ler? (sem bloco / com bloco)

## 3. Skill `prompt` (8 min)

Instale a skill e teste dois pedidos:

```bash
cd ~/Projetos/teste-com-bloco
npx skills@latest add gpaiva00/skills --skill prompt
```

Use um projeto seu, com código real, para o contexto contar. Abra `claude` nele e envie:

1. Em português, citando um arquivo real: `arruma o <nome do componente>, tá feio no mobile, pra ontem`
2. Em inglês, sem citar arquivo: `the search is slow, make it faster`

Para cada um, confira:

| Item | Pedido 1 | Pedido 2 |
|---|---|---|
| O prompt saiu no idioma do pedido? | | |
| Tem as seções Objetivo/Purpose até Estilo da resposta/Response style? | | |
| O agente leu no máximo 3 arquivos ou buscas? (conte as chamadas de ferramenta) | | |
| O agente parou sem executar a tarefa? | | |
| As premissas listadas estão corretas? | | |
| Frases curtas, voz ativa, sem gerúndio e sem "deveria"? | | |

Depois, copie o prompt gerado, abra uma sessão nova **sem** a skill e cole. Anote se a resposta sai no idioma pedido e sem negrito e cabeçalho.

## 4. O que me enviar

- A versão do Claude Code e do macOS.
- O resultado do passo 1 (passou ou falhou).
- As tabelas dos passos 2 e 3.
- Qualquer resposta que tenha ficado ruim, colada inteira.

Com isso eu ajusto o bloco e a skill, e depois seguimos para a capa e os posts.
