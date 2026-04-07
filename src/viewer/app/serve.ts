/**
 * Development server for the DOCX viewer.
 *
 * Run: bun --hot src/viewer/app/serve.ts
 */

import index from "./index.html";

Bun.serve({
  port: 3000,
  routes: {
    "/": index,
  },
  development: {
    hmr: true,
    console: true,
  },
});

console.log("OpenWord viewer running at http://localhost:3000");
