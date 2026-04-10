# Phase 20 Corpus

Phase 20 continues the LibreOffice-backed corpus expansion with OOXML import fixtures selected from the local Writer QA mirror under `vendor/libreoffice-lite/sw/qa/`.

The batch focuses on:

- bidi and RTL-sensitive paragraph import
- embedded OLE / embedded-doc icon relationships
- floating tables across nested layouts, overlaps, section columns, and section breaks
- locked-canvas, VML, and textbox import
- header/content-control and object-positioning edge cases
- malformed OOXML math recovery that previously aborted import

## Samples

| File | Source | Focus | Validation |
| --- | --- | --- | --- |
| `corpus-libreoffice-161-bidi-paragraphs.docx` | `sw/qa/extras/ooxmlimport/data/tdf87533_bidi.docx` | Bidi paragraph import with right-to-left text ordering pressure | `audit-corpus-pages`: 1 page |
| `corpus-libreoffice-162-embedded-docx-icon.docx` | `sw/qa/extras/ooxmlimport/data/tdf108545_embeddedDocxIcon.docx` | Embedded DOCX icon relationship handling without crashing the importer | `audit-corpus-pages`: 1 page |
| `corpus-libreoffice-163-ole-anchor.docx` | `sw/qa/extras/ooxmlimport/data/ole-anchor.docx` | OLE object anchoring inside the main document flow | `audit-corpus-pages`: 1 page |
| `corpus-libreoffice-164-floating-table-section-columns.docx` | `sw/qa/extras/ooxmlimport/data/floating-table-section-columns.docx` | Floating table placement across section transitions and column settings | `audit-corpus-pages`: 1 page |
| `corpus-libreoffice-165-strict-locked-canvas.docx` | `sw/qa/extras/ooxmlimport/data/strict-lockedcanvas.docx` | Strict OOXML locked-canvas import path | `audit-corpus-pages`: 1 page |
| `corpus-libreoffice-166-wps-textbox.docx` | `sw/qa/extras/ooxmlimport/data/textbox-wps-only.docx` | WPS-specific textbox markup import | `audit-corpus-pages`: 1 page |
| `corpus-libreoffice-167-vml-adjustments.docx` | `sw/qa/extras/ooxmlimport/data/vml-adjustments.docx` | VML adjustment values in drawing import | `audit-corpus-pages`: 1 page |
| `corpus-libreoffice-168-floating-table-section-break.docx` | `sw/qa/writerfilter/dmapper/data/floating-table-section-break.docx` | Floating table behavior across section breaks | `audit-corpus-pages`: 1 page |
| `corpus-libreoffice-169-float-table-nested-three.docx` | `sw/qa/writerfilter/dmapper/data/floattable-nested-3tables.docx` | Three-level nested floating tables | `audit-corpus-pages`: 1 page |
| `corpus-libreoffice-170-float-table-nested-layout.docx` | `sw/qa/writerfilter/dmapper/data/floattable-nested-layout.docx` | Nested floating-table layout interactions | `audit-corpus-pages`: 1 page |
| `corpus-libreoffice-171-page-break-footer-table.docx` | `sw/qa/writerfilter/dmapper/data/page-break-footer-table.docx` | Page break with footer table content spanning two pages | `audit-corpus-pages`: 2 pages |
| `corpus-libreoffice-172-content-control-header.docx` | `sw/qa/core/text/data/content-control-header.docx` | Header content controls in the core text layout path | `audit-corpus-pages`: 1 page |
| `corpus-libreoffice-173-inside-outside-vert-align.docx` | `sw/qa/core/objectpositioning/data/inside-outside-vert-align.docx` | Inside/outside vertical alignment for positioned objects | `audit-corpus-pages`: 1 page |
| `corpus-libreoffice-174-float-table-nested-overlap.docx` | `sw/qa/core/objectpositioning/data/floattable-nested-overlap.docx` | Nested floating-table overlap handling with heavy line layout pressure | `audit-corpus-pages`: 1 page |
| `corpus-libreoffice-175-malformed-math-recovery.docx` | `sw/qa/extras/ooxmlimport/data/math-malformed_xml.docx` | Malformed OOXML math fragment that now imports by stripping the broken math block instead of aborting | `audit-corpus-pages`: 1 page |

## Notes

1. `corpus-libreoffice-171` is the only multi-page fixture in this batch and anchors the section-break / footer-table coverage.
2. `corpus-libreoffice-162`, `corpus-libreoffice-163`, and `corpus-libreoffice-175` materially extend importer robustness across embedded-package and malformed-markup scenarios.
3. `corpus-libreoffice-164`, `corpus-libreoffice-168`, `corpus-libreoffice-169`, `corpus-libreoffice-170`, and `corpus-libreoffice-174` deepen float-table coverage from sectioned, nested, and overlap-heavy inputs.
