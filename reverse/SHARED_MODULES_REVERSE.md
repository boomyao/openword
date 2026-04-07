# WPS Word Web SDK Core Shared Modules

## Overview

18 universal shared modules are imported by BOTH the layout engine (`doc_viewupdater`) and SVG renderer (`doc_canvas_manager`). These form the core rendering API surface.

---

## Internal Modules (12, from `app-ready-common`)

### Coordinate & Geometry (4 modules)

| Module | Name | Description |
|--------|------|-------------|
| `1f84` | Point/Position | 2D coordinate math with vector operations |
| `313e` | Geometry Primitives | Point and Rectangle classes with intersection tests |
| `2fb0` | Position Utilities | Coordinate transformation: document ↔ view ↔ mobile spaces |
| `221b` | Zoom Manager | Singleton for zoom factor and DPI management |

### Range & Selection (2 modules)

| Module | Name | Description |
|--------|------|-------------|
| `0491` | Range Utilities | Document selection and range operations |
| `1a5c` | Table Utilities | Table cell/row/column navigation and selection |

### Layout Structure (3 modules)

| Module | Name | Description |
|--------|------|-------------|
| `0d4b` | Base Layout Node | Foundation for layout hierarchy |
| `0274` | Text Subline Layout | Rendering primitives for text composition |
| `1a5c` | Table Utilities | (also used for layout structure) |

### Character Processing (1 module)

| Module | Name | Description |
|--------|------|-------------|
| `244b` | Character Utilities | Unicode character classification for text breaking (CJK, Latin, punctuation) |

### Metadata & State (4 modules)

| Module | Name | Description |
|--------|------|-------------|
| `223e` | Story Type Enum | Document section type constants (MainText, Footnote, etc.) |
| `24d5` | State Enumerations | Generic state constants |
| `039c` | Performance Metrics | Telemetry for edit-to-screen latency |
| `1254` | Coordinate Constants | Coordinate system constants |

---

## External Modules (6, from npm dependencies)

| Module | Description |
|--------|-------------|
| `10b1` | Babel Runtime utilities |
| `174b` | Class inheritance helper |
| `134e` | Specialized utility |
| `2879` | Specialized utility |
| `3254` | Specialized utility |
| `1254` | Coordinate constants |

---

## Most Frequently Imported

| Module | Import Count | Category |
|--------|-------------|----------|
| `1f84` (Point) | 6+ | Geometry |
| `313e` (Geometry) | 6+ | Geometry |
| `2fb0` (Position Transform) | 5+ | Coordinate |
| `0491` (Range Utils) | 4+ | Selection |

---

## Implications for Standalone Viewer

These 18 modules represent the **minimum shared API surface** between layout and rendering. For a standalone reimplementation:

1. **Geometry primitives** (`Point`, `Rect`, intersection tests) — reimplement as clean TypeScript classes
2. **Coordinate transforms** (document ↔ view space) — simplify for read-only viewer
3. **Range utilities** — reimplement as part of document model
4. **Character classification** — port the Unicode classification tables for proper text breaking
5. **Zoom/DPI** — simple config object, no singleton needed
6. **State enums** — define as TypeScript enums

The rest (telemetry, Babel runtime, class helpers) are not needed in a clean reimplementation.
