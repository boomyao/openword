# court-001 cluster taxonomy
Purpose: doc-only fallback for R78. `court-001` is not a single constant-offset fix; it is a table-structure mismatch with one downstream page-3 geometry symptom.
## Guard
- Baseline guard rechecked first: `6714 structural / 2791 geometry / 0 charGeometry`.
## Sample shape
- Source: `raw/docx/phase1/corpus-court-001-guarantee-insurance-complaint.docx`
- One section only: `w:pgSz 11906x16838`, `w:pgMar top=1440 right=1800 bottom=1440 left=1800 header=851 footer=992`, `w:cols num=1 space=425`
- No `w:headerReference`, `w:footerReference`, or `w:titlePg`
- One main table: `30` rows, `3` grid columns (`2734 / 11 / 6192`), many rows with `w:trHeight hRule="atLeast"`
- Representative row pattern: left label cell + right `gridSpan=2` content cell; no section/header oddities to explain a global page offset
## Structural mismatches: 343
- All are line presence mismatches; there are no layoutType-only mismatches in this sample diff
- Direction split: `172` WPS-only lines (`expected:true actual:false`) and `171` OW-only lines (`expected:false actual:true`)
- Layout split: `169` WPS `TableLine` misses vs `174` OW `TextLine` extras
- Page split: page 0=`112`, page 1=`98`, page 2=`86`, page 3=`47`
- Per-page type split:
  - page 0: `55 TableLine` misses + `57 TextLine` extras
  - page 1: `49 TableLine` misses + `49 TextLine` extras
  - page 2: `42 TableLine` misses + `44 TextLine` extras
  - page 3: `23 TableLine` misses + `24 TextLine` extras
## What the structure says
- WPS baseline is table-native across all 4 pages:
  - page 0: `3 TextLine + 55 TableLine`
  - page 1: `49 TableLine`
  - page 2: `42 TableLine`
  - page 3: `23 TableLine + 5 TextLine`
- OW baseline is flat across all 4 pages:
  - page 0: `60 TextLine`
  - page 1: `49 TextLine`
  - page 2: `44 TextLine`
  - page 3: `23 TextLine`
- This matches the known OW gap in `table-line-openword-gap.md`: flat cell lines are being exported instead of WPS-style row-host child lines
## Geometry mismatches: 6
- Only two lines drift, both on page 3, both with the same delta on all fields
- `line|main|TextLine|text|2d51575d`
  - `rect.top 608.40 -> 514.76` (`-93.64`)
  - `rect.bottom 637.73 -> 544.09` (`-93.64`)
  - `baseline 631.87 -> 538.23` (`-93.64`)
- `line|main|TextLine|text|b9e61ad3`
  - `rect.top 637.73 -> 544.09` (`-93.64`)
  - `rect.bottom 667.07 -> 573.43` (`-93.64`)
  - `baseline 661.20 -> 567.56` (`-93.64`)
## Why the geometry drift is downstream of the table wall
- WPS page-3 tail before the final paragraphs:
  - `2559:1 TableLine`
  - `2556:3 TableLine`
  - `2561:13 TableLine`
  - `2574:1 TableLine`
  - `2575:1 TableLine`
  - then real text at `2577:1`, `2578:36`, `2614:15`, `2629:1`, `2630:1`
- OW page-3 tail:
  - `2531:1 TextLine`
  - `2528:3 TextLine`
  - `2532:13 TextLine`
  - `2545:1 TextLine`
  - `2546:1 TextLine`
  - `2547:1 TextLine`
  - then real text at `2548:36`, `2584:15`, `2599:1`, `2600:1`
- The two geometry drifts start exactly after OW exits the table early; this is not an isolated header/footer or page-origin bug
## Reverse grounding for next round
- WPS row-host construction and child cell-page seeding happen in `Co.makeTableLine()` at `pretty.js:13146-13251`
- Row-band height is finalized in `Jn.calcTableLineHeight()` at `pretty.js:7387-7428`
- Last-row trailer is added only in `Jn.adjustTableLineHeight()` at `pretty.js:7590-7598`
- Host finalization hands the finished row upward from `Jn.leaveHost()` at `pretty.js:7293-7313`
## Most promising R79 sub-cluster
- Treat this as a TableLine row-band/export problem, not a constant offset fix
- Narrowest grounded target:
  - compare WPS `calcTableLineHeight()` / `adjustTableLineHeight()` row-band bottom accumulation against OW `layoutTableRow()` and flat export
  - especially OW `row.heightPx = rowHeight + cellSpacingPx * 2` in `src/viewer/layout/table-layouter.ts:1278`
  - and OW’s flat `layoutType = line.isTableLine || line.cellTransform ? "TableLine" : "TextLine"` export in `src/viewer/debug/export-geometry-snapshot.ts:363`
- Do not attack page metrics first; the page-3 `-93.64` drift is a consequence of exiting the table too early.
