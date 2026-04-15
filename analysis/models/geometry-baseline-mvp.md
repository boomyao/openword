# Geometry Baseline MVP

This document defines the minimum viable workflow for true WPS layout
alignment using page-object geometry, not just page counts.

## Why

The current corpus flow is useful but incomplete:

- `validate-corpus-svg` proves that a document parses, paginates, and renders
  SVG without obvious corruption
- page-count parity does not prove line positions, table geometry, floating
  object placement, footnote landing, or page-local break behavior

For layout parity, the real source of truth must be a captured WPS page model
with geometry.

## MVP Goal

For a fixed `.docx` sample, capture a stable WPS layout snapshot and compare it
against our own layout snapshot using the same schema.

The MVP is successful when a diff report can answer:

1. Did the document produce the same number of pages?
2. Did each page produce the same structural objects?
3. Did matching lines and objects land on the same page?
4. Are their rectangles and baselines within tolerance?

## Non-goals

- screenshot or pixel diff as the primary truth source
- full editor-state capture
- incremental update parity in the first slice
- restoring original WPS private class names

The MVP is static-layout-first.

## Canonical Artifact Set

For each sample, persist three files:

1. `sample.geometry.wps.json`
2. `sample.geometry.ow.json`
3. `sample.geometry.diff.json`

Recommended location:

- `fixtures/geometry-baselines/<sample-id>/`

Example:

```text
fixtures/geometry-baselines/corpus-gov-001/
  sample.geometry.wps.json
  sample.geometry.ow.json
  sample.geometry.diff.json
```

## Canonical Schema

The schema should reuse existing repo terms where possible:

- `Rect`
- `Range`
- `LayoutPage`
- `TextLine`
- `CapturedObject`

The geometry snapshot should look like:

```ts
interface GeometrySnapshot {
  sampleId: string;
  sourcePath?: string;
  producer: "wps" | "openword";
  version: 1;
  pageCount: number;
  pages: GeometryPage[];
  sections?: GeometrySection[];
  objects?: GeometryObject[];
  metadata?: Record<string, unknown>;
}

interface GeometrySection {
  sectionIndex: number;
  startPage: number;
  pageNum: number;
}

interface GeometryPage {
  pageIndex: number;
  pageNum: number;
  outerRect: Rect;
  mainRange?: Range;
  lines: GeometryLine[];
  objects: GeometryObjectRef[];
}

interface GeometryLine {
  lineId: string;
  pageIndex: number;
  range: Range;
  rect: Rect;
  baseline?: number;
  layoutType?: "TextLine" | "TableLine" | string;
  policy?: string;
  hostPath?: string;
  textDigest?: string;
}

interface GeometryObjectRef {
  objectId: string;
}

interface GeometryObject {
  objectId: string;
  pageIndex: number;
  kind: string;
  rect: Rect;
  range?: Range;
  anchorRange?: Range;
  wrapMode?: string;
  textDigest?: string;
}
```

## What To Capture From WPS

The first cut should capture only stable, layout-relevant geometry.

Required:

- page count
- page `outerRect`
- page order
- per-page line list with:
  - `range.begin` / `range.len`
  - `top`
  - `bottom`
  - `baseline` if available
  - `layoutType`
  - `hostPath` if available
- per-page object list for:
  - floating pictures
  - floating shapes
  - table-local drawings
  - textboxes
  - footnote/endnote blocks if they expose rects cleanly

Optional for MVP, but valuable:

- `mainRange` per page
- section start-page info
- line policy / pack host metadata

Do not block the MVP on comments, revisions, or selection state.

## WPS Hook Point Requirements

The capture must happen after layout is stable, not mid-update.

The hook should run only when all of these are true:

- view has a final `pageCount`
- `layout_pages` exists
- page rects are populated
- no pending scheduling flag remains

The capture source should prefer runtime model data over DOM:

1. `view.layout_pages`
2. `view.outer_rects` or equivalent page rect cache
3. line objects attached to each page
4. object managers attached to page/document model

DOM inspection is only a fallback when a runtime object has no stable rect API.

## OpenWord Export Path

The OpenWord side should export the same schema from our own layout result.

Primary source:

- `DocumentLayouter.layoutAll()`
- `LayoutPage.outerRect`
- `LayoutPage.lines`
- page-local floating object collections

This should become a dedicated exporter instead of ad hoc JSON dumping.

Suggested file:

- `src/viewer/debug/export-geometry-snapshot.ts`

Suggested CLI:

```bash
bun tools/geometry/export-geometry-snapshot.ts raw/docx/phase1/corpus-gov-001-admin-inspection-format.docx
```

## Stable Identity Rules

The diff must not rely on raw array index alone.

### Line identity

Use this priority:

1. `pageIndex + range.pos + range.len + layoutType`
2. add `hostPath` when available
3. add `textDigest` only as a tiebreaker

Recommended line id:

```text
line:<pageIndex>:<range.pos>:<range.len>:<layoutType>:<hostPath?>
```

### Object identity

Use this priority:

1. `pageIndex + kind + range`
2. else `pageIndex + kind + anchorRange`
3. else `pageIndex + kind + textDigest`
4. rect-only matching is last resort and should be explicitly flagged as weak

## Normalization Rules

Normalize before diffing.

- all coordinates use CSS pixel space
- all rectangles use `{ left, top, right, bottom }`
- round exported coordinates to 2 decimal places for persisted baselines
- strip transient runtime-only fields
- sort pages by `pageIndex`
- sort lines by `rect.top`, then `range.pos`
- sort objects by `pageIndex`, `kind`, `range.pos`

If WPS and OpenWord use different coordinate origins for a page, normalize into
page-local coordinates before persisting.

Preferred page-local transform:

- page origin is `(outerRect.left, outerRect.top)`
- every line/object rect becomes local to its page
- `outerRect` is still preserved globally for sanity checks

## Diff Strategy

The diff should be layered, not flat.

### Bucket 1: structural

Hard failures:

- `pageCount` mismatch
- missing page
- missing line
- missing object
- duplicated line/object id

### Bucket 2: page anchoring

Hard failures:

- matching line/object appears on different `pageIndex`
- section start page mismatch

### Bucket 3: geometry

Tolerance-based failures:

- `outerRect` delta too large
- line `top` / `bottom` / `baseline` drift too large
- object rect drift too large

### Bucket 4: weak-match

Diagnostic failures:

- line/object matched only by fallback heuristic
- ambiguous candidate set

## MVP Tolerances

Use explicit tolerances per object type.

Recommended initial thresholds:

- page `outerRect`: `0.50px`
- line `top` / `bottom`: `0.75px`
- line `baseline`: `0.75px`
- object rect edges: `1.00px`

These are acceptance thresholds, not target quality. The long-term target is
to push them down, but the MVP should tolerate routine font raster and float
rounding noise.

## Diff Output Shape

The report must be machine-readable and easy to summarize.

```ts
interface GeometryDiffReport {
  sampleId: string;
  ok: boolean;
  summary: {
    pageCountExpected: number;
    pageCountActual: number;
    structuralMismatchCount: number;
    pageAnchorMismatchCount: number;
    geometryMismatchCount: number;
    weakMatchCount: number;
  };
  mismatches: GeometryMismatch[];
}

interface GeometryMismatch {
  bucket: "structural" | "page-anchor" | "geometry" | "weak-match";
  entity: "page" | "line" | "object" | "section";
  id: string;
  pageIndex?: number;
  field: string;
  expected?: unknown;
  actual?: unknown;
  delta?: number;
  detail?: string;
}
```

## MVP Sample Set

Do not start with the whole corpus.

Start with 8 to 12 samples covering:

- plain body paragraphs
- headings with mixed spacing
- simple table
- nested table
- floating picture
- textbox
- page/section break
- footnote or header/footer

Good candidates already in this repo include:

- `corpus-gov-001`
- `corpus-openxmlsdk-030`
- `corpus-openxmlsdk-061`
- `corpus-poi-113`
- `corpus-libreoffice-194`
- `corpus-libreoffice-204`
- `corpus-libreoffice-205`
- `corpus-libreoffice-208`

## Implementation Order

### Phase 1

- define canonical snapshot schema in TypeScript
- build OpenWord exporter
- persist one `openword` snapshot for one sample

### Phase 2

- capture one WPS snapshot from runtime hooks
- normalize WPS snapshot into the same schema
- manually inspect one sample end to end

### Phase 3

- implement diff engine with mismatch buckets
- run it on 3 to 5 samples
- refine ids and tolerances until false positives are manageable

### Phase 4

- scale to 8 to 12 samples
- add a CLI command and failure summary
- make geometry diff the primary acceptance signal for layout work

## Exit Criteria

This MVP is done when:

1. one command can export `openword` geometry for a sample
2. one WPS capture can be normalized into the same schema
3. one diff command can classify structural, page-anchor, and geometry failures
4. at least 8 samples run with stable, repeatable diff output

At that point, page-count validation becomes a coarse smoke test, and geometry
diff becomes the real layout parity gate.
