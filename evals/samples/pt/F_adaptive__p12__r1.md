Crie um `pnpm-workspace.yaml` na raiz, separe o código em `apps/` (o que vai para deploy) e `packages/` (código compartilhado), e ligue os pacotes com o protocolo `workspace:*`.

Estrutura sugerida:

```
meu-monorepo/
├── package.json
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── apps/
│   └── web/
│       └── package.json
└── packages/
    ├── ui/
    │   └── package.json
    └── utils/
        └── package.json
```

Passos:

1. Crie a pasta e inicie o projeto.

```bash
mkdir meu-monorepo && cd meu-monorepo
pnpm init
```

2. Defina onde ficam os pacotes em `pnpm-workspace.yaml`.

```yaml
packages:
  - "apps/*"
  - "packages/*"
```

3. Marque a raiz como privada no `package.json`, para evitar publicação acidental. Deixe nela só as ferramentas comuns, como TypeScript e ESLint.

```json
{
  "name": "meu-monorepo",
  "private": true,
  "scripts": {
    "build": "pnpm -r build",
    "test": "pnpm -r test"
  }
}
```

4. Dê um nome com escopo a cada pacote, por exemplo `@meu/utils`, em `packages/utils/package.json`.

```json
{
  "name": "@meu/utils",
  "version": "0.0.0",
  "main": "./dist/index.js",
  "types": "./dist/index.d.ts",
  "scripts": { "build": "tsc" }
}
```

5. Use o pacote interno em outro pacote ou app. O pnpm cria um link simbólico para a pasta local, sem baixar nada do registry.

```bash
pnpm --filter @meu/web add @meu/utils --workspace
```

O resultado no `package.json` do app é:

```json
"dependencies": { "@meu/utils": "workspace:*" }
```

Comandos do dia a dia:

```bash
pnpm install                         # instala tudo a partir da raiz
pnpm -r build                        # roda o script em todos os pacotes
pnpm --filter @meu/web dev           # roda só em um pacote
pnpm --filter "...@meu/utils" build  # roda no pacote e nos que dependem dele
pnpm add -D typescript -w            # adiciona dependência na raiz
```

Boas práticas:

- Mantenha um `tsconfig.base.json` na raiz e faça cada pacote usar `extends`.
- Use `catalog:` no `pnpm-workspace.yaml` (pnpm 9.5 ou superior) para fixar uma versão única de React, TypeScript e outras bibliotecas em todos os pacotes.
- Faça cada pacote declarar todas as dependências que usa. Não conte com o hoisting (subir dependências para a raiz), porque o pnpm é estrito de propósito.
- Commite só o `pnpm-lock.yaml` da raiz. Existe um único lockfile para o workspace inteiro.
- Adicione Turborepo ou Nx quando o build ficar lento. Eles dão cache e executam as tarefas na ordem das dependências.
