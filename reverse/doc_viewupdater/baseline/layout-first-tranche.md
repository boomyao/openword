# Layout-First Tranche

This tranche reorients the reverse-engineering effort toward the user's actual
goal: WPS Word page layout and rendering parity.

The existing ninety-four review/comment/revision samples remain the regression
guardrail for updater-side annotation behavior. They are no longer the primary
source of forward progress.

## Immediate Objective

Build a first executable layout core that can:

- measure text with a real metric model
- break text into lines under a bounded content width
- paginate those lines into stable page boxes
- survive the first paragraph/style/edit regressions without collapsing into
  full-snapshot overwrite

## First Capture Order

### L01. single-paragraph-latin

- one plain English paragraph
- no comments, no revisions, no floating objects
- target: basic width-sensitive wrap and page-0 line generation

### L02. single-paragraph-chinese

- one pure Chinese paragraph
- target: non-whitespace break behavior

### L03. mixed-script-wrap

- one paragraph mixing Latin, Chinese, and punctuation
- target: mixed-script wrap boundaries and punctuation carry

### L04. paragraph-indent-spacing

- two to three paragraphs with first-line indent plus paragraph-before/after
- target: vertical paragraph spacing and line origin rules

### L05. geometry-style-font-size

- same prose before/after a font-size increase
- target: width + line-height drift under geometry-affecting style change

### L06. multi-page-basic-flow

- enough plain text to span multiple pages
- target: static pagination and stable page spill

### L07. paragraph-split-and-merge

- `Enter` then `Backspace` at a page boundary or late-page paragraph
- target: paragraph split/merge and page carry

### L08. mixed-script-incremental-edit

- insert/delete inside the mixed-script sample
- target: first incremental reflow harness for line/page-local edits

## Acceptance

Each layout-first sample should carry:

- full before/after page snapshots
- line ranges plus line geometry
- page outer rects
- paragraph-affecting style inputs when relevant
- final summary and runtime trace

Layout-first promotion requires:

- replay diff passes on pages and lines
- no regression on the current ninety-four annotation-heavy samples
- clear blame mapping to one of:
  - font metrics
  - line breaking
  - paragraph spacing
  - pagination
  - incremental invalidation

## Defer

Do not prioritize these until the tranche above is green:

- deeper revision/comment UI workflows
- additional review-filter permutations
- overlay rendering refinements that do not change core page layout
