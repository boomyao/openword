# Phase 2 Corpus

这批样本是第二轮公开中文 `docx` 语料，补充了 `phase1` 里较少覆盖的合同模板、简历、论文格式、通知、申报书、法院表单和证明模板。

## 当前规模

- 10 份公开中文 `docx`
- 覆盖政府、高校、法院公开附件
- 全部通过 `curl -L -o` 下载
- 全部通过 `file` 校验，识别为 `Microsoft Word 2007+`
- 全部通过 `bun tools/dump-page-layout.ts` 解析校验

## 样本清单

| 文件名 | 类型 | 来源 | 原题/说明 | `dump-page-layout` |
| --- | --- | --- | --- | --- |
| `corpus-gov-006-intermediary-service-contract-template.docx` | 合同模板 | [东莞市市场监督管理局公开附件](https://dgamr.dg.gov.cn/attachment/0/346/346250/3207996.docx) | `东莞市中介服务合同示范文本` | `Total pages: 9` |
| `corpus-gov-007-hazardous-chemical-sales-contract-template.docx` | 合同模板 | [东莞市市场监督管理局公开附件](https://dgamr.dg.gov.cn/attachment/0/346/346247/3207996.docx) | `危险化学品生产经营企业自建网站销售合同` | `Total pages: 18` |
| `corpus-gov-008-energy-retrofit-procurement-template.docx` | 采购/合同模板 | [深圳市政府采购中心通知页附件](https://www.sz.gov.cn/attachment/0/404/404486/6602847.docx) | `深圳市公共机构合同能源管理综合节能改造采购模板` | `Total pages: 52` |
| `corpus-edu-007-personal-resume-template.docx` | 简历模板 | [中国地质大学（北京）公开附件](https://gjhzc.cugb.edu.cn/upload/resources/file/2023/05/12/222001.docx) | `个人简历` 模板 | `Total pages: 1` |
| `corpus-edu-008-thesis-format-requirements.docx` | 论文格式 | [长江师范学院土木建筑工程学院下载页附件](https://tumu.yznu.edu.cn/_upload/article/files/e3/30/7443610b4584bd527b4085dc6918/89808e5b-cc62-4095-8e32-e04a449f8d7b.docx) | `土木建筑工程学院毕业设计（论文）格式要求` | `Total pages: 1` |
| `corpus-gov-009-copyright-evidence-review-notice.docx` | 通知 | [国家版权局通知页附件](https://www.dxzc.gov.cn/jc_dxq/uploadfiles/202411/2024113014565026253.docx) | `国家版权局关于进一步做好著作权行政执法证据审查和认定工作的通知` | `Total pages: 3` |
| `corpus-court-002-creditor-claim-form.docx` | 法院表单 | [深圳破产法庭公开公告附件](https://pccz.court.gov.cn/filedownloads/pcglr/202503/7176AC0706E5CD61C677E716134E767F/B9586FEBB4F00340D9108B70790A0BA2/b5fab3621cbb9b76b35ef89e20a07695?fn=%E3%80%903-2%E3%80%91%E5%80%BA%E6%9D%83%E7%94%B3%E6%8A%A5%E4%B9%A6.docx) | `【3-2】债权申报书` | `Total pages: 1` |
| `corpus-gov-010-population-census-project-application.docx` | 申报书 | [福州市统计局公告页附件](https://tjj.fuzhou.gov.cn/zwgk/wjtz/202110/P020211009333131126646.docx) | `福州市第七次全国人口普查课题申请书` | `Total pages: 7` |
| `corpus-gov-011-talent-subsidy-application-form.docx` | 申报表 | [如皋市人力资源和社会保障局公告页附件](https://www.rugao.gov.cn/rgsrsj/upload/173e510d-4455-4283-9225-ff0404cb1718.docx) | `2025年如皋市企业人才生活津贴申报表` | `Total pages: 3` |
| `corpus-edu-009-party-member-identity-certificate-template.docx` | 证明模板 | [曲阜师范大学公开附件](https://www.qjnu.edu.cn/upload/files/2021/5/21172836671.docx) | `党员身份证明` 模板 | `Total pages: 1` |

## 校验说明

- 下载命令统一使用 `curl -fL -A 'Mozilla/5.0' -o`
- `file corpus/phase2/*.docx` 均识别为 `Microsoft Word 2007+`
- `bun tools/dump-page-layout.ts corpus/phase2/<file>` 全部返回成功并输出页数

## 覆盖补充

- 合同模板：3 份
- 简历模板：1 份
- 论文格式：1 份
- 通知/申报类：3 份
- 法院表单：1 份
- 证明模板：1 份
