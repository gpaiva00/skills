# Design: estilo visual dos cards

Estilo das imagens deste repositório (capa, prova visual, Threads). É um neo-brutalismo em tema claro, baseado na paleta do projeto `gpaiva00/nixaudit-proposta`.

Fontes dos arquivos: `src/`. Para gerar de novo: `cd assets/src && node render.js` (requer Playwright).

## Princípios

- **Tema claro.** Fundo bege, texto preto, cor só em pontos de destaque.
- **Cartão é a unidade.** Cada ideia mora em um cartão branco com borda preta e sombra dura.
- **Pouco texto, muito elemento visual.** O texto diz o que é e quanto mudou. O resto é ilustração (linhas, barras, selos).
- **Um número manda.** Cada imagem tem um número em destaque (−40%, −43%) logo no título.
- **Dados reais.** Números e frases vêm dos testes em `evals/RESULTS.md`. Ilustrações esquemáticas ficam marcadas como tal.

## Tokens

```css
:root {
  --black: #111111;   /* texto, bordas, sombras */
  --beige: #f2ede6;   /* fundo da página */
  --card:  #ffffff;   /* fundo dos cartões */
  --pink:  #ff3eb5;   /* destaque principal: grifo, barra "depois", linha em negrito */
  --yellow:#ffd84d;   /* destaque secundário: pílula, balão, selo, cabeçalho de tabela */
  --green: #4ade80;   /* confirmação (✓) */
  --muted: #6b6560;   /* texto de apoio, números "antes" */
  --line:  #ddd6cc;   /* linhas de texto ilustrativas */
}
```

Regras de cor:
- Rosa e amarelo nunca dividem o mesmo elemento. Rosa grifa e preenche barras. Amarelo marca balões, pílulas, selos e cabeçalhos.
- Verde aparece só em ✓.
- Não use gradiente, sombra suave nem transparência.

## Tipografia

| Uso | Fonte | Peso | Notas |
|---|---|---|---|
| Títulos, números, rótulos de cartão | Bricolage Grotesque | 800 (títulos), 700 (rótulos) | `letter-spacing: -.03em` nos títulos. Rótulos em caixa alta com `letter-spacing: .05em` |
| Texto corrido | DM Sans | 500 a 600 | 17 a 27 px conforme o formato |
| Barra de arquivo (`CLAUDE.md`) | monoespaçada do sistema | 600 | |

Carregue pelo Google Fonts:

```html
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800&family=DM+Sans:wght@400;500;600&display=swap">
```

Tamanhos de título: capa 58 px, prova visual 56 px, Threads 74 px. Títulos usam no máximo 2 linhas.

## Componentes

### Cartão
- Fundo `--card`, borda `2.5px solid --black`, raio `18px`.
- Sombra dura: `8px 8px 0 --black`. Sem desfoque.
- Respiro interno: 20 a 30 px.
- Um cartão por ideia. Não aninhe cartões com sombra.

### Pílula (etiqueta de contexto)
- Fundo `--yellow`, borda `2px solid --black`, raio `999px`.
- Bricolage 700, 20 px, com `✦` antes do texto.
- Diz o assunto da imagem em poucas palavras ("bloco para CLAUDE.md").

### Grifo (destaque no título)
- Fundo `--pink`, `padding: 0 .14em`, `transform: rotate(-1.2deg)`, `display: inline-block`.
- Marca a parte do título que traz o número ("40% mais curtas", "43% menos texto").

### Balão de pergunta
- Fundo `--yellow`, borda `2.5px solid --black`.
- Raio `18px 18px 18px 4px` (ponta embaixo à esquerda).
- DM Sans 600. Vem sempre acompanhado do rótulo "você" em caixa alta, cor `--muted`.
- A pergunta aparece logo abaixo do título, em tamanho grande. Nunca no canto.

### Número "antes" e "depois"
- Número em Bricolage 800, entre 56 e 76 px, com `letter-spacing: -.04em`.
- "Antes" em `--muted`. Na capa, vem riscado com linha rosa de 6 px. "Depois" em `--black`.
- A unidade ("palavras") vai ao lado, menor (20 a 26 px).

### Barras de comparação
- Altura 44 px, borda `2.5px solid --black`, raio `10px`.
- "Sem o bloco": barra branca em 100% da largura. "Com o bloco": barra rosa em 60% (236 → 141 = 59,7%).
- O número fica dentro da barra, em Bricolage 800 de 26 px.
- Largura proporcional ao valor real.

### Selo
- Círculo de 130 a 190 px, fundo `--yellow`, borda `2.5px solid --black`, sombra `5px 5px 0 --black`.
- `transform: rotate(-8deg)`. Texto em Bricolage 800 ("−40%").
- Fica sobre o canto de um cartão, sem esconder o conteúdo.

### Linhas ilustrativas (esqueleto de texto)
- Barras de 9 a 14 px de altura, raio 6 px, cor `--line`.
- Variações: título (preto, 18 a 22 px de altura, 46% da largura), negrito (rosa), item de lista (bolinha preta de 8 px à esquerda).
- Tabela: grade 3×2 com borda `2px solid --black`, linha de cabeçalho em `--yellow`.
- A resposta "antes" usa todas as variações. A resposta "depois" usa só linhas simples. Essa diferença conta a história.
- Mostre 1 ou 2 linhas de texto real por cartão, para a ilustração ter lastro.

### Janela de arquivo
- Barra superior preta de 46 px com três pontos (`#ff5f57`, `#ffbd2e`, `#28c840`) e o nome do arquivo em branco.
- Abaixo, regras com caixa de ✓ (verde, borda preta, raio 8 px) e texto de 23 px.

## Formatos

| Imagem | Tamanho | Escala | Arquivo |
|---|---|---|---|
| Capa do repositório | 1280×640 | 1x | `cover.png` |
| Prova visual (LinkedIn) | 1200×627 | 2x | `proof-401-403.png` |
| Prova visual (Threads) | 1080×1080 | 1x | `proof-threads-1080.png` |

Margens: 44 a 64 px nas bordas. Rodapé pequeno (15 a 22 px, `--muted`) com a fonte dos dados e `gpaiva00/skills`.

## Estrutura de uma imagem

1. **Título** com o número em destaque, grifado em rosa.
2. **Contexto**: a pergunta em balão, ou a pílula com o assunto.
3. **Comparação**: dois cartões ou duas barras, "antes" e "depois", com os números.
4. **Rodapé**: origem dos dados e nome do repositório.

A pergunta ou o assunto precisa estar visível antes da comparação. Quem vê a imagem sem o post tem que entender o que foi medido.

## O que evitar

- Texto pequeno e apagado para informação importante.
- Etiquetas de detalhe (negrito, tabela, cabeçalho). Esses detalhes vão no texto do post.
- Mais de um número em destaque.
- Sombra suave, gradiente, ícone decorativo e emoji.
- Fundo escuro. O estilo desta série é claro.

## Checklist antes de publicar

- [ ] O título diz o que mudou e quanto.
- [ ] A pergunta ou o assunto aparece em destaque, longe do rodapé.
- [ ] Cada número vem de `evals/RESULTS.md`.
- [ ] Nenhum texto quebra de forma estranha nem passa da borda do cartão.
- [ ] Rosa e amarelo seguem as regras de cor.
- [ ] A imagem funciona em tela de celular (testar a 400 px de largura).
