# edu-002 — Phase 1 live 判决笔记

- 源文档：`raw/docx/phase1/corpus-edu-002-speech-template.docx`
- WPS Web：`https://www.kdocs.cn/l/ca4fQlAHtihj`
- 判决日期：2026-04-17
- 本轮证据：
  - fresh HEAD：`.delegate/phase1-live/edu-002-fresh.{ow,diff}.json`
  - OW 截图：`.delegate/phase1-live/edu-002-ow.png`
  - WPS URL 由 2026-04-13 的 kdocs 历史会话回溯确认；本轮未能重拍 live 页面。

## 判决

**PASS。** 主文本几何为 0 mismatch；剩余差异几乎都落在空白/控制行和页脚控制字符上，当前没有足够证据把它当成可见回归。

## 量化

- 页数：WPS 1 / OW 1。
- 最大 y 偏移：`0 px`。
- 最大 x 偏移：`42.67 px`，但命中对象是空白行 `⏎`；可见非空残差只剩页脚控制字符宽度 `6 px`。
- 关键证据 1：`geometryMismatchCount = 0`，正文块级位置没有漂移。
- 关键证据 2：最大 x 差来自空白行 local-x，肉眼不可见；可见内容没有 block-level 问题。

## 命中家族

- 已知：**C diff-layer evaluation**。差异主要来自空白/控制行的评估口径，不像真实渲染偏移。
- 新缺口：无。
