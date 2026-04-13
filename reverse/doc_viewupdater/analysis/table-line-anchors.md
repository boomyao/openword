# TableLine Anchors

Purpose: record where single-char `TableLine` ranges come from, and why the reverse code points to generic cell-line finalization instead of a table-only placeholder mapper.

## 1. Single-char `TableLine` Anchors

Round 40 changed the picture substantially: the `len: 1` `TableLine` entries in the WPS baseline are **not** an empty-cell-only bucket.

I enumerated every `TableLine` with `range.len === 1` in `corpus-edu-005`, then used a one-off Bun probe at `/tmp/edu005_tableline_probe.ts` to project those positions onto the current OpenWord-imported text stream and dump:

- `doc.text[pos - 5 .. pos + 5]`
- `doc.getPapxAt(pos)`
- `doc.getChpxAt(pos)`
- containing `scanTable()` cell start/end markers

### 1.1 Anchor inventory

All single-char anchors in the checked-in WPS baseline:

- page 0: `22, 26, 31, 35, 42, 54, 93, 99, 106, 108, 109, 110, 111, 112, 124, 125, 126, 127, 128, 129, 130, 131, 132, 364, 418, 425, 426, 464, 465`
- page 1: `494, 495, 520, 545, 564, 589, 590, 622, 627`

That is `38` single-char `TableLine` entries total.

### 1.2 What those anchors hit in the OpenWord text stream

Projected onto the current OpenWord-imported text stream, the characters at those numeric positions are:

- `\x07`: `2`
- `\r`: `8`
- printable or spacing characters: `27`
- EOF: `1`

Representative printable/spacing anchors from the probe:

- `31` -> `"班"`
- `35` -> `"联"`
- `42` -> `"急"`
- `425` -> `" "` (space)
- `426` -> `" "` (space)
- `589` -> `"（"`
- `590` -> `"盖"`

So a `len: 1` `TableLine` cannot be modeled as "the empty-cell control mark" in general.

### 1.3 The only cases that actually look like empty-cell placeholders

The clean empty-cell cases are still real:

Example A: first-row interior empty cell

```json
{
  "lineId": "line:0:main:22:1:TableLine:root",
  "range": { "pos": 22, "len": 1 },
  "left": 184.67,
  "top": 159.07
}
```

OpenWord text-stream probe at `22`:

- raw char: `\x07`
- containing cell: `startPos = 22`, `endPos = 23`
- `pos === cell.startPos === cell.endPos - 1`

Example B: first-row trailing empty cell

```json
{
  "lineId": "line:0:main:26:1:TableLine:root",
  "range": { "pos": 26, "len": 1 },
  "left": 487.07,
  "top": 159.07
}
```

OpenWord text-stream probe at `26`:

- raw char: `\r`
- containing cell: `startPos = 26`, `endPos = 27`
- `pos === cell.startPos === cell.endPos - 1`

Those are the only examples in this sample where the baseline anchor cleanly matches the empty cell's own terminator.

### 1.4 The cases that break `cell.endPos - 1`

The reverted Round 39 trial used `cell.endPos - 1` as the placeholder anchor. The probe shows why that overfits.

In the current OpenWord text stream:

- the row-2 second cell's empty marker is at `30` (`\x07`)
- the row-2 fourth cell's row-end marker is at `34` (`\r`)

But the WPS baseline anchors for that same row are:

- `31:1`
- `35:1`

So even in the simplest "looks empty" row, WPS is already not using the OpenWord cell terminator position directly.

The same problem shows up in the user's Round 39 note:

- OpenWord trial: `30:1`, WPS: `31:1`
- OpenWord trial: `40:1`, WPS: `42:1`

That is enough to rule out any constant `cell.endPos - 1 + k` formula.

More importantly, many `len: 1` anchors in this sample land inside populated cells:

- `418:1` hits a leading in-cell paragraph mark `\r` in a large `gridSpan: 3` cell
- `425:1` and `426:1` hit literal spaces inside `"我是        学生家长..."`
- `589:1` and `590:1` hit printable punctuation/content inside `"学院负责人签名（盖章）： ..."`

So a one-char `TableLine` is not a distinct "empty placeholder object"; it is a generic cell child line whose final exported range happens to have length one.

### 1.5 Reverse-code result: no table-only placeholder mapper found

I did not find literal `_textbufend` / `trimRange` / `placeholder` identifiers in the minified chunk. The normalized reverse file does expose the relevant control flow.

What the reverse code actually does:

1. `Co.makeTableLine()` creates the row host and each cell's `cell_page`, but it does **not** calculate a special placeholder range. See [`doc_viewupdater.pretty.js`](../normalized/doc_viewupdater.pretty.js) lines 13146-13251.
2. The cell pack body range comes from `calcBodyRange()`, which reads `outerRowData.cellDatas[t.updatingCellIndex]` and hands `begin/end` to the inner updater. See [`doc_viewupdater.pretty.js`](../normalized/doc_viewupdater.pretty.js) lines 12756-12765.
3. The inner cell line starts at the current `dataStatus.pos` via `createInnerLine()`. See [`doc_viewupdater.pretty.js`](../normalized/doc_viewupdater.pretty.js) lines 4744-4756 and 5074-5086.
4. Final line range is assigned by the generic line engine in `Ye.endLine()`:
   - it starts from `t.update_begin`
   - it runs `dealLineRule(...)`
   - it runs `_lineEndHideCharFallBack(...)`
   - then it does `e.range.reset(t.update_begin, o)`

See [`doc_viewupdater.pretty.js`](../normalized/doc_viewupdater.pretty.js) lines 2842-2847 and 2981-2989.

The important limitation is that `_lineEndHideCharFallBack(...)` only rolls back **trailing** hidden/spec glyphs before `e.range.reset(...)`. It does not say "use `cell.end - 1`" or any other table-only placeholder anchor.

### 1.6 What this means for OpenWord

The reverted `cell.endPos - 1` experiment failed because it assumed all `len: 1` WPS `TableLine`s were empty-cell terminators. The baseline and reverse code say otherwise:

- some are true empty-cell terminators
- some are blank paragraph lines inside non-empty cells
- some are actual content/space/punctuation starts inside populated cells
- their final range comes from generic cell-line layout, not a dedicated empty-cell placeholder formula in the row builder

So there is no safe small patch yet. Any future synthesis rule has to start from a more faithful per-cell line model, not from the cell terminator alone.
