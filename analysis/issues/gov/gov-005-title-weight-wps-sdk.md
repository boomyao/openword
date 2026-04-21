# gov-005 title weight: WPS SDK reverse notes

Date: 2026-04-21

## Conclusion

The WPS web app does contain font-family / font-face / weight related logic in JS.
For `方正小标宋简体`, the observed behavior is not explained by plain browser
`font-weight: 700` on a single regular webfont alone.

The current evidence points to three layers inside WPS:

1. Face selection and installation are handled by the SDK font server.
2. Family fallback / alias resolution is handled by the SDK font tables.
3. Bold visual width compensation is family-specific for some CJK families,
   including `方正小标宋简体`.

So yes: there is relevant logic in WPS SDK JS, and it is strong enough to justify
syncing OW at the family-rule level instead of treating the issue as a browser-only
quirk.

## Evidence

### 1. The SDK resolves face style keys from logical weight/style

In `decompiled/beautified/app-ready-common.5fec8cd2.chunk.en-US.js:83431`,
`getFontFaceStyle(weight, style)` builds a face-style key such as `regular`,
`700`, `italic`, or `700-italic`.

This means the SDK does not just keep a family name; it indexes concrete faces by
logical weight/style combinations.

### 2. The SDK installs `FontFace` objects from face metadata

In `decompiled/beautified/doc_application_pc.dc05fd15.chunk.en-US.js:17892`,
the SDK iterates `this._fileInfo.faces`, parses `r.sf`, and installs:

- `new FontFace(family, data, { style, weight })`

So the runtime face set is driven by per-face metadata (`sf`), not only by CSS on
the final `<text>` node.

### 3. `方正小标宋简体` is explicitly part of the downloadable font family tables

The bundle contains direct mappings for:

- `方正小标宋简体`
- `FZXiaoBiaoSong-B05S`
- `方正小标宋_GBK`

Relevant spots:

- `doc_application_pc...js:12583`
- `doc_application_pc...js:18181`
- `doc_application_pc...js:18377`

This confirms the family is treated as a named hosted/downloadable font, not as an
accidental system fallback.

### 4. WPS has family-specific bold width compensation for this family

In `decompiled/beautified/doc_application_pc.dc05fd15.chunk.en-US.js:17128`,
`getScaleWidth(...)` applies `_glyphBoldSacleWidth(...)` to a fixed set of CJK
families when bold metrics are needed.

That set explicitly includes:

- `方正小标宋简体`

This is the most important reverse signal so far. It shows WPS is not simply
trusting Chromium's default synthetic-bold rasterization. It has a family-specific
bold-width compensation path for this font family.

### 5. Text measurement goes through `window.APP.fontServer`

In `app-ready-common.5fec8cd2.chunk.en-US.js:46885` and `:50202`, height/width
measurement uses:

- `window.APP.fontServer.measureFlow(...)`
- `window.APP.fontServer.getFontHeight(...)`
- `window.APP.fontServer.getFontHoriWidth(...)`

So WPS layout and glyph advances are routed through its font server abstraction,
not directly through plain browser measurement alone.

## Practical takeaway for OW

The current OW family-level policy for `方正小标宋简体` is justified by WPS SDK
evidence:

- WPS has family-aware face and metric handling.
- WPS has explicit bold-width compensation for this family.
- Therefore, syncing WPS by family-level render policy is better than leaving the
  title on generic browser synthetic bold.

## Remaining uncertainty

What is still not fully proven:

- Whether WPS has a private bold face for this family in some environments.
- Or whether WPS always uses a regular face but applies a lighter synthetic-bold /
  advance-compensation path.

From the currently available public web bundle, the stronger evidence supports the
second interpretation: WPS has family-specific bold handling even when the public
hosted face set does not expose a distinct bold font file.
