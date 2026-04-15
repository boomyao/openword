# WPS Web SDK Reverse Engineering Index

## Architecture docs

| Document | Description |
|----------|-------------|
| [architecture/RENDER_ARCHITECTURE.md](architecture/RENDER_ARCHITECTURE.md) | High-level 3-layer rendering pipeline overview |
| [architecture/RENDERING_PIPELINE_REVERSE.md](architecture/RENDERING_PIPELINE_REVERSE.md) | Full rendering pipeline reverse notes |
| [architecture/LAYOUT_ENGINE_REVERSE.md](architecture/LAYOUT_ENGINE_REVERSE.md) | Complete layout engine reverse engineering (22 classes, algorithms, data structures) |
| [architecture/SVG_RENDERER_REVERSE.md](architecture/SVG_RENDERER_REVERSE.md) | Complete SVG renderer reverse engineering (Canvas2D-over-SVG, text pipeline, caching) |
| [architecture/GLYPH_SYSTEM_REVERSE.md](architecture/GLYPH_SYSTEM_REVERSE.md) | Glyph/measurement system, property dispatch tables, style system |
| [architecture/MODULE_DEPENDENCIES.md](architecture/MODULE_DEPENDENCIES.md) | Cross-chunk module dependency graph |
| [architecture/DOCUMENT_MODEL_REVERSE.md](architecture/DOCUMENT_MODEL_REVERSE.md) | Document model layer (text stream, property tables, sections, fields, events) |
| [architecture/SHARED_MODULES_REVERSE.md](architecture/SHARED_MODULES_REVERSE.md) | 18 universal shared modules forming the rendering API surface |
| [architecture/STANDALONE_VIEWER_ARCHITECTURE.md](architecture/STANDALONE_VIEWER_ARCHITECTURE.md) | Architecture plan for standalone DOCX→SVG viewer |

## Model-level docs

- [models/pagination-model.md](models/pagination-model.md)
- [models/table-line-model.md](models/table-line-model.md) / [models/table-line-runtime-model.md](models/table-line-runtime-model.md) / [models/table-line-anchors.md](models/table-line-anchors.md) / [models/table-line-openword-gap.md](models/table-line-openword-gap.md)
- [models/header2top-formula.md](models/header2top-formula.md)
- [models/wps-row-end-paragraph-model.md](models/wps-row-end-paragraph-model.md)
- [models/wps-table-rgdxa-minus108.md](models/wps-table-rgdxa-minus108.md)
- [models/font-metrics-reverse.md](models/font-metrics-reverse.md) — font metrics pipeline
- [models/geometry-baseline-mvp.md](models/geometry-baseline-mvp.md) — **geometry diff workflow (primary regression gate)**

## Per-issue analyses

See [issues/](issues/) for per-sample bug studies (`edu/`, `gov/`, `bid/`, `court/`, `consulate/`) and cross-sample [topic studies](issues/topics/) (space width, tail punctuation compression, float table slots, etc.).

## Chunk Files

Raw: `raw/chunks/<name>` — minified as served by WPS Web.
Beautified (preferred for reading): `decompiled/beautified/<name>`.

| File | Lines | Key Contents |
|------|-------|-------------|
| `preload-w.5693e374.en-US.js` | 27K | WebSocket client, transport layer, session base |
| `app-ready-common.5fec8cd2.chunk.en-US.js` | 98K | Session class, `_onDocumentOpen`, event wiring |
| `doc_application_base.93c64489.chunk.en-US.js` | 4.8K | **Core**: `g_rpt` (transaction manager), `applyServerInitData`, `assembleNewObjects`, `playDocumentInit`, object factories |
| `doc_application_pc.dc05fd15.chunk.en-US.js` | 39K | PC app class, `initData`, `initView`, data model (`k = n("9606")`), typo/layout |
| `index-pc.811ec955.chunk.en-US.js` | 38K | Entry point, module registry |
| `doc_viewupdater.3441a37e.chunk.en-US.js` | 19K | Rendering pipeline, view updates |

## Init Data Flow

```
Server WebSocket response (t)
  │
  ├─ client.on("document.open", t => session._onDocumentOpen(t))
  │     [app-ready-common:33502-33510]
  │
  ├─ _onDocumentOpen(t):
  │   │  reads t.concernRanges [app-ready-common:33632]
  │   ���  calls cb_funcs.onOpen(t) [app-ready-common:33632]
  │   │  sets _documentOpened = true
  │   │  calls afterFirstPaint(t) → cb_funcs.afterOpen(t)
  │   │
  │   └─ cb_funcs.onOpen(t):  [doc_application_base:4094-4107]
  │       │  g_rpt.applyServerInitData(t) → returns naked_doc
  │       │  updateDocInfo(t)
  │       │  this.init({ naked_doc, typoInfo, textStream, concernRanges, wordStat, docInfo })
  │       │
  │       └─ applyServerInitData(t):  [doc_application_base:396-400]
  │           │  resetRepertory()
  │           │  U(t, this)  → sets changeLogVersion [doc_application_base:784-790]
  │           │  assembleNewObjects(t, this) [doc_application_base:846-879]
  │           │  playDocumentInit(t, this) [doc_application_base:880-888]
  │           │  returns ops[0].data (= naked_doc, with resolved server objects)
  │           │
  │           ├─ assembleNewObjects(e, t):
  │           │   1. Builds __svrObjMap from all newObjs
  │           │   2. For each __objRefers: s = o.parent (OBJECT REF, not ID!)
  │           │      - if isArr: s[o.index] = L(o.oid, ...)
  │           │      - else:    s[o.field] = L(o.oid, ...)
  │           │   3. Processes __namedObjRefers via customFactory
  │           │   4. Processes delayNewObjs
  │           │   5. Cleans up: deletes __objRefers, __svrObjMap, __newObjsTmp
  │           │
  │           ├─ L(oid, serverData, flag, rpt):  [doc_application_base:732-742]
  │           │   Looks up __svrObjMap[oid], creates server object via factory
  │           │   - top objects: rpt.createTopObjectForSvr(type, clsname, objDef)
  │           │   - normal:     rpt.createObjectForSvr(type, clsname, objDef)
  │           │   Registers in rpt.newObjMap and __newObjsTmp
  │           │
  │           └─ playDocumentInit(e, t):
  │               Validates: 1 version, 1 op, op.id === 1
  │               Gets workspace: t.getServerObjectByID(1)
  │               Sets version numbers
  │               workspace.forward(op)
  │               workspace.documents.push(op.data)  ← THIS is naked_doc
  │               Returns op.data
  │
  └─ this.init(naked_data):  [doc_application_base:3212-3231]
      │  rebuild()
      │  initData(naked_data, api)  → creates data model: new k(naked_data, api)
      │      [doc_application_pc:36773-36776, k = module "9606"]
      │  data.init(naked_data)  → initializes text stream, styles, fonts, etc.
      │  initView()  → initializes rendering/layout
      │  recover()
```

## Server Object Types (OType)

| Value | Name | Factory Output |
|-------|------|---------------|
| 0 | OType_Nake | `new G()`, private = data |
| 1 | OType_Data | `new m.d()`, private = data |
| 2 | OType_Vector | `new m.h()`, vector = data |
| 3 | OType_Custom | "AbsModel" → `new y()` with applySvrData(); else `new m.a()` |
| 4 | OType_Delay_Vector | `new m.c()`, vector = data.vector |

All objects get `objID = def.id`. [doc_application_base:899-940]

## Server Data Format (`t` parameter to `_onDocumentOpen`)

The single parameter `t` contains BOTH low-level and high-level fields:

### Low-level (consumed by `applyServerInitData`):
- `versions[]` — array of version entries, each with `{ type, dataVer, taskVer, ops[], newObjs[], delayNewObjs[] }`
- `newObjs[]`, `newCustomObjs[]` — additional objects
- `__objRefers[]` — `{ parent: <OBJECT REF>, field?, index?, oid, isArr? }`
- `__namedObjRefers[]`
- `changeLogVersion`, `curDataVer`

### High-level (consumed by `onOpen` / `init`):
- `concernRanges[]` — `{ type: 1, range: { pos, len } }` — per-subdocument ranges
- `docInfo` — `{ openEncoding, protectOn, protectType, limitAreaEnable, limitAreaOn, ... }`
- `textStream[]` — array of subdocument content blocks: `{ pos, len, textRange[], chpx[], papx[] }`
- `typoInfo` — typo engine info (optional)
- `wordStat` — word statistics (computed by `getWordStat`)

### Critical: `__objRefers.parent` must be OBJECT REFERENCES

`assembleNewObjects` does `s = o.parent; s[o.field] = L(o.oid, ...)` — it never resolves parent from ID.
For the init data, the injection script must resolve:
- parent === 1 → `versions[0].ops[0].data` (the ops data object, NOT the workspace newObj)
- parent === other ID → `objMap[id].data` (the newObj's data)

## Key Modules to Investigate

- `n("9606")` — Data model class `k` (used in `initData`, contains `data.init()`)
- `n("2589")` — Unknown (imported at top of doc_application_pc first module)
- Module containing class `y` — AbsModel stylesheet wrapper

## What Our Init Data Is Missing

Comparing our `buildInitData` output vs. real server data:

| Field | Our Output | Server Data |
|-------|-----------|-------------|
| `versions` | ✅ | ✅ |
| `newObjs`, `__objRefers` | ✅ | ✅ |
| `concernRanges` | ✅ `{pos, len}` | `{type:1, range:{pos,len}}` — **FORMAT MISMATCH** |
| `docInfo` | ✅ basic | ✅ many more fields |
| `textStream` | ❌ MISSING | Array of subdoc blocks with textRange/chpx/papx |
| `typoInfo` | ❌ MISSING | Optional |
| `wordStat` | ❌ computed | Computed by `getWordStat(t)` |
