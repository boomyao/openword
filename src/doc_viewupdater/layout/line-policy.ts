import type { LayoutLinePolicy, StaticParagraph } from "../types";

const SNIPPET_LINE_POLICY: LayoutLinePolicy = {
  name: "snippet",
  allowBreak: true,
  acceptsParagraph(_paragraph: StaticParagraph) {
    return false;
  },
};

const TABLE_LINE_POLICY: LayoutLinePolicy = {
  name: "table",
  allowBreak: false,
  acceptsParagraph(_paragraph: StaticParagraph) {
    return false;
  },
};

const TEXT_LINE_POLICY: LayoutLinePolicy = {
  name: "text",
  allowBreak: true,
  acceptsParagraph(_paragraph: StaticParagraph) {
    return true;
  },
};

const LINE_POLICIES: LayoutLinePolicy[] = [
  SNIPPET_LINE_POLICY,
  TABLE_LINE_POLICY,
  TEXT_LINE_POLICY,
];

export function makeLinePolicies(): LayoutLinePolicy[] {
  return LINE_POLICIES.map((policy) => ({ ...policy }));
}

export function resolveLinePolicy(
  paragraph: StaticParagraph,
  policies: LayoutLinePolicy[] = LINE_POLICIES,
): LayoutLinePolicy {
  return policies.find((policy) => policy.acceptsParagraph(paragraph)) ?? TEXT_LINE_POLICY;
}
