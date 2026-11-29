Não, para uma lista de 20 itens o useMemo não vale a pena. O custo de renderizar 20 elementos é muito baixo, e o próprio useMemo tem custo: ele guarda o valor, compara as dependências a cada render e deixa o código mais difícil de ler.

Use useMemo quando uma destas situações aparecer:

- O cálculo é caro de verdade, como filtrar ou ordenar milhares de itens, ou fazer uma conta pesada.
- O valor vai como prop para um componente filho envolvido em React.memo, e a identidade do objeto ou array precisa ficar estável.
- O valor entra no array de dependências de outro hook (useEffect, useCallback), e uma nova referência a cada render causa efeitos indesejados.

Se você só faz um `.map()` para renderizar 20 itens, deixe sem memoização. Se notar lentidão, meça antes com o React DevTools Profiler e otimize só o ponto que o Profiler mostrar como lento.

Se o componente de cada item for pesado, a otimização mais útil costuma ser `React.memo` no item, com uma `key` estável, e não o useMemo na lista.
