# Monorepo com pnpm workspaces

## Estrutura típica

```
meu-monorepo/
├── package.json
├── pnpm-workspace.yaml
├── pnpm-lock.yaml
├── .npmrc
├── tsconfig.base.json
├── apps/
│   ├── web/
│   │   └── package.json
│   └── api/
│       └── package.json
└── packages/
    ├── ui/
    │   └── package.json
    ├── utils/
    │   └── package.json
    └── config/
        └── package.json
```

Convenção: `apps/` para o que é executável ou deployável, `packages/` para bibliotecas compartilhadas.

## 1. `pnpm-workspace.yaml`

```yaml
packages:
  - "apps/*"
  - "packages/*"
```

## 2. `package.json` da raiz

```json
{
  "name": "meu-monorepo",
  "private": true,
  "packageManager": "pnpm@10.0.0",
  "scripts": {
    "build": "pnpm -r build",
    "dev": "pnpm -r --parallel dev",
    "test": "pnpm -r test",
    "lint": "pnpm -r lint"
  },
  "devDependencies": {
    "typescript": "^5.6.0"
  }
}
```

Coloque na raiz só as ferramentas compartilhadas (TypeScript, ESLint, Prettier).

## 3. Pacote compartilhado (`packages/utils/package.json`)

```json
{
  "name": "@meu/utils",
  "version": "0.0.0",
  "private": true,
  "main": "./dist/index.js",
  "types": "./dist/index.d.ts",
  "scripts": {
    "build": "tsc -p tsconfig.json"
  }
}
```

Use um escopo (`@meu/...`) para evitar conflito com pacotes do npm.

## 4. Consumindo um pacote interno

Em `apps/web/package.json`:

```json
{
  "name": "@meu/web",
  "dependencies": {
    "@meu/utils": "workspace:*",
    "@meu/ui": "workspace:*"
  }
}
```

O protocolo `workspace:*` faz o pnpm criar um link simbólico para o pacote local. Na publicação, ele é substituído pela versão real.

Pelo terminal:

```bash
pnpm --filter @meu/web add @meu/utils --workspace
```

## 5. Comandos úteis

```bash
pnpm install                          # instala tudo, um único lockfile
pnpm -r build                         # roda em todos os pacotes (ordem topológica)
pnpm --filter @meu/web dev            # só em um pacote
pnpm --filter "@meu/web..." build     # o pacote e suas dependências
pnpm --filter "...[origin/main]" test # só o que mudou desde a main
pnpm -w add -D prettier               # adiciona dependência na raiz
pnpm --filter @meu/api add zod        # adiciona dependência em um pacote
```

## 6. Configs compartilhadas

**TypeScript** (`tsconfig.base.json` na raiz):

```json
{
  "compilerOptions": {
    "strict": true,
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "declaration": true,
    "skipLibCheck": true
  }
}
```

Em cada pacote:

```json
{ "extends": "../../tsconfig.base.json", "include": ["src"] }
```

Para ESLint e Prettier, crie um pacote `packages/config` e exporte as configs de lá.

## 7. Dicas

- **Versões únicas com catalogs**: o pnpm suporta `catalog:` no `pnpm-workspace.yaml` para centralizar versões de dependências compartilhadas:
  ```yaml
  catalog:
    react: ^19.0.0
    typescript: ^5.6.0
  ```
  E nos pacotes: `"react": "catalog:"`.
- **Sem dependências fantasma**: o pnpm é estrito por padrão, então cada pacote precisa declarar o que usa. Isso é desejável.
- **Orquestração e cache**: quando os builds ficarem lentos, adicione **Turborepo** ou **Nx** sobre o pnpm. O pnpm cuida da instalação e dos links, e eles cuidam de cache e pipeline de tarefas.
- **Versionamento e publicação**: se for publicar pacotes, use **Changesets** (`@changesets/cli`).
- **Pacotes internos sem build**: em apps com bundler (Vite, Next), você pode apontar `main`/`exports` direto para `src/index.ts` e deixar o bundler compilar, o que evita o passo de build nas libs.
- **Docker/CI**: use `pnpm install --frozen-lockfile` e `pnpm deploy --filter @meu/api ./out` para gerar um pacote isolado de um app.

Se quiser, posso criar esse esqueleto aqui no diretório com as configs já prontas. É só dizer qual stack você usa (React, Next, Node/Express, etc.).
