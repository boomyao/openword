# Canonical Model

This document defines the shared object model used across the `doc_viewupdater`
reverse-engineering tracks. The goal is to keep static extraction, runtime
traces, and baseline comparisons aligned on the same concepts and field names.

## Scope

This model covers:

- static method inventory and call graph artifacts
- runtime trace entries captured from a live WPS session
- baseline snapshots used for behavior-level diffing

It does not try to recover original source names or webpack module boundaries.

## Core Objects

### `Updater`

The top-level layout/update engine.

Key fields:

- `data`
- `document`
- `view`
- `glyphpool`
- `autonum`
- `lookaheads`
- `scheduler`

Primary responsibilities:

- receive edit and style events
- mark outdated ranges
- collect lookahead and rollback state
- schedule page and line updates

### `Document`

The logical document model observed by the updater.

Key fields:

- `sections`
- `documentFields`
- `footnotes`
- `endnotes`
- `footnoteBodys`
- `endnoteBodys`
- `viewSettings`
- `concernRanges`

### `View`

The current rendered layout state.

Key fields:

- `layout_pages`
- `pageCount`
- `pagePos`
- `pageWidths`
- `page_heights`
- `outer_rects`
- `expired`
- `scheduling`
- `secPageCountCache`

### `Section`

Represents a logical section and its pagination rules.

Key fields:

- `sectionIndex`
- `startPage`
- `pageNum`
- `end`
- `appendPrevSection`
- `markType`

### `LayoutPage`

A single page in the computed layout.

Key fields:

- `layout_index`
- `pageNum`
- `section`
- `mainRange`
- `outer_rect`
- `isPageBroken`
- `isSecFirstPage`
- `hostUpdater`

### `TextLine`

A line produced by the layout engine.

Key fields:

- `range`
- `top`
- `bottom`
- `baseline`
- `policy`
- `lineUpdater`
- `packStatus`

### `Pack`

A layout pack used while building pages and lines.

Key fields:

- `range`
- `host`
- `outer_rect`
- `lookaheadPosOfLayers`
- `settledPos`
- `brokenInfo`

### `Lookahead`

A recovery hint used to continue or roll back layout work.

Key fields:

- `begin`
- `end`
- `type`
- `breakingLine`
- `breakingPack`
- `host`

### `Rollback`

A range reopened after invalidation or page/line failure.

Key fields:

- `begin`
- `end`
- `host_path`

### `OutdatedRange`

A range marked by edit/style/font events for relayout.

Key fields:

- `begin`
- `end`
- `lines`
- `hostUpdater`

## Canonical Field Map

Use these field names in all analysis artifacts:

- `page_index`
- `section_index`
- `page_count`
- `updated_pages`
- `range`
- `line`
- `lookaheads`
- `rollbacks`
- `stable`
- `status`
- `args`
- `result`

This matches the runtime trace schema and the baseline schema.

## Relationship Graph

- `Updater` owns a `Document` and a `View`
- `Document` owns `Section` collections and note/field collections
- `View` owns `LayoutPage` instances
- `LayoutPage` contains `TextLine` ranges and page geometry
- `TextLine` is computed from `Pack` and line status objects
- `Lookahead` and `Rollback` describe recovery boundaries between layout passes
- `OutdatedRange` feeds invalidation, recovery, and update scheduling

## Alignment With Other Artifacts

### Static index

- `analysis/method-index.json` enumerates methods on the updater and helper
  classes.
- `analysis/callgraph.json` captures method-to-method references.
- `analysis/doc_viewupdater.normalized.meta.json` records the normalized source
  and method inventory.

Canonical mapping:

- method inventory -> `Updater` and helper objects
- call graph -> update pipeline and recovery pipeline
- normalization meta -> extraction provenance

### Runtime schema

The runtime log schema records one hook event per line.

Canonical mapping:

- `method` -> canonical method name
- `phase` -> `enter` / `exit` / `event`
- `range` -> `OutdatedRange` or `TextLine` span
- `line` -> `TextLine`
- `lookaheads` -> `Lookahead`
- `rollbacks` -> `Rollback`
- `updated_pages` -> `LayoutPage` indices
- `page_count` -> current `View.pageCount`
- `stable` -> settled layout state

### Baseline schema

The baseline schema stores document-level and step-level snapshots.

Canonical mapping:

- `document.initialState` -> `View` snapshot
- `steps[].before` / `after` / `stableAfter` -> layout snapshots
- `pages[]` -> `LayoutPage`
- `pages[].lines[]` -> `TextLine`
- `objects[]` -> anchored drawing/comment/note objects
- `engineState.lookaheads` -> `Lookahead`
- `engineState.rollbacks` -> `Rollback`

## Ambiguities

These are intentionally left as implementation-specific until later:

- exact class names from the minified bundle
- exact browser-side object identity model
- source-map-grade module boundaries
- internal pack/lane policy implementations

## Versioning

If the model changes, update this document and `canonical-model.json` together.

