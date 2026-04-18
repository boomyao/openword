# consulate-001 — V1-Recon 对比笔记

- 源文档：`corpus/consulate-001-notarial-common-forms/sample.docx`
- WPS Web：`https://www.kdocs.cn/l/cfvh7KPet62z`
- 捕获日期：2026-04-17
- 捕获方式：`mcp__chrome-devtools__evaluate_script` 在 kdocs 页面抓 `svg.text-page` outerHTML + `take_screenshot` 截图；OW 端直接把 `reverse/alignment-probe/consulate-001/ow/page-{0,1}.svg` 通过 `file://` 打开截图。

## 1. 像素级差异在哪儿

**结论：两页几何上基本一致，肉眼不可区分。**

- 页数：两边都是 2 页，分页点一致（页 0 末尾 `四、声明书告知书`，页 1 以 `五、委托书（单人版）` 开头）。
- 行 y 位置：抽样对齐到同一基准后逐项匹配（见 §3）。
- 每行字符 x 间距：两边都是 21.33 px（≈ 16 pt 宋体全角默认），小段 Latin 数字位点一致。
- 标题/正文字号（21.33 px ≈ 16 pt）、行距 ≈ 41.6 px（≈ 1.95 × font-size）、首行缩进两个全角空格都一致。

## 2. SVG 原语差异（几乎全是结构糖，不是渲染差）

| 维度 | WPS Web | OpenWord |
|---|---|---|
| 根 svg 尺寸 | `width=794 height=1123 viewBox=0 0 794 1123` | 相同 |
| 页框层 | `g#background` / `g#header-footer > g#page-corner`（4 条 L 形角标 `stroke=#0D0D0D1F`） | **没有角标层** |
| 内容根 | `g#main > g#mainpages > g[transform=translate(120,96)] > g#main-content` | 直接把坐标加到每个 `<text>` 上，没有包裹 |
| 段落分组 | 每段用 `g[transform=translate(0, Y)]` 嵌套，Y 按段累积（0, 166.4, 332.8, 499.2, …） | 全部 flatten 成绝对 y |
| 默认字体 | `font-family="华文宋体"` | `font-family="宋体"` |
| 西文/数字 | 单独 `<text font-family="'Times New Roman'">` 子元素 | 单独 `<text font-family="Arial">` 子元素 |
| `<text>` 数 | 页 0：14 个、页 1：2 个 | 页 0：几十个（每物理行一个）、页 1：多个 |
| 字符 x | 多值 `x="0.00 21.33 42.67 …"` | 同样多值，基数一致 |

## 3. y 对齐抽样（加上 WPS 的 translate(120, 96) 后）

| 内容 | WPS 绝对 y | OW y |
|---|---|---|
| 公证文书常用表格及参考格式 | 96 + 28.47 = **124.47** | **124.47** |
| 说明： | 96 + 111.67 = **207.67** | **207.67** |
| 1、下列模板中… | 96 + 153.27 = **249.27** | **249.27** |
| 申请表》《…（wrap 2） | 96 + 166.4 + 28.47 = **290.87** | **290.87** |
| …公证（wrap 3） | 332.47 | 332.47 |
| …参考（wrap 4） | 374.07 | 374.07 |
| 单位决定。 | 96 + 332.8 + 28.47 = **457.27** | **457.27** |
| 2、申请人… | 96 + 332.8 + 70.07 = **498.87** | **498.87** |

完全吻合，没有系统性偏移。

## 4. 对应关系：OW 的哪段 SVG 对应 WPS 的哪段

- WPS 一段多行的 CJK run 用**单个 `<text>`** + 多值 `x`/`y` 序列表示换行。OW 每个物理行一个 `<text>`。两者最终 glyph 位置等价。
- WPS 数字 `1` `2` `3` `4` 靠 **Times New Roman** 单独成一个 text node，x 指向编号列（42.67 / 43.40）；OW 用 **Arial** 但位点相同。
- WPS 在段间加 `translate(0, 166.4)` 做 y 累加，OW 不做这层。纯结构差异，渲染结果一致。
- WPS 的 `g#page-corner` 是编辑器 UI 层（方便用户看页边），**不是正式文档内容**。OW 在非编辑态视图下不绘这个角标是**合理设计**，不是缺陷。

## 5. 要不要修，修哪里

**不需要像素级修复。** 两页的视觉落点已经对齐到在打印/截图里肉眼不可区分的程度。

但有两个**标称差异**建议记在账上，看后面别的样本是否收敛：

1. **字体名称**：WPS Web 渲染成 `华文宋体`，OW 输出 `宋体`。
   - 如果后续字符宽度在别的样本里暴露差异（CJK 横距 21.33 是同的，但字形宽度未必完全一致），需要确认：
     - WPS 是否从 DOCX rFonts 里解析出 `华文宋体`？还是它自己 CSS 层强制替换？
     - OW 的字体回退链是不是到 Web Safe 的 SimSun/宋体 就停了？
   - **当前样本不 block**。
2. **页角标层**：OW 没画 `page-corner`。如果业务要求 WPS 编辑器风格的角标，后面单独补一层渲染，不在几何管线里解决。

## 6. 小结

- consulate-001 在 V1-Recon 里属于 **PASS**。
- 样本说明：OW 的行几何引擎在纯中文、单层段落、无表格、无 inline object 的场景下已经能和 WPS Web 对齐。
- 这只能代表 "easy" 档样本。mid / catastrophic 档（gov-003、bid-002）要单独看。
