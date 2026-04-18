# gov-003 — Phase 1 live 判决笔记

- 源文档：`raw/docx/phase1/corpus-gov-003-name-credit-commitment.docx`
- WPS Web：`https://www.kdocs.cn/l/csr9G6HhSGYh`
- 判决日期：2026-04-17
- 本轮证据：
  - fresh HEAD：`.delegate/phase1-live/gov-003-fresh.{ow,diff}.json`
  - OW 截图：`.delegate/phase1-live/gov-003-ow.png`
  - WPS URL 由 2026-04-13 的 kdocs 历史会话回溯确认；本轮未能重拍 live 页面。

## 判决

**FAIL。** 页数虽然一致，但表单/承诺书里的占位空格和尾部签章带出现了可见级 residual；这不是单纯的 diff 噪音。

## 量化

- 页数：WPS 1 / OW 1。
- 最大 y 偏移：`8.9 px`（尾部 `企业(盖章、签字)：` 一带）。
- 最大 x 偏移：`98 px`（`选号：                     ` 的 leader/占位空格行）。
- 关键证据 1：`rect.top / rect.bottom / baseline` 共 66 条 mismatch，不是零星单点。
- 关键证据 2：`选号：` 这一类 leader 行在相同文本下出现 `80~98 px` 横向差，说明 placeholder packing 还没对齐。

## 命中家族

- 已知：**B line-metrics** 有一部分尾部 band residual。
- 新缺口：**D text-pack / leader packing**。占位空格、leader 和签章尾带在这个样本上已经上升到可见级错误。
