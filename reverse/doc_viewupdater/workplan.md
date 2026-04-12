# Doc Viewupdater Workplan

This workspace targets behavior-level reconstruction of WPS `doc_viewupdater`.
The goal is not source-level restoration. The goal is to reproduce layout and
incremental update behavior under fixed documents and fixed edit steps.

## Scope

- Input artifact: `/tmp/wpschunks/doc_viewupdater.3441a37e.chunk.en-US.js`
- Companion inputs:
  - `/tmp/wpschunks/doc_canvas_manager.93d728d1.chunk.en-US.js`
  - `/tmp/wps_open_word.bin`
  - runtime traces collected from real WPS pages
- Output:
  - readable pseudo-source and method index
  - runtime trace schema and hook plan
  - structural baseline schema and diff workflow

## Tracks

### 1. Static reconstruction

Purpose:
- turn the single-line bundle into readable analysis assets
- recover stable module boundaries and method graph
- define pseudo-types used by every other track

Must produce:
- normalized source files
- extracted methods
- call graph
- rename map
- unknowns list

### 2. Runtime forensics

Purpose:
- capture the real update pipeline from edit event to settled layout
- verify inferred control flow from static analysis
- export step-level NDJSON traces

Must produce:
- hook point list
- log schema
- trace reconstruction rules

### 3. Baseline and diff

Purpose:
- define behavior-level 1:1 acceptance
- record golden outputs from real WPS
- compare replay results from a reconstructed implementation

Must produce:
- sample matrix
- operation replay plan
- baseline schema
- diff buckets
- geometry baseline MVP spec in `reverse/doc_viewupdater/geometry-baseline-mvp.md`

## Canonical model

These names are shared across all tracks and should not drift:

- `ViewStatus`
- `LayoutPage`
- `SectionInfo`
- `TextLine`
- `Pack`
- `Lookahead`
- `Rollback`
- `OutdatedRange`
- `HostUpdater`
- `LineStatus`
- `PackStatus`

If a track needs a new core type, add it explicitly instead of inventing a
local alias.

## Primary pipeline

Every artifact should map back to this chain:

1. edit event enters updater
2. outdated range or flagged range is created
3. lookahead and rollback state is collected
4. line update executes
5. page update executes
6. stable layout state is emitted

## Milestones

### Milestone A

- static track can generate normalized source and method index
- runtime track can emit NDJSON traces for one edit step
- baseline track can define one complete document-step schema

### Milestone B

- at least 3 golden documents are replayable
- step-level traces can be linked to page and line outcomes
- first diff report can classify failures by bucket

### Milestone C

- 12 to 20 golden documents
- stable targeted regression flow
- module-level blame mapping from diff bucket to implementation area

## Current Phase Shift

The project has already accumulated a deep annotation-heavy regression set for
review/comment/revision behavior. That set now acts as the guardrail, not the
main source of progress.

The next implementation tranche is layout-first:

1. freeze the current ninety-four-sample annotation tranche as regression cover
2. capture layout-focused baselines for line breaking, paragraph flow, and page spill
3. rebuild a static page-layout core before pursuing more review UI breadth
4. add incremental reflow only after static pagination is reliable

## Acceptance

Behavior-level parity requires:

- exact match for `pageCount`
- exact match for page line `range.pos` and `range.len`
- exact match for section start pages
- exact match for annotation and revision anchors
- exact match for footnote and endnote landing pages

Geometry can allow minor tolerance, but structural mismatches fail the run.

## Non-goals

- original class and variable names
- original source file boundaries
- comment recovery
- source-map-grade reconstruction

## Notes

- The repository currently contains deleted historical research files. New work
  stays under `reverse/doc_viewupdater/` and must not restore or overwrite those
  paths.
