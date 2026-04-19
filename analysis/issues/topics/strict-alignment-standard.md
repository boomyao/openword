---
Alignment standard cleanup — 2026-04-19
---

# 目标

这份笔记用于固定当前项目的严格对齐标准，并明确哪些旧思路已经被证伪，后续不要再把它们加回 diff 或判决流程。

适用范围：

- live WPS Web 对 fresh OW 的 geometry 校验
- `phase1` corpus 的判决与基线刷新
- 表格类样本优先，尤其是 `edu-005` / `gov-004` / `consulate-002`

# 当前标准

## 0. Baseline versioning

从这一轮开始，strict baseline 必须同时满足：

- `snapshot.version = 2`
- `snapshot.standardVersion = "strict-2026-04-19"`
- `diff.version = 2`
- `diff.standardVersion = "strict-2026-04-19"`

缺这两个字段，或者字段值不是当前版本的 snapshot/diff，都不再作为 strict 校准基线使用。对应门禁在：

- [export-geometry-snapshot.ts](/Users/boomyao/minipo/openword/src/viewer/debug/export-geometry-snapshot.ts:59)
- [diff-geometry-snapshots.ts](/Users/boomyao/minipo/openword/src/viewer/debug/diff-geometry-snapshots.ts:14)
- [tools/geometry/diff-geometry-snapshots.ts](/Users/boomyao/minipo/openword/tools/geometry/diff-geometry-snapshots.ts:1)
- [tools/geometry/batch-geometry-diff.ts](/Users/boomyao/minipo/openword/tools/geometry/batch-geometry-diff.ts:1)

## 1. 页级与结构级

必须严格比较：

- page presence
- page outer rect
- 主体 line / object / tableHost / tableCell 的结构 presence

不允许用“视觉上差不多”吞掉分页或结构差异。

## 2. 表格级

表格现在以浏览器真实渲染结果为主，不再只看模型层：

- `tableCell.rect`
- `tableCell.renderedTextRect`
- `page.tableBorderSegments`

实现位置：

- OW export: [export-geometry-snapshot.ts](/Users/boomyao/minipo/openword/src/viewer/debug/export-geometry-snapshot.ts:168)
- WPS runtime capture: [geometry-capture.js](/Users/boomyao/minipo/openword/runtime/geometry-capture.js:1763)
- browser capture: [browser-rendered-table-cell-rects.ts](/Users/boomyao/minipo/openword/tools/geometry/browser-rendered-table-cell-rects.ts:1)
- diff: [diff-geometry-snapshots.ts](/Users/boomyao/minipo/openword/src/viewer/debug/diff-geometry-snapshots.ts:1337)

规则：

1. 如果任一侧提供了 `renderedTextRect`，另一侧也必须提供；缺失直接算 structural mismatch。
2. `renderedTextRect` 存在时，优先比较它，不回退到 `lineBoxRect/contentRect`。
3. table border 必须比较真实分段；不能再靠 table host / cell 外框推断边线。

## 3. 表格内垂直位置

表格 cell 内文本的主判据不是 `contentRect`，而是：

- 第一优先：`renderedTextRect`
- 第二优先：`lineBoxRect`
- 最后才是 `contentRect`

原因见 [edu-005-table-valign-runtime.md](/Users/boomyao/minipo/openword/analysis/issues/edu/edu-005-table-valign-runtime.md:1)：

- `contentRect.top` 会漏掉 WPS 的 `cell2page_offset`
- 它更接近 ink-box 诊断，不适合作为短 CJK label cell 的 pass/fail 判据

## 4. 字符级

默认仍然是严格比较：

- `glyphGroups[*].x`
- `glyphGroups[*].widthSum`

现阶段只有两类例外是允许的，而且都不是“放宽视觉标准”：

1. 纯不可见行
- 如果一整行只含空白/control glyph，不比较 charGeometry。

2. 表格里的长 standalone filler-space run
- 只在两边文本完全相同、且同为 `TableLine`、且存在长串纯空格填充时触发。
- 这时不逐个比较 filler space 本身的 x / width，而是比较前后可见 glyph chunk 的位置与宽度。
- 代码在 [diff-geometry-snapshots.ts](/Users/boomyao/minipo/openword/src/viewer/debug/diff-geometry-snapshots.ts:804)。

这条不是为了“放过错位”，而是为了避免把同一条视觉对齐的表单填充线，误判成上百个空格宽度累计误差。`edu-005` 的 `本人申请到 ... 完成实习` 就属于这类行。

# 已清理的错误思路

以下逻辑已经被证伪，不应再作为标准主路径：

## A. 用 `contentRect` 判表格视觉垂直居中

错误原因：

- 它漏了 `cell2page_offset`
- 会把 WPS 里真实居中的 label cell 误判成“贴 top”

直接后果：

- `edu-005` 曾被错误引导去改 layout，结果视觉反而变差

## B. 对 centered title / table title 做 baseline 或 glyph-x 容差

错误原因：

- 这会把真实字体 metrics / DOM baseline 偏差吞掉
- `edu-005` 主标题那次已经证明，这类 1px 量级偏差背后可能是实打实的字体渲染差，而不是 diff 噪声

当前状态：

- 这类特判已从 `diff-geometry-snapshots.ts` 移除
- 测试里保留了 strict-mode 断言，防止它被悄悄加回来

## C. 用 table host / cell 几何推断 table border

错误原因：

- 会把 WPS 没画的边脑补出来
- `gov-004` 的 `定点医院意见` 缺 bottom border 就曾被旧标准漏掉

正确做法：

- 只比 live SVG 里实际画出来的 border segments

## D. 直接比较 browser display space 坐标

错误原因：

- `getCTM()` 返回的是显示坐标，不是 page-local
- 未归一化时，`renderedTextRect` / table border 会假报或漏报

正确做法：

- 先归一化到 root SVG user space，再写回 snapshot

## E. 一边有 `renderedTextRect` 时悄悄回退到 `lineBoxRect/contentRect`

错误原因：

- 会把 capture 不完整误判成“对齐”

正确做法：

- presence mismatch 直接报 structural

# 当前建议

后续整理和扩 corpus 时，按下面顺序做判断：

1. 先看 browser-rendered table signals：`renderedTextRect` / `tableBorderSegments`
2. 再看 line-level：`rect.top/bottom`、`baseline`
3. 最后看 charGeometry

如果 charGeometry 单独报红，而 browser-rendered / line-level 都对，需要先判断它是否属于：

- 纯不可见行
- 长 filler-space run

如果不是这两类，就按真实残差处理，不要再加“临时容差”。
