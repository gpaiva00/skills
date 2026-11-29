Esse erro quase sempre significa que algum código que roda no **browser** está importando um módulo exclusivo do Node (`fs`, `path`, `child_process` etc.). O webpack/Turbopack do Next não tem polyfill para eles no bundle do client.

## Causas mais comuns

1. **Componente `"use client"` (ou algo importado por ele) usando `fs`**: direta ou indiretamente, via um helper, util ou lib.
2. **Função de servidor importada no client**: por exemplo, um `lib/posts.ts` que lê arquivos com `fs` e é importado por um componente client.
3. **`getServerSideProps`/`getStaticProps` (Pages Router)**: o Next remove esses exports do bundle do client, mas só se o `fs` for usado *dentro* deles. Se o `import fs` ou o uso estiver em outro lugar do arquivo, o erro aparece.
4. **Lib de terceiros que depende de `fs`**: por exemplo, `dotenv`, `knex`, `pg`, `sharp`, `gray-matter` ou `winston`, importada em código que vai para o client.
5. **Barrel files (`index.ts`)**: importar algo de um `index` que reexporta código server-only puxa tudo junto para o bundle do client.

## Como achar o culpado

O output do build mostra o **import trace**:

```
Import trace for requested module:
./lib/posts.ts
./components/PostList.tsx
./app/page.tsx
```

Siga esse trace de baixo para cima: o primeiro arquivo `"use client"` (ou a página, no Pages Router) é onde o código server vaza para o client.

## Correções

- **Mover o uso de `fs` para o servidor**: no App Router, leia o arquivo em um Server Component (sem `"use client"`) e passe os dados por props ao componente client.
- **Marcar o módulo como server-only**: `npm i server-only` e `import "server-only"` no topo do arquivo. Assim o build falha com uma mensagem clara se alguém importá-lo no client.
- **Pages Router**: mantenha todo uso de `fs` dentro de `getStaticProps`/`getServerSideProps` ou de API routes.
- **Import dinâmico no servidor**: `const fs = await import("fs")` dentro da função que só roda no servidor.
- **Último recurso (não recomendo)**: no `next.config.js`, `webpack: (config, { isServer }) => { if (!isServer) config.resolve.fallback = { fs: false }; return config; }`. Isso só silencia o erro; se o código rodar no browser, vai quebrar em runtime.

Se quiser, cole o import trace do erro ou me diga a estrutura (App ou Pages Router) e eu aponto o arquivo exato. Também posso olhar o projeto, se ele estiver neste diretório.
