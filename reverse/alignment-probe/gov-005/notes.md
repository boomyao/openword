# gov-005 — V1-Recon 对比笔记

- 源文档：`raw/docx/phase1/corpus-gov-005-mortgage-registration-form.docx`
- WPS Web：`https://www.kdocs.cn/l/cinvKgm98IkC`
- 捕获日期：2026-04-17
- 捕获方式：`mcp__chrome-devtools__evaluate_script` 在 kdocs 页面抓 `svg.text-page` 结构摘要 + `take_screenshot` 截图；OW 端直接检查 `reverse/alignment-probe/gov-005/ow/page-{0,1}.svg`，并用本地 PNG 复核可见异常。

## 1. 像素级差异在哪儿

**结论：FAIL。两页分页点一致，但页 0 已出现肉眼可见的大块渲染错误。**

- 页数：两边都是 2 页，分页点一致；页 0 以“抵押情况”起头的段落收尾，页 1 继续“抵押情况 / 询问笔录 / 承诺事项”。
- **页 0 真差异**：OW 本地渲染在“抵押人(抵押预告登记义务人)”区域出现一块实心黑色矩形，覆盖左半侧单元格；WPS Web 同一区域是正常空白表单，不存在黑块。
- 页 1 没看到同等级别的整块错位，但 WPS 里的旋转竖排标签、问询表和签章区是 transform/path 主导；OW 仍能把内容摆出来，不过底层结构和 WPS 已经明显分叉。

这不是 `gov-004` 那种“只差 1 个字符换行”的级别，而是**用户一眼能看见的 block 级错误**。

## 2. 几何与结构信号

- geometry diff：`31 geometry / 420 charGeometry / 2 weak / 0 structural / 0 pageAnchor`
- 页数一致，说明分页主干没崩；但差异量级集中在 `textbox|obj:0:textbox-shape:*` 相关行，和页 0 的黑块位置吻合。
- geometry mismatch 本身不算灾难级，首个主文行 baseline 只差 `+0.90 px`；真正危险的是 **textbox 内文字与图形的 paint/clip 关系**，这一层 diff 很难充分表达。

## 3. SVG 原语差异（这次已经不是纯结构糖）

| 维度 | WPS Web | OpenWord |
|---|---|---|
| 页 0 主体 | `43 text / 72 rect / 206 path / 72 clipPath / 0 line` | `65 text / 87 rect / 244 line / 81 clipPath / 0 path` |
| 页 1 主体 | `51 text / 55 rect / 205 path / 55 clipPath / 0 line` | `95 text / 52 rect / 174 line / 51 clipPath / 0 path` |
| 表格边框 | 基本全是 `<path>` | 基本全是 `<line>` |
| 旋转标签 | 页 1 有 `rotate(90)` / `rotate(270)` | flatten 成独立文本与行框 |
| 页角标 | 有 `#page-corner` | 无 |
| 调试属性 | 无 | 有 `data-ow-table-*` |

`page-corner` 本身不是问题；真正的问题是：**WPS 的 textbox / rotate / path 组合在 live 渲染里是稳定的，OW 当前序列化在同页上已经能产出黑块。**

## 4. 对应关系：OW 的哪段 SVG 对应 WPS 的哪段

- WPS 页 0 顶层是 `translate(57, 269)` 起的表格宿主，内部再嵌套 `translate(119, 83)` 等局部坐标。
- OW 页 0 的 clip rect 主区域起点是 `x=57.13, y=269.75, width=714.8, height=813.27`，说明**大框锚点本身没有跑飞**。
- 也就是说，问题更像是**表格内 textbox / clip / fill 的局部绘制顺序**，不是整页平移或分页错误。
- 页 1 的“询问双方 / 询问抵押人 / 询问抵押权人”在 WPS 里用旋转和 path 拼装；OW 也有对应内容，但走的是完全不同的原语组合。

## 5. 要不要修，修哪里

### 必修

- **先修 textbox-shape 的 paint order / clip-path / fill 继承。**
  - 当前最直接的 blocker 就是页 0 黑块。
  - 优先排查：textbox 背景 rect、裁剪区、默认填充色、以及空内容单元格在 SVG 序列化时是否错误落成了实体填充。

### 修完黑块后再看

- 页 1 的旋转竖排标签和问询表格建议再做一次逐格对照。
  - WPS 明显依赖 transform/path；OW 现在虽然内容都在，但属于“看起来能跑、实现路径已偏离”的状态。
  - 如果 V1 目标是“非编辑态像素级接近 WPS Web”，这类样本不能只靠 geometry diff 放行。

## 6. 小结

- gov-005 结论 **FAIL**。
- 不是分页错，也不是轻微字符级 wrap 差，而是 **页 0 可见黑块**。
- 这份样本确认了 shortlist 里的最高风险判断：**OW 对 textbox/shape 混排仍有硬伤**，目前足以阻断把同类表单样本当作 V1 已收敛。

## 修复后复测

- 复测前重新执行：`bun tools/alignment-probe/render-ow.ts --sample gov-005 --svg-only`
- 本轮 live 对照：WPS Web `https://www.kdocs.cn/l/cinvKgm98IkC` 对 `file:///Users/boomyao/minipo/openword/reverse/alignment-probe/gov-005/ow/page-{0,1}.svg`
- 截图留档：`.delegate/reverify/gov-005-{wps,ow}-p{0,1}.png`

**当前结论：PASS\*. 缺口 A 在 live 上已消除，原先阻断 V1 的页 0 黑块不再出现。**

- 页 0 的“抵押人(抵押预告登记义务人)”区域已恢复为正常白底表单；OW SVG 复查未再发现异常深色填充，原问题位置只剩 `fill="#FFFFFF"` 的背景 rect。
- 可见回归：**未发现新的 block 级回归**。分页仍与 WPS 一致，页 1 的问询表、签章区也没有出现新的遮挡、漏字或整块错位。
- 剩余 delta 量级：
  - 页 0 `抵押人(抵押预告登记义务人)` 标签 top delta `-4.02 px`
  - 页 1 `询问笔录` top delta `-1.21 px`
  - 页 1 `抵押权人/抵押预告登记权利人签章` top delta `+3.04 px`
  - 页 1 `（公章、法人章）` top delta `+3.04 px`
- 这些残留都落在 `1~4 px` 档，肉眼看属于轻微 baseline/label 漂移，不再是原先的黑块级故障。

**判定更新：原 FAIL 由缺口 A 导致；在当前修复后，该样本可提升为 `PASS*`。**
