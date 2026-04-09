/**
 * Development server for the DOCX viewer.
 *
 * Run: bun --hot src/viewer/app/serve.ts
 */

import index from "./index.html";
import { DEFAULT_FONTS } from "../font";

// Build font routes: /fonts/NotoSansSC.ttf → fonts/NotoSansSC.ttf
const fontRoutes: Record<string, Response> = {};
for (const def of DEFAULT_FONTS) {
  fontRoutes[`/fonts/${def.file}`] = new Response(Bun.file(`fonts/${def.file}`), {
    headers: { "Content-Type": "font/ttf", "Cache-Control": "public, max-age=86400" },
  });
}

Bun.serve({
  port: 3000,
  routes: {
    "/": index,
    "/document.docx": new Response(Bun.file("document.docx")),
    "/table.docx": new Response(Bun.file("table.docx")),
    ...fontRoutes,
  },
  development: {
    hmr: true,
    console: true,
  },
});

console.log("OpenWord viewer running at http://localhost:3000");
