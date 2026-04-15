# openword

OpenWord is a reverse-engineered re-implementation of the WPS Web document
rendering pipeline. The goal is a DOCX parser that emits WPS editor-compatible
object data and renders layout geometry byte-for-byte identical to WPS Web.

Runtime: [Bun](https://bun.com) (see `CLAUDE.md` for Bun-first conventions).

## Directory Layout

This repo follows a reverse-engineering project structure: raw artifacts,
readable decompiled sources, analysis notes, runtime probes, our reconstruction,
and fixtures are kept in separate layers.

```
raw/                    original WPS Web artifacts (do not modify)
  chunks/               minified JS chunks as served by WPS Web
  docx/phase{1,5,8,16,22}/   corpus samples + realworld/ (gitignored)

decompiled/             readable intermediate layer
  beautified/           prettified chunks (preferred for reading)
  symbols/              callgraphs, method indexes, symbol index

analysis/               reverse-engineering findings
  architecture/         module-level architecture docs
  models/               data model + algorithm models
  issues/               per-sample bug analyses + topic studies
  REVERSE_INDEX.md      top-level catalog

runtime/                code injected into the WPS Web browser session
  geometry-capture.js   live layout geometry exporter
  capture-server.ts     local HTTP endpoint that persists snapshots
  install-hooks.template.js  console paste template
  capture-playbook.md   capture procedure

src/                    our reconstruction (OOXML → layout → SVG renderer)
  ooxml/                OOXML reader + WPS data-model bridge
  viewer/               layout engine + SVG renderer
  doc_viewupdater/      doc_viewupdater reimplementation
  corpus/               corpus sample-id utilities

fixtures/               regression inputs
  font-metrics-cache/   generated via tools/fonts/*; gitignored
  geometry-baselines/   one dir per sample, each with wps/ow/diff JSON

tools/                  persistent tooling, grouped by purpose
  corpus/               corpus management + SVG regression
  fonts/                font metric cache generators
  geometry/             geometry export + diff + batch runners
  reverse/              beautify / extract / callgraph / grep

docs/                   project-level plans (corpus plan, font audit, etc.)
scratch/                one-off experiments; gitignored
```

## Key Commands

```bash
# SVG regression across all kept phases (the full corpus regression face)
bun tools/corpus/validate-corpus-svg.ts

# Geometry diff: WPS baseline vs OpenWord output for every captured sample
bun tools/geometry/batch-geometry-diff.ts

# Export geometry snapshot for a single docx
bun tools/geometry/export-geometry-snapshot.ts raw/docx/phase1/corpus-gov-001-admin-inspection-format.docx

# Capture a fresh WPS baseline (start the local server, then paste runtime/ snippet in WPS console)
bun runtime/capture-server.ts
```

## Where to Start Reading

1. [analysis/REVERSE_INDEX.md](analysis/REVERSE_INDEX.md) — catalog of reverse
   findings with links into every analysis file.
2. [analysis/architecture/RENDER_ARCHITECTURE.md](analysis/architecture/RENDER_ARCHITECTURE.md) —
   3-layer pipeline overview.
3. [analysis/models/geometry-baseline-mvp.md](analysis/models/geometry-baseline-mvp.md) —
   the geometry diff workflow this project is gated on.
