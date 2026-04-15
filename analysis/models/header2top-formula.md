# `header2Top` formula check

- Guard at start of round: `7057` structural / `2846` geometry.
- Result: no `src/` patch landed. WPS does not expose a transformed `header2Top` formula in `doc_viewupdater`; the section model passes the server value through unchanged.

## Reverse anchors

- `doc_application_pc.dc05fd15.chunk.en-US.js:2923-2929`
  - `SectionSepx.initFromServer()` copies `t.page.header2Top` directly: `this.header2Top = t.page.header2Top`.
- `doc_application_pc.dc05fd15.chunk.en-US.js:3032-3039`
  - `getPageHeader2Top()` / `getPageFooter2Bottom()` return `this.sepx.getPropVal(...)` with no adjustment.
- `doc_application_pc.dc05fd15.chunk.en-US.js:2708-2713`
  - default only: `header2Top: 720`, `footer2Bottom: 720`.
- `pretty.js:12388-12396`
  - `co.calcPackRect()` converts `section.getPageHeader2Top()` through `Object(B.j)` and pins the header pack to that value.
- `pretty.js:12473-12479`
  - `go.pushDecorativePage()` seeds the decorative header page at `Object(B.j)(a.getPageHeader2Top())`.

## Sample cross-check

- `corpus-edu-004-safety-board-template`
  - OOXML `w:header=851tw` -> OW section `headerDistance=56.73px`.
  - WPS header line top: `58.06`; OW header line top: `58.40`; OW header rect top: `56.73`.
  - Current diff file is only `5` geometry mismatches; header line bottom is `-0.90px`.
- `corpus-consulate-002-power-of-attorney-single`
  - OOXML `w:header=851tw` -> OW section `headerDistance=56.73px`.
  - WPS first header line top: `56.73`; OW first header line top: `56.73`.
- `corpus-gov-002-apostille-application-form`
  - OOXML `w:header=851tw` -> OW section `headerDistance=56.73px`.
  - WPS empty header line top: `56.73`; OW empty header line top: `56.73`.

## Conclusion

- The general formula is the identity path:
  - server `page.header2Top`
  - `SectionSepx.initFromServer()`
  - `getPageHeader2Top()`
  - `Object(B.j)(...)` in `co.calcPackRect()`
- No evidence of a `-100tw`, `marginTop + gap`, or grid-derived transform in the section getter/setter path.
- `edu-004` is now an empty-header line-geometry outlier, not a section `header2Top` import bug.
- Next fix should stay focused on decorative empty-line metrics / textbox interaction, not `getPageDecorativeBands()`.
