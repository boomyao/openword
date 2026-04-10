# Phase 21 Corpus

Phase 21 expands the local LibreOffice-backed corpus with 18 previously untapped Writer QA fixtures from:

- `sw/qa/extras/ooxmlimport/data` for OOXML import edge cases
- `sw/qa/extras/ooxmlexport/data` for round-trip export/import coverage
- `sw/qa/core/text/data` for text layout and tracked-change behavior
- `sw/qa/core/draw/data` for drawing/textbox behavior
- `sw/qa/core/attr/data` for attribute handling
- `sw/qa/core/frmedt/data` for frame-editing and floating-table behavior

The batch focuses on WordArt and grouped drawings, image hyperlinks and ink content, TOC and numbering edge cases, line numbering, tracked changes with anchored artwork, floating tables with captions, linked textboxes, inside/outside margins, and wrap-through text interactions.

## Samples

| File | Source | Focus | Validation |
| --- | --- | --- | --- |
| `corpus-libreoffice-176-wordart.docx` | `sw/qa/extras/ooxmlimport/data/WordArt.docx` | WordArt import through DrawingML text effects instead of plain body text | `audit-corpus-pages`: 1 page |
| `corpus-libreoffice-177-groupshape-child-rotation.docx` | `sw/qa/extras/ooxmlimport/data/groupshape-child-rotation.docx` | Group-shape child rotation with nested DrawingML transforms | `audit-corpus-pages`: 1 page |
| `corpus-libreoffice-178-image-hyperlink.docx` | `sw/qa/extras/ooxmlimport/data/image-hyperlink.docx` | Image hyperlink relationships attached to drawing content | `audit-corpus-pages`: 1 page |
| `corpus-libreoffice-179-ink-drawing.docx` | `sw/qa/extras/ooxmlimport/data/ink.docx` | Ink drawing import without falling back to plain text-only layout | `audit-corpus-pages`: 1 page |
| `corpus-libreoffice-180-circle-numbering.docx` | `sw/qa/extras/ooxmlimport/data/numbering-circle.docx` | Circled numbering glyphs from OOXML list markup | `audit-corpus-pages`: 1 page |
| `corpus-libreoffice-181-drop-caps.docx` | `sw/qa/extras/ooxmlimport/data/tdf109316_dropCaps.docx` | Drop-cap import with mixed exact line spacing values in one paragraph stack | `audit-corpus-pages`: 1 page |
| `corpus-libreoffice-182-contour-wrap-rotate.docx` | `sw/qa/extras/ooxmlimport/data/tdf143219_ContourWrap_rotate.docx` | Contour-wrap shape geometry combined with rotation metadata | `audit-corpus-pages`: 1 page |
| `corpus-libreoffice-183-toc-switches-sd.docx` | `sw/qa/extras/ooxmlimport/data/tdf154319-ToC_with_s_and_d.docx` | TOC field switches `\\s` and `\\d` in imported field results | `audit-corpus-pages`: 1 page |
| `corpus-libreoffice-184-toc-no-numbers.docx` | `sw/qa/extras/ooxmlimport/data/tdf154695-ToC_no_numbers.docx` | Table of contents entries rendered without page numbers | `audit-corpus-pages`: 1 page |
| `corpus-libreoffice-185-floating-table-caption.docx` | `sw/qa/core/frmedt/data/floating-table-caption.docx` | Multi-page floating table with caption content and sustained frame pressure | `audit-corpus-pages`: 3 pages |
| `corpus-libreoffice-186-redline-image-anchored.docx` | `sw/qa/core/text/data/redline-image-anchored.docx` | Tracked-change content mixed with anchored image positioning | `audit-corpus-pages`: 1 page |
| `corpus-libreoffice-187-attr-set.docx` | `sw/qa/core/attr/data/attr-set.docx` | Attribute-set propagation across a compact formatting-heavy sample | `audit-corpus-pages`: 1 page |
| `corpus-libreoffice-188-line-numbering.docx` | `sw/qa/extras/ooxmlexport/data/tools-line-numbering.docx` | Export-roundtrip line numbering to keep line-number bands in corpus coverage | `audit-corpus-pages`: 1 page |
| `corpus-libreoffice-189-linked-textboxes.docx` | `sw/qa/extras/ooxmlexport/data/LinkedTextBoxes.docx` | Linked textbox chain traversal inside round-tripped drawing markup | `audit-corpus-pages`: 1 page |
| `corpus-libreoffice-190-anchor-in-shape.docx` | `sw/qa/extras/ooxmlexport/data/tdf146984_anchorInShape.docx` | Anchored object content hosted inside a shape across multiple pages | `audit-corpus-pages`: 2 pages |
| `corpus-libreoffice-191-margin-inside-outside.docx` | `sw/qa/extras/ooxmlexport/data/tdf167770_marginInsideOutside.docx` | Inside/outside page margins across a two-page roundtrip sample | `audit-corpus-pages`: 2 pages |
| `corpus-libreoffice-192-textbox-undo-ordnum.docx` | `sw/qa/core/draw/data/textbox-undo-ordnum.docx` | Textbox ordering and numbering stability after draw-layer edit operations | `audit-corpus-pages`: 2 pages |
| `corpus-libreoffice-193-clearing-break-wrap-through.docx` | `sw/qa/core/text/data/clearing-break-wrap-through.docx` | Line-break handling near wrap-through content that clears surrounding flow | `audit-corpus-pages`: 1 page |

## Notes

1. `corpus-libreoffice-185`, `corpus-libreoffice-190`, `corpus-libreoffice-191`, and `corpus-libreoffice-192` are the multi-page anchors in this phase, covering floating tables, shapes with nested anchors, mirrored margins, and textbox ordering.
2. `corpus-libreoffice-176` through `corpus-libreoffice-184` emphasize importer breadth across WordArt, grouped drawings, image hyperlinks, ink, circled numbering, drop caps, contour wrap, and TOC field variants.
3. `corpus-libreoffice-186` through `corpus-libreoffice-193` extend core Writer coverage across tracked changes, attribute propagation, line numbering, linked textboxes, and wrap-through text interactions without touching font-metrics code.
