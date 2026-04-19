# edu-005 — Phase 1 live 判决笔记

- 源文档：`raw/docx/phase1/corpus-edu-005-internship-application-form.docx`
- WPS Web：`https://www.kdocs.cn/l/cfay8p5NKDMs`
- 判决日期：2026-04-19
- 本轮证据：
  - fresh WPS：`fixtures/geometry-baselines/corpus-edu-005-internship-application-form/sample.geometry.wps.json`
  - fresh OW：`fixtures/geometry-baselines/corpus-edu-005-internship-application-form/sample.geometry.ow.json`
  - fresh diff：`fixtures/geometry-baselines/corpus-edu-005-internship-application-form/sample.geometry.diff.json`
  - OW 结构产物：`reverse/alignment-probe/edu-005/ow/page-{0,1}.svg`、`reverse/alignment-probe/edu-005/ow/summary.json`

## 判决

**重新打开。** 在当前 `strict-2026-04-19` 口径下，`edu-005` 不再是零残差基线；旧的 PASS 判决依赖于较早一轮没有纳入 browser-rendered table border / `renderedTextRect` 的数据口径。

## 量化

- 页数：WPS 2 / OW 2。
- `sample.geometry.diff.json`：`ok=false`
- mismatch 计数：`6 structural / 0 pageAnchor / 1 geometry / 0 charGeometry / 0 weak`
- 当前 fresh baseline 已升级到 `version=2` / `standardVersion=strict-2026-04-19`。
- 当前 live capture 已带上 table-host / table-cell `lineBoxRect`；这轮重新打开的 residual 主要落在 page 1 table border 和 page 0 一个大 cell 的 `renderedTextRect.right`，不再是之前那批 filler-space `glyph local-x` 误报。

## 命中家族

- 已收敛：**C diff-layer evaluation**
  - 当前标准已经撤掉 centered main title 这类标题 baseline / glyph-x 特判，不再靠容差吞掉真实字体或 DOM baseline 偏差。
  - `edu-005` 当前仍保留一条有原则的 charGeometry 归一化：对 `本人申请到 ... 完成实习` 这种长 standalone filler-space `TableLine`，只跳过 filler spaces 本身的累计漂移，前后可见 glyph chunk 仍然继续比较。
- 已收敛：**E table-cell visual alignment standard**
  - 表格 cell 现在优先用 `lineBoxRect` 校验可见文本在 cell 内的视觉位置。

## 当前残差

- page 0：
  - `tableHost|main|root|range:108:312|cell:1` 的 `renderedTextRect.right` 仍有 `+3.44 px`。
- page 1：
  - table border 还有 `6` 条 structural mismatch，集中在两侧竖边和一条中间竖边的分段/端点对齐上。

这说明 `edu-005` 现在已经从“旧标准下 PASS”切换成“新标准下待继续收口”的状态，不能再直接当 strict 校准基线使用。
