O erro aparece quando código que usa `fs` (módulo de arquivos do Node.js) entra no bundle do browser, que não tem esse módulo.

Causas mais comuns:

- Um arquivo com `"use client"` importa `fs` direto.
- Um Client Component importa um módulo que usa `fs`, como um util compartilhado ou um acesso a banco.
- Uma biblioteca de terceiros usa `fs` e você a importa no client.
- No Pages Router, você importa `fs` no topo da página e usa fora de `getServerSideProps` ou `getStaticProps`.

Para achar a origem, leia o import trace que o Next mostra no erro. Ele lista a cadeia de imports até o arquivo que chegou ao client.

Para corrigir:

1. Mova o código com `fs` para um Server Component, Route Handler, Server Action ou `getServerSideProps`.
2. Passe só o resultado (dados serializáveis) como prop para o Client Component.
3. Instale `server-only` e adicione `import "server-only"` no topo do módulo de servidor. Assim o build falha com uma mensagem clara se alguém importar esse módulo no client.

```bash
npm i server-only
```

Existe um atalho para o caso de uma biblioteca que só cita `fs` em um trecho que nunca roda no browser. Você diz ao webpack para ignorar `fs` no client:

```js
// next.config.js
module.exports = {
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = { ...config.resolve.fallback, fs: false };
    }
    return config;
  },
};
```

Esse atalho esconde o erro, não o resolve. Se o código chamar `fs` no browser, ele quebra em runtime. Se o projeto usa Turbopack, essa config de webpack não tem efeito.
