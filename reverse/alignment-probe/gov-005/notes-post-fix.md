# gov-005 — post-fix 对比笔记

> Historical note: this is a phase-specific post-fix checkpoint, not the canonical current judgment for `gov-005`.

- 源文档：`raw/docx/phase1/corpus-gov-005-mortgage-registration-form.docx`
- WPS Web：`https://www.kdocs.cn/l/cinvKgm98IkC`
- 捕获日期：2026-04-17
- 捕获方式：OW 侧使用修后 `reverse/alignment-probe/gov-005/ow/page-{0,1}.svg` 重新本地渲染到 `.delegate/postfix-rendered/`；WPS 侧用既有 live 截图 `reverse/alignment-probe/gov-005/wps/page-{0,1}.png` 做肉眼复核，并以 `fixtures/geometry-baselines/corpus-gov-005-mortgage-registration-form/sample.geometry.{wps,diff}.json` 做量化对位。本轮尝试再经 Chrome MCP 直抓 live DOM/截图时，页面读取调用持续返回 `user cancelled`，因此没有新增 live 截图文件。

## 1. 像素级差异在哪儿

**结论：PASS（针对缺口 A）。页 0 原先那块肉眼可见的黑块已经消失。**

- 页 0 “抵押人(抵押预告登记义务人)”区域，OW 现已恢复为正常空白表单；原来覆盖左半单元格的实心黑块不再出现。
- 页 1 的问询笔录、签章区和旋转标签没有出现新的整块渲染错误；可见内容仍完整。
- 这次最大的变化是：**用户一眼能看到的 document corruption 已经没了。** `gov-005` 不再是“黑块直接 NO-GO”。

## 2. 直接证据

- `reverse/alignment-probe/gov-005/ow/page-0.svg` 中，原先会落成黑块的两条 cell shading rect 已不再是非法 `fill="FFFFFF"`。
- 当前页 0 统计：
  - 非法 `fill="FFFFFF"` rect：`0`
  - `fill="#FFFFFF"` rect：`2`
  - `fill="#000000"` rect：`0`
- 本地重渲染页 0 也确认同一区域是白底空表格，没有黑色实体块。

这说明修复 A 的核心行为已经兑现：`FFFFFF -> #FFFFFF` 的规范化确实落到了最终 SVG。

## 3. 剩余 delta 在哪儿

geometry diff 仍有残留，但已经不是原来的“画错了”：

- 汇总：`31 geometry / 420 charGeometry / 2 weak / 0 structural / 0 pageAnchor`
- 页 0 最大 residual：
  - `□抵押权` 一行：`rect.top +17.86 px`，`rect.bottom +17.87 px`，`baseline +17.91 px`
- 页 1 最大 residual：
  - `抵押权人/抵押预告登记权利人签章`：`baseline -10.23 px`
  - `（公章、法人章）`：`baseline -10.23 px`

这些 residual 现在表现为局部几何漂移，不再是黑块、缺字、整块遮挡这一类用户立刻察觉的渲染损坏。

## 4. 是否触发新的可见回归

**没有看到新的 document-side 可见回归。**

- 页 0 黑块消失后，表格主体、空白单元格、checkbox 区都能正常显示。
- 页 1 虽然几何上仍有 `~10 px` 级 residual，但对照 WPS live 截图，没有出现新的整块错页、对象丢失、形状染黑或分页崩坏。
- WPS 截图里的蓝色选框/浮动工具条是编辑器 UI 叠层，不计入文档渲染差异。

## 5. 小结

- `gov-005` 的原始 blocker 已被消除，**缺口 A 可以判定已修掉。**
- 样本当前可以从“黑块 NO-GO”降级为“有 residual，但不再阻塞 V1 的 textbox/cell shading 正确性”。
- 仍建议后续单独跟一下 checkbox 行与页 1 签章区的 `10~18 px` 几何 residual，但这已经不是本轮 blocker。
