# Microsoft Word for the Web Implementation Dossier

## Reality Check

这份档案的目标不是声称拿到了 Microsoft Word for the web 的闭源实现，而是把公开可验证的接口边界与高置信度的内部推断拆开。Microsoft 对外公开的是一套以 WOPI 为核心的集成协议、宿主页约束、`CheckFileInfo`/`Lock`/`PutFile` 等 REST 合约，以及 Word for the web 的功能面与协作行为；真正的编辑器内核、分页算法、操作变换或 CRDT 实现、渲染优化和服务拆分都没有开源。公开边界可以从 Microsoft 365 for the web 集成总览与 WOPI 文档开始读起：[integration index](https://learn.microsoft.com/en-us/microsoft-365/cloud-storage-partner-program/online/)、[overview](https://learn.microsoft.com/en-us/microsoft-365/cloud-storage-partner-program/online/overview)、[discovery](https://learn.microsoft.com/en-us/microsoft-365/cloud-storage-partner-program/online/discovery)。Inference: 因为真实源码不可见，“完整实现”在工程上应理解为“构造一个高保真的替代架构蓝图”，而不是逐文件复刻微软内部代码。

## Observable Public Boundary

从公开证据看，Word for the web 的外部系统边界非常清晰。第一层是 WOPI discovery XML，它暴露出 Word 的查看与编辑入口、文件扩展名支持、以及动作依赖；实时抓取的发现文档能看到 `word-view.officeapps.live.com/wv/wordviewerframe.aspx`、`word-edit.officeapps.live.com/we/wordeditorframe.aspx`、`requires="locks,update"`，甚至还有 `proof-key` 公钥材料：[live discovery XML](https://onenote.officeapps.live.com/hosting/discovery)。第二层是 CSPP/WOPI 文档，把产品要求压缩成稳定的宿主职责：[WOPI discovery](https://learn.microsoft.com/en-us/microsoft-365/cloud-storage-partner-program/online/discovery)、[key concepts](https://learn.microsoft.com/en-us/microsoft-365/cloud-storage-partner-program/rest/concepts)、[proof keys](https://learn.microsoft.com/en-us/microsoft-365/cloud-storage-partner-program/online/scenarios/proofkeys)。第三层是公开的功能面文档，它说明了 Word for the web 支持评论、审阅、脚注、页眉页脚、方程式、语音输入，也明确列出 Mail Merge、Caption、Citation 等缺口：[service description](https://learn.microsoft.com/en-us/office365/servicedescriptions/office-online-service-description/word-online)。这三层足够定义一个可复刻的外部行为模型。

## Launch and Bootstrap Flow

公开文档描述的启动链路是：宿主先缓存 discovery XML，选出合适的 action URL，把占位符替换为 `WOPISrc`、区域、语言、上下文参数，再在自己的 HTML 宿主页里创建 iframe，并通过 `form POST` 把 `access_token`、`access_token_ttl`、可选的 `user_id`/`owner_id` 送进编辑器：[discovery](https://learn.microsoft.com/en-us/microsoft-365/cloud-storage-partner-program/online/discovery)、[host page](https://learn.microsoft.com/en-us/microsoft-365/cloud-storage-partner-program/online/hostpage)、[concepts](https://learn.microsoft.com/en-us/microsoft-365/cloud-storage-partner-program/rest/concepts)。宿主页还必须转发 `wd*` 查询参数、动态创建 iframe、防止缓存、设置 `viewport` 与 CSS、并显式赋予剪贴板权限。Inference: 在 iframe 里再往下会进入 Word 的 bootloader 和应用壳。live discovery 中已经能看到 Word 家族还存在额外 bootstrapper，比如 `word.prague.boot.js`，说明“宿主页 -> 应用框架 -> 编辑器内核”至少是三级启动，而不是单页 HTML 直接承载全部逻辑：[live discovery XML](https://onenote.officeapps.live.com/hosting/discovery)。

## Host Page and Iframe Contract

宿主页不是简单的 iframe 包装，而是 Word for the web 与云存储产品之间最重要的前端边界。Microsoft 明确要求宿主用 `POST` 传 token，不能把 token 放在查询字符串里；要求动态创建 iframe 以规避浏览器前进后退导致的双加载和过期会话；要求传递 `wdPreviousSession` 等参数；还要求通过 `PostMessage` 与 iframe 双向通讯：[host page](https://learn.microsoft.com/en-us/microsoft-365/cloud-storage-partner-program/online/hostpage)、[postmessage](https://learn.microsoft.com/en-us/microsoft-365/cloud-storage-partner-program/online/scenarios/postmessage)。消息侧还绑定了 `PostMessageOrigin`，并限制可发送的消息类型，例如 `Host_PostmessageReady`、`Blur_Focus`、`Grab_Focus`、`Host_PerfTiming`。Inference: 这说明微软把“编辑器 UI”与“产品容器 UI”严格隔离，分享、外层导航、顶部品牌、弹层遮罩、埋点起点都在 host 侧，而编辑器在 iframe 内只暴露一组受控消息通道。

## WOPI Storage Contract

如果把 Word for the web 看成闭源 SaaS 编辑器，那么 WOPI 就是它唯一被文档化的存储总线。`CheckFileInfo` 提供文件名、OwnerId、UserId、Version 和一系列能力位，例如 `SupportsLocks`、`SupportsUpdate`、`SupportsExtendedLockLength`：[CheckFileInfo response](https://learn.microsoft.com/en-us/microsoft-365/cloud-storage-partner-program/rest/files/checkfileinfo/checkfileinfo-response)。`Lock` 负责编辑前占锁，并要求冲突时返回当前锁值：[Lock](https://learn.microsoft.com/en-us/microsoft-365/cloud-storage-partner-program/rest/files/lock)。`PutFile` 以整文件二进制内容回写，并带 `X-WOPI-Editors`、`X-WOPI-ItemVersion` 等元数据：[PutFile](https://learn.microsoft.com/en-us/microsoft-365/cloud-storage-partner-program/rest/files/putfile)。此外，File ID 必须跨重命名/移动保持稳定，access token 必须绑定“单用户 + 单资源”，锁在 30 分钟不刷新时过期：[key concepts](https://learn.microsoft.com/en-us/microsoft-365/cloud-storage-partner-program/rest/concepts)。这说明微软把真正的文件权限、版本和持久化留在宿主云盘中，而不是由编辑器服务直接拥有文件。

## Document Persistence and OOXML Mapping

Word 的持久化目标仍然是 `.docx` 包和它的 WordprocessingML parts，而不是一份浏览器专用格式。Microsoft 对 WordprocessingML 的结构说明了主文档体、段落、run、text，以及 comments、settings、header、footer、footnotes、endnotes 等独立 parts 的存在：[WordprocessingML structure](https://learn.microsoft.com/en-us/office/open-xml/word/structure-of-a-wordprocessingml-document)。与之对应，Word for the web 的服务描述声明它能处理评论、页眉页脚、脚注尾注、方程式、审阅模式等复杂文档结构：[service description](https://learn.microsoft.com/en-us/office365/servicedescriptions/office-online-service-description/word-online)。另一方面，WOPI `PutFile` 仍然要求回写完整二进制文件，而不是仅传一个段落补丁：[PutFile](https://learn.microsoft.com/en-us/microsoft-365/cloud-storage-partner-program/rest/files/putfile)。Inference: 浏览器编辑态里一定存在一个中间模型，把 OOXML package 映射到更适合增量编辑和协作的内部 AST/rope/tree 结构，最终再周期性序列化回完整 docx。对于 `.doc` 等旧格式，discovery 里的 `convert`/viewer-only 路径也暗示了导入转换服务的存在：[discovery](https://learn.microsoft.com/en-us/microsoft-365/cloud-storage-partner-program/online/discovery)。

## Editor Engine Hypothesis

公开文档不描述编辑器内核，但它描述的能力足够推断内核应具备哪些抽象。Word for the web 同时支持段落样式、列表、评论、审阅模式、书签、页眉页脚、脚注尾注、墨迹、公式与文档统计：[service description](https://learn.microsoft.com/en-us/office365/servicedescriptions/office-online-service-description/word-online)。协作文档又要求实时内容更新、presence、光标追踪：[co-authoring](https://learn.microsoft.com/en-us/microsoft-365/cloud-storage-partner-program/online/scenarios/coauth)。Inference: 一个合理的内部模型至少要分成文本内容层、结构层、注释与修订层、页面/节属性层，以及选择与锚点层。命令系统不能直接依赖 `contenteditable` 的原始 DOM 变异，因为 DOM 无法稳定表达跨 part 的语义对象、修订作者身份、分页段落重排、以及评论锚点。更可行的实现是“命令 -> 语义文档树 -> 局部重布局 -> 投影到 DOM/Canvas”。

## Rendering and Pagination Pipeline

Word for the web 的用户体验不是纯滚动富文本，而是接近桌面 Word 的分页视图。公开能力里有页眉页脚、脚注尾注、阅读模式、深色模式、导航窗格、批注锚点、打印前一致性要求，这些都强烈依赖稳定的页面布局：[service description](https://learn.microsoft.com/en-us/office365/servicedescriptions/office-online-service-description/word-online)。discovery 的 action URL 还带有 `showpagestats=PERFSTATS` 这样的占位参数，说明分页统计是官方观测面的一部分：[discovery](https://learn.microsoft.com/en-us/microsoft-365/cloud-storage-partner-program/online/discovery)。Inference: 渲染链路大概率是“语义树 -> layout tree -> page boxes -> viewport virtualization”，并把选择框、协作光标、评论图钉、拼写波浪线作为覆盖层绘制。浏览器 DOM 更像最终呈现介质，而不是源真相；否则很难同时兼顾 Word 级分页、协作标记和高保真导出。

## Collaboration and Autosave Model

关于协作行为，Microsoft 给了 Word for the web 相当具体的公开数据。Word 多人编辑时，实时同步由 Microsoft 365 for the web 服务内部处理；宿主只看到周期性 `PutFile` 持久化。对 Word 来说，自动保存频率是“文档有更新时每 30 秒一次”，`PutFile` 使用“最近一次修改该文档的用户”的 access token，而权限刷新至少每 5 分钟做一次 `CheckFileInfo`：[co-authoring](https://learn.microsoft.com/en-us/microsoft-365/cloud-storage-partner-program/online/scenarios/coauth)。同时，文档也明确说协作场景里内容合并由 Microsoft 服务内部管理，而不是 WOPI host 负责。Inference: 微软内部至少有一个 session 协作服务维持在线房间、presence、光标、操作合并和 session ownership；WOPI host 只在保存点接收 full blob。也因此，clone 时应把“实时协作总线”和“最终 OOXML 序列化保存”分成两条通路。

## Feature Surface Mapping

从公开功能面反推，Word for the web 不是“桌面 Word 的全量移植”，而是“高频创作 + 协作优先”的浏览器子集。它支持样式、评论、任务分配、审阅模式、翻译、拼写语法、方程式、语音输入、脚注尾注、页眉页脚、媒体嵌入、导航窗格、书签、深色模式等：[service description](https://learn.microsoft.com/en-us/office365/servicedescriptions/office-online-service-description/word-online)。同时它不支持或受限于标题题注、引文/参考文献、Mail Merge、部分高级粘贴、内容控件新增等。这种切分揭示了实现优先级：第一优先是共享写作、评论、审阅、基础版式和 AI/Editor 辅助；第二优先才是依赖本地自动化、复杂字段、重型文献工具链的桌面特性。Inference: 如果目标是做一个“Word Online 级别”的开源替身，应该先覆盖评论、协作、段落样式、分页、批注、页眉页脚和审阅，再考虑桌面遗留特性。

## Security and Trust Boundary

安全边界同样被文档定义得很严格。所有流量必须走 SSL；首次进入编辑器必须用 `POST` 而不是 query string 传 token；WOPI 请求可通过 discovery XML 中的 `proof-key` 与 `X-WOPI-Proof`/`X-WOPI-ProofOld` 头验证其确实来自 Microsoft 365 for the web：[overview](https://learn.microsoft.com/en-us/microsoft-365/cloud-storage-partner-program/online/overview)、[proof keys](https://learn.microsoft.com/en-us/microsoft-365/cloud-storage-partner-program/online/scenarios/proofkeys)、[live discovery XML](https://onenote.officeapps.live.com/hosting/discovery)。另外，`PostMessage` 必须绑定 `PostMessageOrigin`，宿主页还要管理缓存头、防止旧 token 页面被浏览器回退重用：[host page](https://learn.microsoft.com/en-us/microsoft-365/cloud-storage-partner-program/online/hostpage)、[postmessage](https://learn.microsoft.com/en-us/microsoft-365/cloud-storage-partner-program/online/scenarios/postmessage)。Inference: 一个可复刻的系统必须把“文件授权”和“编辑器执行权限”彻底分开，编辑器服务只消费短期 token 与不可变 File ID，不直接承担账户体系主权。

## Clone Implementation Blueprint

如果要做一个可运行的“OpenWord”替代实现，我会把系统切成八块。`1)` host shell：负责文件列表、路由、品牌 UI、评论侧栏外壳和 iframe/SPA 容器。`2)` auth/token service：生成短期 file-scoped access token。`3)` WOPI-compatible file service：实现 `CheckFileInfo`、`GetFile`、`Lock`、`RefreshLock`、`Unlock`、`PutFile`、`PutRelativeFile`。`4)` package service：负责 docx 解包、OOXML part 读写、legacy import/export。`5)` collaborative session service：维护在线房间、presence、光标和操作日志。`6)` editor client：内部文档树、命令系统、选择模型、审阅/评论锚点、分页布局。`7)` render pipeline：页面虚拟化、覆盖层、拼写/批注/协作光标。`8)` background workers：拼写、语法、索引、导出和缩略图。公开证据要求我们兼容 WOPI 与 OOXML；Inference: live discovery 中 `docx` 的 `requires="cobalt"` 以及 overview 中“宿主不必实现 MS-FSSHTTP/Cobalt”的表述，暗示微软内部很可能仍有一条 Cobalt/FSSHTTP 风格的协作或差量存储管线被藏在 WOPI 边界后面：[live discovery XML](https://onenote.officeapps.live.com/hosting/discovery)、[overview](https://learn.microsoft.com/en-us/microsoft-365/cloud-storage-partner-program/online/overview)。因此开源复刻最实际的路线不是照抄微软私有协议，而是用 WOPI 兼容外壳 + 自己的 OT/CRDT session core + OOXML serializer 达到等效产品行为。
