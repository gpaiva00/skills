The most likely cause is that code in your client bundle imports a Node.js module, such as `fs`, which does not exist in the browser.

Common sources:

1. A client component imports server-only code. In Next.js, a file marked `"use client"` (or any file it imports) pulls in a module that uses `fs`, `path`, or a database library.
2. A shared utility file mixes server and client code. A helper that reads files is imported by a component, so the whole file goes into the client bundle.
3. A library that needs Node is used in the browser. Examples are `fs-extra`, `dotenv`, `knex`, `pg`, `sharp`, and some config or markdown loaders.
4. A server-only function runs in the wrong place. Examples are `getServerSideProps` helpers imported at the top level of a page, or code used in `useEffect` or event handlers.
5. Webpack 5 no longer adds Node polyfills (substitute browser versions of Node modules). Older packages that relied on this now fail.

How to find the cause:

1. Read the full error. The "Import trace" lines list the chain of files from the client entry to the one that imports `fs`.
2. Open the last file in that chain and find the `fs` import, direct or from a package.
3. Move that code to a server-only place: a Server Component, an API route, a route handler, or a server action.
4. Optionally add `import "server-only"` at the top of the server file. The build then fails with a clear message if a client file imports it.

If you must keep a package that needs `fs` and it is not actually used in the browser, you can stub it in `next.config.js`:

```js
module.exports = {
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = { ...config.resolve.fallback, fs: false };
    }
    return config;
  },
};
```

Use this only as a last resort. It hides the problem, and the code will fail at run time if it calls `fs`.

If the import trace does not make the cause clear, paste it here, or tell me where the project is, and I can read the files.
