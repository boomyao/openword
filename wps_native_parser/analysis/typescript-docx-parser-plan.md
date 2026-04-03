# TypeScript `.docx` Parser Plan

This note answers a narrower question than the native reverse notes:

- can the native WPS Word parser be translated into TypeScript?

Current answer:

- `.docx` / OOXML: yes, by reimplementation
- native parser 1:1 binary lift: no
- practical target: rebuild a TS parser with equivalent staged responsibilities

## Decision

The current native evidence is already enough to justify a TypeScript parser
plan for `.docx`:

- package access
- OOXML part discovery
- XML part readers
- import orchestration
- document-object landing

What it does not justify is a promise of full WPS/Word compatibility on the
first pass.

So the right framing is:

- spec-first and evidence-guided reimplementation
- not native decompilation translated line-by-line

## Scope

### In scope for the first parser tranche

- `.docx` package parsing
- OPC relationships and content types
- main document body
- styles
- numbering
- settings
- theme
- font table
- comments
- footnotes and endnotes
- header and footer parts
- section references between those parts

### Explicitly out of scope for the first tranche

- legacy binary `.doc`
- full VBA / macro behavior
- complete drawing / text box fidelity
- complete field behavior
- complete revision behavior
- full math fidelity
- `altChunk` content materialization
- full `customXml` semantics
- writer/export parity

Those can be added later, but they should not block a usable first parser.

## Practical Goal In This Repo

This repository already has a post-parse reconstruction target under
`src/doc_viewupdater`.

So the TypeScript parser should not try to own layout, rendering, or incremental
update. Its first job is narrower:

1. read a `.docx` package
2. build a stable intermediate representation
3. optionally bridge that IR into the document model expected by the
   reconstruction work

The clean boundary is:

- parser owns package, XML parts, semantic import, document IR
- `doc_viewupdater` continues to own layout, rendering, and incremental update

## Recommended Repository Shape

The repo currently has no top-level `package.json` or `tsconfig`, so the first
implementation step should stay modular and leaf-oriented.

Recommended future source layout:

```text
src/ooxml/
  opc/
    zip-reader.ts
    package-reader.ts
    content-types.ts
    relationships.ts
    part-names.ts
  xml/
    xml-reader.ts
    node-cursor.ts
    values.ts
  word/
    main-document-reader.ts
    part-dispatch.ts
    readers/
      document-reader.ts
      styles-reader.ts
      numbering-reader.ts
      settings-reader.ts
      theme-reader.ts
      font-table-reader.ts
      comments-reader.ts
      footnotes-reader.ts
      endnotes-reader.ts
      header-reader.ts
      footer-reader.ts
    callbacks/
      content-callback.ts
  ir/
    document.ts
    block.ts
    inline.ts
    styles.ts
    numbering.ts
    sections.ts
    annotations.ts
    notes.ts
    fields.ts
  import/
    document-importer.ts
    part-context.ts
    part-registry.ts
    doc-factory.ts
  bridge/
    to-doc-viewupdater.ts
```

This is deliberately close to what the native reverse work now suggests.

## Native-To-TS Mapping

The current native findings map cleanly into TS module responsibilities:

- `ziparchive.framework`
  - TS analogue: `src/ooxml/opc/zip-reader.ts`
- `WordMainPart::Read(...)`
  - TS analogue: `src/ooxml/word/main-document-reader.ts`
- `Wml*Part::Read(...)`
  - TS analogue: `src/ooxml/word/readers/*.ts`
- `WmlContentCallBack::*`
  - TS analogue: `src/ooxml/word/callbacks/content-callback.ts`
- `KTxDocumentImporter`
  - TS analogue: `src/ooxml/import/document-importer.ts`
- `KDx*`
  - TS analogue: direct part-to-IR import helpers
- `KDy*`
  - TS analogue: document-side integration / normalization helpers
- `KWpsDocumentFactory`
  - TS analogue: `src/ooxml/import/doc-factory.ts`
- `wpsxmlrw` `KXml*`
  - TS analogue: `src/ooxml/xml/*` plus part-specific reader helpers

## Minimal IR

The first parser should emit a stable IR that is simpler than the full runtime
layout model but rich enough to preserve document semantics.

Recommended minimum:

- `DocumentIR`
  - `metadata`
  - `sections`
  - `styles`
  - `numbering`
  - `fontTable`
  - `theme`
  - `comments`
  - `footnotes`
  - `endnotes`
- `SectionIR`
  - page settings
  - header/footer refs
  - block list
- `ParagraphIR`
  - paragraph properties
  - run list
  - numbering ref
  - style ref
  - section-break marker when present
- `RunIR`
  - text
  - run properties
  - field markers
  - comment anchors
  - note refs
  - drawing placeholders
- `TableIR`
  - rows
  - cells
  - cell block content

This IR should stay independent from the current `doc_viewupdater` types.
Bridging should be an explicit adapter, not a baked-in parser concern.

## First Mandatory Parts

If the goal is "usable parser soon", these are the mandatory parts:

1. `[Content_Types].xml`
2. `_rels/.rels`
3. `word/document.xml`
4. `word/_rels/document.xml.rels`
5. `word/styles.xml`
6. `word/numbering.xml`
7. `word/settings.xml`
8. `word/theme/theme1.xml`
9. `word/fontTable.xml`
10. `word/comments.xml`
11. `word/footnotes.xml`
12. `word/endnotes.xml`
13. referenced `word/header*.xml`
14. referenced `word/footer*.xml`

Without this set, the parser will parse text but still miss too much structural
state to be useful for a Word-style reconstruction pipeline.

## Suggested Parsing Pipeline

### Phase 1: OPC package read

- open zip
- read content types
- read package relationships
- resolve the main document part

### Phase 2: main part dispatch

- parse `document.xml`
- inspect `document.xml.rels`
- discover referenced parts
- register optional parts that actually exist

### Phase 3: part readers

- parse styles, numbering, settings, theme, font table
- parse comments and notes
- parse headers and footers

### Phase 4: semantic import

- build paragraph/run/table objects
- resolve style inheritance
- resolve numbering references
- attach comments / notes / header-footer refs
- preserve unresolved or unsupported constructs as placeholders

### Phase 5: bridge

- convert `DocumentIR` into a narrower shape that downstream layout code can
  consume
- keep unsupported constructs explicit instead of silently dropping them

## How To Keep This Feasible

The parser becomes tractable if we keep these rules:

- `.docx` only in the first tranche
- preserve unknown nodes instead of fully supporting them
- use placeholders for drawings, fields, math, and unsupported revision forms
- separate raw XML reading from semantic import
- separate semantic import from downstream layout bridging

The easiest way to fail is to combine all three layers too early.

## Recommended First Milestone

The first milestone should not be "render a full Word file". It should be:

- parse one representative `.docx`
- emit stable JSON IR
- cover:
  - paragraphs and runs
  - styles
  - numbering
  - sections
  - comments
  - footnotes/endnotes
  - header/footer references

Success criteria for milestone 1:

- no crash on the sample document
- deterministic IR output
- part graph is explicit
- unsupported constructs are preserved as typed placeholders

## Recommended Second Milestone

Only after milestone 1 is green:

- add bridge output that can feed a simplified downstream document model
- start mapping parser output toward the structures already reconstructed under
  `src/doc_viewupdater`
- add fixture-based regression cases

## Main Risks

- style inheritance is deeper than it first appears
- numbering is easy to under-model
- section/header-footer linkage is easy to get subtly wrong
- comments and notes require anchor mapping, not just side-table parsing
- fields, revisions, drawings, and math can explode scope if treated as
  milestone-1 blockers

## Bottom Line

From the current state of reverse work, a TypeScript `.docx` parser is
practical.

The practical strategy is:

- rebuild the parser in staged TS modules
- mirror native responsibilities at the module level
- keep first-tranche scope to OOXML parts that unblock a useful document IR
- postpone full Word/WPS compatibility until after the parser core is stable
