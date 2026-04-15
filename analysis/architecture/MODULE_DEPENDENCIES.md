# WPS Word Web SDK Module Dependency Graph

## Chunk Inventory (Rendering-Related)

| Chunk | Lines | Modules | Ext. Deps | Role |
|---|---|---|---|---|
| `doc_viewupdater` | 19K | 1 | 124 | Layout engine |
| `doc_canvas_manager` | 15K | 5 | 145 | SVG renderer |
| `app-ready-common` | 98K | 309 | 643 | Core: glyph system, properties, styles |
| `doc_application_pc` | 39K | 16 | 265 | Document model, operations |
| `doc_application_base` | 5K | 5 | 59 | Base application framework |
| `preload-w` | 27K | — | — | Webpack runtime, preload infrastructure |

## Key Finding: Zero Direct Cross-Chunk Dependencies

The 6 rendering chunks maintain **complete module isolation** — none directly import modules from each other. All dependencies flow through shared core chunks:

- `index-pc` (274 modules) — Main module registry
- `common` (62 modules) — Shared utilities
- `pc` (114 modules) — PC platform layer

## Dependency Flow

```
preload-w (webpack runtime)
    ↓
shared chunks (index-pc, common, pc)
    ↓
doc_application_base
    ↓
doc_application_pc
    ↓
┌─────────────────────────────────┐
│  doc_viewupdater (layout)       │  ← parallel
│  doc_canvas_manager (render)    │  ← parallel
└─────────────────────────────────┘
```

## Universal Shared Modules

18 modules imported by ALL 4 rendering chunks — these form the core rendering API surface:

| Module ID | Category |
|-----------|----------|
| `10b1`, `6b8d`, `6633` | Core infrastructure |
| `0491` | Text/glyph handling |
| `559a`, `7eda`, `4a1f` | Rendering utilities |
| `5689` | Measurement |
| + 10 more | Various utilities |

## Minimum Module Set for Rendering

To run the rendering pipeline standalone, you need:
1. Core 18 universal shared modules (from index-pc/common/pc chunks)
2. `app-ready-common` module `d09f` — Property dispatch tables
3. GlyphPool system modules (from app-ready-common)
4. `doc_viewupdater` chunk (1 module) — Layout engine
5. `doc_canvas_manager` chunk (5 modules) — SVG renderer

## Architecture Implication for Standalone Viewer

Since the chunks are fully isolated via shared modules, a standalone reimplementation can:
1. Reimplement the 18 core shared modules as a clean API layer
2. Port the layout engine logic directly (single module)
3. Port the SVG renderer logic directly (5 modules)
4. Replace the GlyphPool with browser-native font measurement
5. Replace property dispatch with direct DOCX→internal mapping
