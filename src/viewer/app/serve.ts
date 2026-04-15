/**
 * Development server for the DOCX viewer.
 *
 * Run: bun --hot src/viewer/app/serve.ts
 */

import { readdirSync } from "node:fs";

import index from "./index.html";
import { DEFAULT_FONTS } from "../font";

// Build font routes: /fonts/NotoSansSC.ttf → fonts/NotoSansSC.ttf
const fontRoutes: Record<string, Response> = {};
for (const def of DEFAULT_FONTS) {
  fontRoutes[`/fonts/${def.file}`] = new Response(Bun.file(`fonts/${def.file}`), {
    headers: { "Content-Type": "font/ttf", "Cache-Control": "public, max-age=86400" },
  });
}

const sampleDocRoutes: Record<string, Response> = {};
for (const entry of readdirSync("raw/docx/phase1", { withFileTypes: true })) {
  if (!entry.isFile() || !entry.name.endsWith(".docx")) {
    continue;
  }

  const route = `/raw/docx/phase1/${entry.name}`;
  sampleDocRoutes[route] = new Response(Bun.file(`raw/docx/phase1/${entry.name}`), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "Cache-Control": "public, max-age=3600",
    },
  });
}

const port = Number(Bun.env.PORT ?? "3100");

Bun.serve({
  port,
  routes: {
    "/": index,
    ...sampleDocRoutes,
    ...fontRoutes,
  },
  development: {
    hmr: true,
    console: true,
  },
});

console.log(`OpenWord viewer running at http://localhost:${port}`);
