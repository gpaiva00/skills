Provavelmente não vale a pena. Para 20 itens, o custo de renderizar é desprezível (microssegundos), e o `useMemo` tem custo próprio: comparar dependências, guardar o valor em memória e deixar o código mais difícil de ler.

**Quando não usar (seu caso):**
- Lista pequena com mapeamento simples (`items.map(...)` retornando JSX).
- Cálculos baratos, como filtrar ou ordenar 20 itens.

**Quando passa a valer a pena:**
- O cálculo é realmente caro (ordenação/filtragem pesada, transformação com muitos itens ou lógica complexa).
- O valor memoizado é passado como prop para um componente filho envolvido em `React.memo`, ou como dependência de outro hook (`useEffect`, `useMemo`), e você precisa de referência estável.
- Você mediu no React DevTools Profiler e viu que há um gargalo real.

**Recomendação:** deixe sem `useMemo`. Se mais tarde notar lentidão, meça primeiro e só então otimize. Se a lista crescer para centenas ou milhares de itens, aí considere virtualização (como `react-window`) antes de pensar em memoização.

Se quiser, me mostre o componente e eu confirmo se há algo específico que justifique memoização, como um filho pesado ou uma referência instável sendo passada como prop.
