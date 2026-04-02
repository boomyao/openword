# OOXML Fixture Corpus

This directory holds the parser-first fixture corpus for the TypeScript OOXML
importer.

Each case is stored as a text-readable OPC package tree rather than a binary
`.docx` file:

- `cases/<fixture-id>/package/**`
  - normalized package parts such as `[Content_Types].xml`,
    `_rels/.rels`, `word/document.xml`, and related Word parts
- `cases/<fixture-id>/snapshot.json`
  - the checked-in `DocumentIR` snapshot produced by the current parser

Why this shape:

- fixture contents stay reviewable in git
- single-part edits are diffable
- new coverage can be added without committing binary zip blobs
- the same package tree can later be zipped into a real `.docx` if needed

Primary regression entrypoint:

- `reverse/doc_viewupdater/scripts/run-ooxml-fixture-regressions.ts`
- `reverse/doc_viewupdater/scripts/run-ooxml-fixture-suite.mjs`
  - prefers `bun`
  - falls back to `node + tsx` through
    `reverse/doc_viewupdater/scripts/ts-runtime-launcher.mjs`

Recommended workflow:

1. add or adjust a fixture package tree
2. run `node reverse/doc_viewupdater/scripts/run-ooxml-fixture-suite.mjs --write`
3. inspect the snapshot diff
4. rerun `node reverse/doc_viewupdater/scripts/run-ooxml-fixture-suite.mjs`
   and keep the suite green

Notes:

- the wrapper auto-resolves `OOXML_XMLDOM_MODULE` from common local paths when
  it is needed
- explicit Node fallback remains available:
  - `OOXML_XMLDOM_MODULE=/abs/path/to/@xmldom/xmldom/lib/index.js node reverse/doc_viewupdater/scripts/ts-runtime-launcher.mjs --runtime=node reverse/doc_viewupdater/scripts/run-ooxml-fixture-regressions.ts`
