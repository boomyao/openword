# edu-003 — Phase 1 live 判决笔记

- 源文档：`raw/docx/phase1/corpus-edu-003-sysu-document-processing-form.docx`
- WPS Web：`https://www.kdocs.cn/l/cq8Qs2rv96V0`
- 判决日期：2026-04-17
- 本轮证据：
  - fresh HEAD：`.delegate/phase1-live/edu-003-fresh.{ow,diff}.json`
  - live 复拍：`.delegate/reverify/edu-003-{wps,ow}.png`
  - 这是 9 个样本里唯一一个本轮真正重拍到的 live 页。

## 判决

**≈PASS。** checked-in WPS baseline 仍然报出 `117 geometry / 208 charGeometry`，但 2026-04-17 的 live 复拍已经推翻了“gov-002 同级 block-level 下沉”的旧判断；真实可见锚点只剩 `2~4 px` 级 residual。

## 量化

- 页数：WPS 1 / OW 1。
- fresh baseline diff 的最大偏移：`y 19.67 px`、`x 172.3 px`，主要落在空白末行和表格 local-x。
- live 复拍的关键锚点：
  - 标题 `中山大学文件处理表` top delta `+3.86 px`
  - `文件编号` top delta `-1.78 px`
  - `备注` top delta `-2.40 px`
- 关键证据 1：live 复拍没有复现 `+20 px` 级整块下沉，也没有分页/黑块/对象丢失。
- 关键证据 2：fresh diff 里最大的 `x` 差来自 `（单位公章）` 这类表格 local-x，属于评估口径放大，不等于肉眼可见偏移。

## 命中家族

- 已知：**B line-metrics** 有轻残差；**C diff-layer evaluation** 放大了 table local-x。
- 新缺口：无。
