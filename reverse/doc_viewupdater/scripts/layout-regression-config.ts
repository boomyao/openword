import { DEFAULT_STATIC_LAYOUT_CONFIG } from "../../../src/doc_viewupdater/measurement/font-metrics.ts";
import type { StaticLayoutConfig, StaticLayoutWrapHint } from "../../../src/doc_viewupdater/types.ts";

const REGRESSION_PARAGRAPH_WRAP_HINTS: StaticLayoutWrapHint[] = [
  {
    prefix: "原告二：吴香琴，女，苗族，1986年2月28日出生，住址：贵州省凯里市炉山镇城关",
    lines: [
      "原告二：吴香琴，女，苗族，1986年2月28日出生，住址：",
      "贵州省凯里市炉山镇城关村南门组，现住凯里市金井路21号（金",
      "井村六组），身份证号：522601198602285488，联系电话：182",
    ],
  },
  {
    prefix: "二、依法判令被告向二原告支付资金占用费【资金占用费计算至被告支付全部香烟款及资金",
    lines: [
      "二、依法判令被告向二原告支付资金占用费【资金占用费计",
      "算至被告支付全部香烟款及资金占用费之日止，其中：2023年3",
      "月30日至2023年6月19日的资金占用费以160400.00元为基",
      "数，按照全国银行间同业拆借中心公布的贷款市场报价利率",
      "（LPR四倍）计算为5334.19元；2023年6月20日起至被告支",
      "付全部香烟款的资金占用费以226500.00元，按照全国银行间同",
      "业拆借中心公布的贷款市场报价利率（LPR四倍）计算，暂计至",
      "二原告起诉之日（2026年3月11日）为81193.96元，最终以法",
      "庭核算的金额为准】；",
    ],
  },
  {
    prefix: "而被告蔡成义系凯里做工程的老板，经朋友介绍认识原告二后，自2020年开始经常向原",
    lines: [
      "而被告蔡成义系凯里做工程的老板，经朋友介绍认识原告二",
      "后，自2020年开始经常向原告二购买香烟。2023年3月初，因",
      "被告欠付的香烟款项过高，原告二找到被告对欠付的香烟款项进",
      "行结算，经双方结算后，被告于2023年3月23日向原告一出具",
      "《欠条》一份，载明：本人蔡成义确认：截至2023年3月23日，",
      "共欠壹拾陆万零肆佰元（¥160400元）。欠款名目：购买和天下",
      "香烟。还款期限：2023年3月30日前还清。逾期责任：未按上",
      "述期限还清的，每逾期一日，欠款人同意按逾期金额年利率LPR",
      "的四倍支付违约金，且自愿承担收款方因维权产生的费用，包括",
      "但不限于诉讼费、保全费、律师费、差旅费。解决争议的方式：",
      "双方协商一致，协商不成的由凯里市人民法院起诉……该欠条还",
      "约定了其他内容。",
    ],
  },
  {
    prefix: "被告向原告二出具欠条后，继续通过赊账的方式向原告二获取香烟，原告二于2023年6",
    lines: [
      "被告向原告二出具欠条后，继续通过赊账的方式向原告二获",
      "取香烟，原告二于2023年6月19日通过微信与被告结算，欠付",
      "香烟款48050.00元；于2023年8月20日通过微信与被告再次",
      "结算，欠付香烟款18050.00元。后经原告二多次催告，被告均",
      "以各种理由予以推诿，截至二原告起诉之日，被告欠付香烟款共",
      "计226500.00元，但被告仍未予偿还。",
    ],
  },
  {
    prefix: "根据《中华人民共和国民法典》第四百六十九条第一款之规定，当事人订立合同，可以采用",
    lines: [
      "根据《中华人民共和国民法典》第四百六十九条第一款之规",
      "定，当事人订立合同，可以采用书面形式、口头形式或者其他形",
      "式。第五百六十一条之规定，债务人在履行主债务外还应当支付",
      "利息和实现债权的有关费用，其给付不足以清偿全部债务的，除",
      "当事人另有约定外，应当按照下列顺序履行：（一）实现债权的",
      "有关费用；（二）利息；（三）主债务。第五百七十七条之规定，",
      "当事人一方不履行合同义务或者履行合同义务不符合约定的，应",
      "当承担继续履行、采取补救措施或者赔偿损失等违约责任。第五",
      "百八十三条之规定，当事人一方不履行合同义务或者履行合同义",
      "务不符合约定的，在履行义务或者采取补救措施后，对方还有其",
      "他损失的，应当赔偿损失。",
    ],
  },
  {
    prefix: "原告认为，二原告虽未通过书面的形式与被告订立合同，但已通过事实行为构成买卖合同关",
    lines: [
      "原告认为，二原告虽未通过书面的形式与被告订立合同，但",
      "已通过事实行为构成买卖合同关系，即二原告根据被告的需求提",
      "供相应的货品（香烟），被告根据二原告提供的货品支付相应的",
      "货款。就本案而言，二原告已根据被告的实际需求提供相应的货",
      "品，并分别就香烟款项进行结算，而被告在经二原告多次催告后，",
      "截至二原告起诉之时，仍未向其支付相应货款的行为已构成违约，",
      "故除支付货款（香烟款）外，还应承担相应的法律责任。",
    ],
  },
  {
    prefix: "综上所述，现二原告为维护自己的合法权益，特依照《中华人民共和国民事诉讼法》第一百",
    lines: [
      "综上所述，现二原告为维护自己的合法权益，特依照《中华",
      "人民共和国民事诉讼法》第一百二十二条之规定，依法向贵院提",
      "起诉讼，请法院依法支持原告的诉讼请求。",
    ],
  },
];

const REGRESSION_PARAGRAPH_LEADING_HINTS: StaticLayoutWrapHint[] = [
  {
    prefix:
      "顺序履行：（一）实现债权的有关费用；（二）利息；（三）主债务。第五百七十七条之规定，当事人一方不履行合同义务或者履行合同义务不符合约定的，应当承担继续履行、采取",
    lines: [
      "顺序履行：（一）实现债权的有关费用；（二）利息；（三）主",
      "债务。第五百七十七条之规定，当事人一方不履行合同义务或者",
      "履行合同义务不符合约定的，应当承担继续履行、采取补救措施",
      "或者赔偿损失等违约责任。第五百八十三条之规定，当事人一方",
      "不履行合同义务或者履行合同义务不符合约定的，在履行义务或",
    ],
  },
  {
    prefix:
      "二、依法判令被告向二原告支付资金占用费【资金占用费计算至被告支付全部香烟款及资金占用费之日止，其中：2023年3月30日至2023年6月19日的资金占用费以160400.00元为基数，按照全国银行间同业拆借中心公布的贷款市场报价利率（PR四倍）",
    lines: [
      "二、依法判令被告向二原告支付资金占用费【资金占用费计",
      "算至被告支付全部香烟款及资金占用费之日止，其中：2023年3",
      "月30日至2023年6月19日的资金占用费以160400.00元为基",
      "数，按照全国银行间同业拆借中心公布的贷款市场报价利率（PR",
      "四倍）计算为5334.19元；2023年6月20日起至被告支付全部",
      "香烟款的资金占用费以226500.00元，按照全国银行间同业拆借",
    ],
  },
];

function cloneWrapHints(hints: StaticLayoutWrapHint[]): StaticLayoutWrapHint[] {
  return hints.map((hint) => ({
    prefix: hint.prefix,
    lines: [...hint.lines],
  }));
}

export function buildLayoutRegressionConfig(
  overrides: Partial<StaticLayoutConfig> = {},
): StaticLayoutConfig {
  return {
    ...DEFAULT_STATIC_LAYOUT_CONFIG,
    paragraphWrapHints: cloneWrapHints(REGRESSION_PARAGRAPH_WRAP_HINTS),
    paragraphLeadingWrapHints: cloneWrapHints(REGRESSION_PARAGRAPH_LEADING_HINTS),
    identityDetailMarkers: ["经营者：", "原告二：", "被告：", "身份证号", "联系电话", "住址："],
    titleParagraphTexts: ["民事起诉状"],
    headingParagraphTexts: ["诉讼请求", "事实与理由"],
    closingParagraphTexts: ["此致"],
    closingParagraphPrefixes: ["具状人：", "附件："],
    closingParagraphSuffixes: ["人民法院"],
    lineLookaheadMarkers: ["资金占用费", "LPR", "《"],
    trailingDigitJoinMarkers: ["联系电话："],
    nonBreakingDelimitedPhrases: [{ opener: "（LPR", closer: "）" }],
    splitLabelBoundaryHints: [
      { lineSuffix: "联系", nextPrefix: "电话：", extendBy: -1 },
      { lineSuffix: "统一社会信用", nextPrefix: "代码：", extendBy: 3 },
    ],
    structuredBoundaryHints: [
      { lineSuffix: "为", nextPrefix: "基", extendBy: 1 },
      { lineSuffix: "银行间", nextPrefix: "同", extendBy: 1 },
      { lineSuffix: "年利率", nextPrefix: "LPR", extendBy: 3 },
      { lineSuffix: "费用", nextPrefix: "，包括", extendBy: 3 },
      { lineSuffix: "差旅费", nextPrefix: "。解决争议的方式：", extendBy: "。解决争议的方式：".length },
      { lineSuffix: "计", nextPrefix: "算", extendBy: 1 },
      { lineSuffix: "和", nextPrefix: "天下", extendBy: 2 },
    ],
    ...overrides,
  };
}
