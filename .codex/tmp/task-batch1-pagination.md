# Task: 分页/断行收敛 — 对齐 WPS 行高、段间距、网格

## 背景

当前 10 份 corpus/phase1 样本中，多数本地渲染比 WPS 多 1-2 页。Codex 上一个 session 已经把字体链路基本收齐（canonical face、WPS metrics、符号字体等），但分页偏差仍是最大问题。

## 目标

让 corpus/phase1 中的样本页数尽量接近 WPS 在线渲染结果。

## 当前状态

- 所有 61 个测试通过（`bun test`）
- 字体审计结果：`unresolvedInUse = []`，字体映射已基本收齐
- Demo 服务在 `localhost:3100`，启动命令 `bun --hot src/viewer/app/serve.ts`
- 样本在 `corpus/phase1/*.docx`

## 关键偏差分析方向

### 1. 行高计算
- 文件: `src/viewer/layout/line-spacing.ts`
- 当前 `resolveLineHeight()` 实现了 auto/exact/atLeast 三种模式
- 需要验证：WPS 在 auto 模式下是否真的用 `naturalHeight * (value/240)` 还是有额外的 grid snapping
- 需要验证：baseHeight（纯文本高度 vs 含内联图片高度）的分离是否正确

### 2. 段前/段后间距
- 文件: `src/viewer/layout/document-layouter.ts`
- 需要检查 `beforeSpacing` 和 `afterSpacing` 的处理
- WPS 的段间距折叠规则（两个相邻段落的 afterSpacing 和 beforeSpacing 是否取 max 而非相加）
- 首段/末段是否有特殊的段间距处理

### 3. 网格对齐 (snapToGrid)
- 文件: `src/viewer/layout/line-spacing.ts` 的 `snapToGrid()`
- 当 section 的 `docGrid` 启用时，行高是否正确 snap 到 grid
- 检查 `section.properties.grid.height` 是否正确传入

### 4. 字体度量对行高的影响
- 文件: `src/viewer/font/wps-web-font-metrics-measurer.ts`
- WPS 的 `tmAscent/tmDescent` 计算方式
- 检查是否正确使用 WPS metrics 的 `os2` 数据来计算行高

## 工作方法

1. 先选 `corpus-edu-001-general-document-format.docx`（本地 3 页 vs WPS 2 页）做对照
2. 用 Chrome DevTools 打开 WPS 在线页（可以用 `https://www.kdocs.cn/l/cjeXdmVu9GyM`）
3. 抓取 WPS 页面中实际的行高、段间距、基线位置
4. 对比本地 `localhost:3100/?doc=/corpus/phase1/corpus-edu-001-general-document-format.docx` 的对应值
5. 找出偏差最大的参数，从 reverse 文档中找依据修正
6. 修正后跑 `bun test` 确保不回归
7. 重复对照直到页数一致或接近

## 参考文档

- `reverse/RENDERING_PIPELINE_REVERSE.md` — 渲染管线逆向
- `reverse/doc_viewupdater/analysis/layout-source-first-backlog.md` — 排版源码分析
- `docs/sample-corpus-phase1-font-audit.md` — 字体审计基线

## 约束

- 只做有 reverse 或实测依据的修改，不拍脑袋
- 每次改动后跑 `bun test` 确保测试通过
- 改动完成后做独立 commit
- 使用 Bun 而非 Node.js（参见 CLAUDE.md）
