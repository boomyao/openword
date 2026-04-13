# gov-005 textbox-table gap

Scope: `corpus-gov-005-mortgage-registration-form`, textbox host `obj:0:textbox-shape:range:936:290`.

## Current mismatch

- WPS baseline emits a textbox host `obj:0:textbox-shape:range:936:290` with many `TableLine`s under page 0.
- Current OpenWord baseline emits `obj:0:textbox-shape:range:918:271` and flattens the body into `TextLine`s.
- The small sibling textbox also shows a range shift: WPS `924:12`, OpenWord `906:12`.

## Reverse grounding

- `Fa.calcTextboxRange()` — `pretty.js:10450-10466`
  Resolves textbox body text from `anchor.body` first, otherwise from `shape.private.textRange.refId`.
- `Ha.updateTextBox()` — `pretty.js:10596-10602`
  Reflows textbox hosts with `startFromScratch:!0`, then restores the caller position.
- `Un.updateHost()` — `pretty.js:6722-6733`
  Generic host updater; textbox scenes still drain `hostPendings` through the normal `packUpdater.updatePack(...)` loop.
- `Sn` textbox host status ctor — `pretty.js:6466-6471`
  Marks nested textbox updates as `hostSubdocType=c.Textbox`, `tableLevel=0`, `isInTextbox=!0`.

Inference:
- WPS does not use a textbox-specific text-only breaker.
- Textbox bodies still go through the generic host/pack pipeline, so tables inside textbox subdocs are expected to survive as `TableLine`s.

## OpenWord counterpart

- `src/viewer/layout/document-layouter.ts`
  `layoutDecorativeTextboxLines()` and `resolveFloatingImages()` both send textbox bodies into `layoutSubdocLines(...)`.
- `src/viewer/layout/document-layouter.ts`
  `layoutSubdocFlow()` is a plain `lineBreaker.breakLine(...)` loop with no table detection.
- `src/ooxml/wps/text-stream-assembler.ts:2005-2026`
  Textbox import stores only `shapeData.textRange = { pos, len, refId }`; there is no OpenWord equivalent for the WPS `anchor.body` branch.

## Experiment run this round

- Added table detection inside `layoutSubdocFlow()` and tagged those subdoc table lines as `TableLine`.
- Result:
  `gov-005` structural mismatches dropped from `327` to `247`.
- But geometry regressed from `14` to `107`, and the global guard regressed from `2980` geometry mismatches to `3073`.
- That patch was reverted.

## Why the experiment regressed

- The structural gap is real: textbox subdocs currently bypass table layout.
- But the larger textbox host still has the wrong source range and top offset even after table layout is enabled:
  WPS object: `obj:0:textbox-shape:range:936:290`, rect top `269.09`
  OpenWord object: `obj:0:textbox-shape:range:918:271`, rect top `14.20`
- Once `TableLine`s were emitted, the diff started weak-matching them by text digest, which surfaced the pre-existing geometry error instead of hiding it as structural absence.

## Most likely remaining gaps

1. Textbox body range selection
   WPS prefers `anchor.body` when present. OpenWord only carries `shapeData.textRange`.
2. Textbox host placement
   The large gov-005 textbox is vertically misplaced before any line export logic runs.
3. Pack-rect/host bootstrap
   `Ha.updateTextBox()` uses the generic host updater, so the eventual fix likely needs the textbox host bootstrap to match WPS before line emission.

## Next round

1. Inspect the imported gov-005 anchor/shape data and determine whether the missing WPS `anchor.body` branch is recoverable from DOCX import.
2. Compare the large textbox anchor's resolved `x/y` path against WPS placement before revisiting line emission.
3. Only after range and host top are grounded should `layoutSubdocFlow()` gain textbox-table handling.
