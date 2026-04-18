# gov-004 — V1-Recon 对比笔记

- 源文档：`raw/docx/phase1/corpus-gov-004-medical-dual-channel-application.docx`
- WPS Web：`https://www.kdocs.cn/l/crUyx6WcqfJI`
- 捕获日期：2026-04-17
- 两端都是 2 页，分页点一致（页 0 最后一行是 `定点药店/…盖章`，页 1 开头是"定点药店"行继续 + 5 条"填表说明"）。

## 1. 表格几何（页 0 主表）

**结论：列位和行高都基本对齐到 <1 px。这和 MEMORY 里 `gov-004 cell width` 里"OW 比 WPS 窄 7.2px"的记载不再一致——目前看已经修复/对齐了。**

**列位（7 列）**：

| 列 | WPS 列 x 偏移 | OW 列 x 偏移 | 差 |
|---|---|---|---|
| 0 | 0 | 0.00 | 0 |
| 1 | 113 | 112.73 | −0.27 |
| 2 | 215 | 214.73 | −0.27 |
| 3 | 296 | 296.07 | +0.07 |
| 4 | 349 | 349.40 | +0.40 |
| 5 | 410 | 410.07 | +0.07 |
| 6 | 552 | 552.13 | +0.13 |

（WPS 的 `<path d="M x ...">` 坐标是 `translate(120, 96)` 下的局部值；OW 的 row-host 起点是 (112.80, 96)，二者表格起点 x 差 ≈7 px——属于外框 margin 的差，列间距内一致。）

**行高**（表格首行到末行共 21 条水平线）：WPS y 序列 0, 17.8, 27, 75, 111, 142, 174, 205, 248, 290, 321, 353, 384, 416, 447, 490, 532, 588, 645, 702, 758, 815；OW 相同序列，每行高度 1 px 内对齐。表格总高 **WPS 815 / OW 815.14** ≈ 一致。

## 2. 填表说明段落里 item 2 的 wrap 差（唯一看得到的真差异）

两边段落文本完全一样，字号 14.66 pt，但 **OW 每行多塞 1 个 CJK 字**：

| | 第 1 行末尾 | 第 2 行内容 |
|---|---|---|
| WPS | …部分二级**眼**（36 字） | **科**专科医疗机构，为参保人员提供"双通道"…（38 字）|
| OW  | …部分二级**眼科**（37 字）| **专**科医疗机构，为参保人员提供"双通道"…（41 字，**连末尾"务。"也并到同行**）|

所以 OW 这一段**从 3 行压成了 2 行**，肉眼立刻能看出来。

- 这是"填表说明"表格末行单元格的 inline text。OW 的文本量对字宽（14.66 px）×37 = 542.6 px，WPS 的 36 × 14.66 = 527.8 px。差 ≈ **14.8 px ≈ 1 个 CJK 全角宽**。
- WPS 该格 clipPath：`<rect x="-7.2" y="0" width="568.13" height="62.4">`（OW 对应 clipPath 规格暂时没提取，但两边 rect width 基本上就是 cell 的可见区）。
- 不是 cell 宽度不一致——是**换行算法判定的可用宽度**有差。嫌疑方向：
  1. WPS 在这一格可能用了 `-7.2` 的 cellMar-left（clipPath x=-7.2 说明它允许左侧 7.2px 的文字悬挂），但实际断行时仍以 `0 … (width - right-pad)` 为可用宽度，OW 没有扣这部分。
  2. 或者 `"` `"` 全角引号的字宽两边算法不一致，累积到一行刚好相差一个字宽。
  3. 还可能是 CJK 避头尾（line-break）策略差：WPS 不愿让"眼"做一行末尾被拆，主动提前断；OW 没有这种避头尾优化。

这一条**不是 block 级 bug**，但要放进后续"字符级 geometry diff"的观察清单。

## 3. SVG 结构差（和 consulate-001 的模式一致）

| 维度 | WPS Web | OpenWord |
|---|---|---|
| 根 | `svg[width=794 height=1123]` | 相同 |
| 外层偏移 | `g transform="translate(120, 96)"` | `translate(112.80, 96.00)`（table-host 自己带偏移） |
| 页角标 | `g#page-corner`（4 条 L 形） | **无** |
| 表格行 | 嵌套 `<g transform="translate(0, rowY)">` + 每格 `<g transform="translate(cellX, 3)">` | `<g data-ow-table-host="row" data-ow-table-row="N" transform="translate(112.80, 96+rowY)">` + `data-ow-table-cell` |
| 行顶 padding | 每格嵌套里再 `translate(0, 3)` 表示 3px 顶部留白 | 直接 translate 到 cell 原点 |
| 格子边 | `<path d="M x1 y L x2 y">` / `<path d="M x y1 L x y2">` | `<line x1 y1 x2 y2>` |
| 格内 text clip | `<clipPath><rect x=-7.2 …>` | `<clipPath><rect x=0 …>`（cell 局部） |
| 默认字体 | `华文宋体` | `宋体` |
| 西文字体 | `'Times New Roman'` | `Arial`（这个样本上没有 Latin 数字分段，影响不大） |

OW 给表格 row/cell 加了 `data-ow-table-host` / `data-ow-table-row` / `data-ow-table-cell` / `clip-path="url(#table-cell-clip-…)"` 这些 debug/调试属性，WPS 没有。对最终像素无影响。

## 4. 对应关系：OW 的哪段 SVG 对应 WPS 的哪段

- WPS 每行：`<g transform="translate(0, rowY)">` 包住一组 per-cell 的 `<g translate(cellX, 3)>`；每个 cell 里面是 clipPath 和 text。
- OW 每行：`<g data-ow-table-row="N" transform="translate(112.80, 96 + rowY)">` 里先打一组 rect 填背景，再按 cell-index 独立 `<g data-ow-table-cell="K" transform="translate(cellX, 0)">`。
- **对映关系是 1:1 的行级对齐。** 不存在 merge/split 差别。
- 行内文字：OW 用 `x=padding …` 起步（大约 7.20 / 10.40 / 等，随对齐变化）；WPS 也有 ~3 px 的 top offset + 左侧 padding，但两边坐标落到绝对页空间后一致。

## 5. 要不要修、怎么修

### 不用修的

- 列位、行高、分页、表格边框走向、格内字号——已经对齐。MEMORY 里"OW 比 WPS 窄 7.2 px"的问题当前样本不可复现，可以认为是历史状态；但不排除在别的表格样本里还有残留（做 V1-Decision 时需要把这条作为观察项挂到 gov-005 / edu-005 / bid-001 去复测）。

### 要盯住的（一条真差异）

- **"填表说明" item 2 的断行差**：OW 每行多塞一个 CJK 字。
  - **本地修补路径**：在 line-breaker 里把 WPS 的"尾字保护"策略 port 过来——如果当前 run 末尾字符与下一行的起始字符组合触发 "头尾不拆" 规则，提前断行。但这需要先逆向确认 WPS 在这里用的是哪条具体规则（是全角标点挤开？是"不愿单字末尾"？还是 cell 左 padding 算入可用宽度的方式不同？）。
  - **架构路径**：如果发现 WPS 的 cell 可用宽度扣了 `cellMar-left + cellMar-right`（7.2 px × 2 = 14.4 px），而 OW 只扣了一边或没扣，那就是一致问题——改 cell content-width 计算。
  - **建议**：**先不修**，把它列进"字符级 geometry diff 扩展"的验收项。本样本其他部分的像素对齐已经足够支持 V1-Decision 判 GO。

## 6. 小结

- gov-004 结论 **PASS，但有 1 条字符级差**（非 block）。
- 表格几何（列宽、行高、分页）对齐到亚像素。
- MEMORY 里的 cell-width 7.2 px 旧 bug 在当前 HEAD 上**看不到**，需要在其他表格样本（gov-005、edu-005、bid-001）上复测再下结论是否全面消除。
- 下一个短表格样本推荐：**gov-005-mortgage-registration-form**（表格+同规模），或 **edu-005-internship-application-form**，任选一个即可覆盖"表格类 mid-难度"档。
