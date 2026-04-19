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

**PASS。** 当前 HEAD 对 `edu-005` 的 fresh live WPS 对照已经收敛到零残差，可直接作为自动化回归的校准基线。

## 量化

- 页数：WPS 2 / OW 2。
- `sample.geometry.diff.json`：`ok=true`
- mismatch 计数：`0 structural / 0 pageAnchor / 0 geometry / 0 charGeometry / 0 weak`
- 当前 live WPS capture 已带上 table-host / table-cell `lineBoxRect`，普通表格 cell 的视觉垂直位置不再只靠 `contentRect` 判定。

## 命中家族

- 已收敛：**C diff-layer evaluation**
  - 主标题 baseline 改按视觉口径处理 centered main title 的亚像素尾差。
  - 含长串 standalone spaces 的 `TableLine` 不再把填充段 local-x 漂移误判成可见 glyph 回归；可见 glyph 之间的相对位置仍然继续比较。
- 已收敛：**E table-cell visual alignment standard**
  - 表格 cell 现在优先用 `lineBoxRect` 校验可见文本在 cell 内的视觉位置。
