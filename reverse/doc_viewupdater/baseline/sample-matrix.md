# Sample Matrix

This matrix defines the golden document set used to baseline `doc_viewupdater`.
The goal is not exhaustive document coverage, but stable coverage of the layout
features that most often break behavior-level parity.

## Coverage Axes

| Axis | Values |
| --- | --- |
| Size | Small, Medium, Large |
| Script | Latin, Chinese, Mixed |
| Layout | Single column, Multi column, Sectioned |
| Objects | Tables, Images, Shapes, Notes, Comments |
| Edit mode | Insert, Delete, Style, Undo/Redo |

## Golden Set

| Group | Doc ID | Size | Core Coverage | Why It Exists | Expected Buckets |
| --- | --- | --- | --- | --- | --- |
| Basic text | G01 | Small | Paragraphs, line spacing, indentation, page breaks | Fast sanity check for line/page flow | `line-break-diff`, `page-break-diff` |
| Basic text | G02 | Medium | Mixed Chinese/Latin, punctuation, style changes | Exercises font metrics and width-sensitive wrap | `line-break-diff`, `geometry-diff` |
| Basic text | G03 | Large | Long continuous prose, multiple sections | Finds drift in pagination and section transitions | `page-break-diff`, `state-machine-diff` |
| Tables | G04 | Small | Simple table, fixed widths | Confirms table-aware line handling | `wrap-diff`, `page-break-diff` |
| Tables | G05 | Medium | Merged cells, cross-page table | Tests layout rollback and split behavior | `wrap-diff`, `line-break-diff` |
| Tables | G06 | Large | Dense tables, repeated rows | Stresses page reuse and stable pagination | `page-break-diff`, `geometry-diff` |
| Floating objects | G07 | Small | Inline image, anchor behavior | Checks object anchoring and local reflow | `annotation-anchor-diff`, `geometry-diff` |
| Floating objects | G08 | Medium | Wrapped image, text box, shape | Exercises wrap interaction and line breaking | `wrap-diff`, `geometry-diff` |
| Floating objects | G09 | Large | Many floats across sections | Finds anchor drift under repeated edits | `annotation-anchor-diff`, `page-break-diff` |
| Notes | G10 | Small | Footnotes | Confirms note placement and page coupling | `footnote-placement-diff`, `page-break-diff` |
| Notes | G11 | Medium | Endnotes, mixed notes | Tests note relocation after edits | `footnote-placement-diff`, `state-machine-diff` |
| Annotations | G12 | Medium | Comments, revisions | Verifies anchor stability and rendering state | `annotation-anchor-diff`, `range-diff` |
| Structure | G13 | Large | Bookmarks, TOC, fields | Exercises document fields and range updates | `range-diff`, `state-machine-diff` |
| Stress | G14 | Large | Long doc, many sections, many edits | Baseline for scheduler and incremental update behavior | `page-break-diff`, `state-machine-diff` |

## Selection Rules

- Every sample must have a stable document identity and immutable source snapshot.
- Every sample must be replayable in the same font and metric environment.
- Every group should include at least one edit that forces a rollback or a page split.
- Every large sample must be able to survive at least 20 sequential edits without manual intervention.

## Immediate Layout-First Tranche

The next promoted samples should no longer be driven by review UI breadth.
Prioritize these capture classes first:

| Order | Sample Class | Primary Target | Why It Comes First |
| --- | --- | --- | --- |
| L01 | single-paragraph-latin | width-aware line breaking | Fastest route to a real line layout baseline |
| L02 | single-paragraph-chinese | CJK break behavior | Prevents a Latin-only metric model |
| L03 | mixed-script-wrap | mixed-script wrap + punctuation carry | This is where fake width models break quickly |
| L04 | paragraph-indent-spacing | vertical paragraph layout | Introduces paragraph-level spacing rules before pagination gets complex |
| L05 | geometry-style-font-size | width and line-height drift | Bridges edit semantics to real reflow |
| L06 | multi-page-basic-flow | static pagination | First page-spill baseline not dominated by annotations |
| L07 | paragraph-split-and-merge | paragraph structure mutation | First direct bridge into incremental paragraph reflow |
| L08 | mixed-script-incremental-edit | local incremental reflow | Converts the static layout tranche into updater work |
