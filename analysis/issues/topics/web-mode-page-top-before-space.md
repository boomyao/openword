---
name: R145 web-mode page-top before_space preserved
description: WPS Web applies paragraph before_space even at top-of-page; OW was unconditionally zeroing it
type: project
---

# R145 — WPS Web mode keeps `before_space` at page top

## The bug

OW `calcSpaceBefore` at `src/viewer/layout/document-layouter.ts:3331` had:

```ts
if (isPageTop) return 0;
```

This unconditionally suppressed paragraph space-before whenever a paragraph
started at the top of a page. That's the classic Word/WPS desktop behavior
("Don't add space before paragraph at top of page"), but **WPS Web explicitly
overrides this**.

## Chunk evidence — `doc_viewupdater.3441a37e.chunk` byte ~**92400**

`onLineBegin` contains:

```js
if (o.isWebMode || 0 !== n.updatingLineTop ||
    !l || z.p === l || z.n === l || z.l === l)
  if (u) {
    // ... merge against lastLine.after_space via getAfterSpace logic ...
    if (o.paraSpace.beforeSpace > x) a.before_space = o.paraSpace.beforeSpace - x;
  } else {
    a.before_space = o.paraSpace.beforeSpace;
  }
else
  o.paraSpace.isAutoBeforeSpace && n.isMergeParaSpacing ||
    (a.before_space = o.paraSpace.beforeSpace);
```

`z.p/z.n/z.l` are the break-char constants (page-break / section-break /
line-break respectively) from the `z` enum. `u` is `n.lastLine` (last line of
prior paragraph, possibly on previous page). `o.isWebMode` is truthy for
the WPS Web renderer.

**Web mode takes the first branch unconditionally**, regardless of
`updatingLineTop === 0`. Only desktop mode uses the `updatingLineTop !== 0`
gate, and even then only suppresses when BOTH `isAutoBeforeSpace` and
`isMergeParaSpacing` are true.

Since the alignment target is WPS Web, OW should match web-mode behavior.

## Fix

Delete the `if (isPageTop) return 0;` early-return. The existing merge logic
(`beforeSpace > prevAfterSpace ? beforeSpace - prevAfterSpace : 0`) already
matches WPS's `if (u) { ... }` branch for the "previous line exists" case,
and the `prevPapx == null` fallback returns `beforeSpace` raw — matching
WPS's `else { a.before_space = o.paraSpace.beforeSpace; }`.

`isPageTop` parameter is now dead but left in the signature to minimize diff
scope (3 callers would otherwise need updating).

## Batch result

Baseline **3169 / 7826 / 6167** → post-R145 **3169 / 7812 / 6167**
(**geometry −14**, zero regression).

Per-sample movers:
- `bid-002`: geometry 6245 → 6239 (−6)
- `gov-005`: geometry 198 → 190 (−8)

Other 14 samples unchanged. Matches the earlier diff observation that only
bid-002 pages 0/2 and gov-005 had non-zero first-line `rect.top` drift (WPS
100/108 px vs OW 96 px on bid-002 page 0/2).

## Verified sample — bid-002 page 0

- OOXML: `<w:sectPr>` `w:top="1440"` (96 px), no header reference.
- First paragraph has non-auto `<w:spacing w:before="60"/>` = 4 px.
- Pre-R145: OW line 0 top = 96; WPS line 0 top = 100. Δ = +4.
- Post-R145: OW line 0 top = 100 ✓.
- Page 2 pattern matches with 12 px before-space.

## Ripple notes

- Samples where every paragraph's `before_space` is 0 are untouched
  (most table-heavy samples like gov-004).
- Samples where `before_space > 0` and the previous-page-last-line's
  `after_space` ≥ `before_space` also zero out via the merge branch —
  unchanged.
- Only paragraphs at genuine page top with `before_space > prevAfterSpace`
  shift down — that's the +4/+8 wins above.

## Next round candidates (R146)

Remaining bid-002 geometry is 6239 — still dominates. The first-line top
was only 4 px, but the `rect.top` delta histogram showed many lines with
large cumulative drifts (−109, −441, etc.) that must come from somewhere
else. Candidates:

1. Paragraph `after_space` merge logic — symmetric issue; WPS web mode
   may also always apply `after_space` at page-bottom.
2. Table row height — known gov-004 blocker C, also applies to bid-002.
3. `pageAnchor` drift — 484 pageIndex mismatches, all lines on wrong page
   downstream from early drift.

Attack order: (3) depends on (1)+(2) being fixed. Start with symmetric
`after_space` page-bottom check next round.
