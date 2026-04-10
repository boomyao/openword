# Phase 17 Corpus

Phase 17 adds public fixtures that stress the rendering areas audited in this round:

- run-level text effects and highlight rendering
- run-level caps and character spacing
- VML textboxes and legacy form controls
- DrawingML group shapes, textboxes, and connector lines
- kerning-bearing ruby text

## Samples

| File | Source | Focus | Validation |
| --- | --- | --- | --- |
| `corpus-public-119-format-font1-highlight.docx` | Public Word sample `format-font1.docx` | Highlight, direct font color, and run shading in a compact single-page fixture | `audit-corpus-pages`: 1 page |
| `corpus-public-120-format-font2-effects.docx` | Public Word sample `format-font2.docx` | Run-level `w:outline`, `w:imprint`, `w:caps`, `w:spacing`, and highlight coverage | `audit-corpus-pages`: 1 page |
| `corpus-public-121-textbox-vml.docx` | Public Word sample `textbox.docx` | VML textbox fallback with `w:txbxContent` and positioned text-box geometry | `audit-corpus-pages`: 1 page |
| `corpus-public-122-legacy-forms.docx` | Public Word sample `LegacyForms.docx` | Legacy form fields plus VML/ActiveX-backed object shapes | `audit-corpus-pages`: 1 page |
| `corpus-poi-123-group-shapes-60316.docx` | Apache POI fixture `60316.docx` | DrawingML group shapes with nested textboxes, connector lines, and VML fallbacks in headers/footers | `audit-corpus-pages`: 1 page |
| `corpus-poi-124-ruby-kern-61470.docx` | Apache POI fixture `61470.docx` | Run-level `w:kern` combined with ruby layout | `audit-corpus-pages`: 1 page |

## Notes

1. `corpus-public-120` is the strongest single regression anchor for the reverse-audited text-effect path because it combines outline, imprint, caps, spacing, and highlight in one file.
2. `corpus-poi-123` is the most valuable shape fixture in this phase: it contains modern `wpg:wgp` / `wps:wsp` markup as well as VML fallbacks, so it checks both the primary and fallback shape/textbox paths.
3. A public small-caps, explicit `fitText`, or gradient-filled-shape fixture was not identified in this phase’s download pass, so those areas remain audited but still need stronger corpus coverage in a later batch.
