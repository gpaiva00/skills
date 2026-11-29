This error means client-side (browser) code is importing a Node-only module. The bundler (webpack, Next.js, etc.) has no browser version of `fs` to resolve.

**Common causes**

1. **Server-only code imported into a client component.** A file that uses `fs`, `path`, or `child_process` is imported, directly or transitively, by a component marked `"use client"` or by a page's client bundle. This is the most frequent cause. A shared `utils.ts` that mixes server and client helpers is a typical culprit.
2. **Next.js data-fetching code leaking.** In the Pages Router, `getServerSideProps` and `getStaticProps` are normally tree-shaken out of the client bundle. That fails if you import `fs` at the top level and also use it in code that isn't stripped, or if the helper is called from the component body.
3. **A dependency that uses `fs`.** Examples are `gray-matter`, `dotenv`, `winston`, `sharp`, `pg`, `knex`, and some markdown or config loaders. Your code may import them in a client path, or a library may expect a Node environment.
4. **A barrel file (`index.ts`) re-exporting server and client code together.** Importing one client-safe item pulls the whole file, including the `fs` import, into the client bundle.
5. **A webpack 5 upgrade.** Webpack 5 stopped auto-polyfilling Node core modules, so code that previously built can now fail.
6. **A server-only module imported from an Edge or middleware runtime or from a Web Worker.** These runtimes don't have `fs` either.

**How to find it**

- Read the full build error. It prints an import trace such as `./lib/foo.ts → ./components/Bar.tsx`, which shows which client file pulls in `fs`.
- Run `grep -rn "from 'fs'\|require('fs')\|node:fs" src/` and check whether any of those files are reachable from client code.

**Fixes**

- Move the `fs` logic into a server-only location, such as a Server Component, an API route or route handler, a server action, or `getStaticProps`. Pass the results to the client as props.
- Add `import "server-only"` at the top of server modules. The build then fails with a clear message if a client file imports one.
- Split mixed utility files into `*.server.ts` and `*.client.ts`.
- For Next.js, as a last resort for a library that only conditionally uses `fs`, set this in `next.config.js`:
  ```js
  webpack: (config, { isServer }) => {
    if (!isServer) config.resolve.fallback = { ...config.resolve.fallback, fs: false };
    return config;
  }
  ```
  This hides the error but doesn't fix the underlying issue. If the code actually runs `fs` in the browser, it will fail at runtime.

If you paste the full error with the import trace, or tell me the framework, I can point to the specific cause. I can also search this project for it if you point me to the code.
