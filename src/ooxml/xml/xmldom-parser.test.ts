import { expect, test } from "bun:test";

import { createXmldomXmlParser } from "./xmldom-parser";

function findFirstChild(node: { localName: string; children: { localName: string; children: unknown[] }[] }, localName: string) {
  return node.children.find((child) => child.localName === localName);
}

test("xmldom parser recovers from malformed OOXML math fragments", async () => {
  const parser = await createXmldomXmlParser();
  const xml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math">
  <w:body>
    <w:p>
      <m:oMath>
        <m:r><m:t xml:space="preserve">+</m:t></m:r>
        <m:r><m:t xml:space="preserve">a</m:sPre></m:r>
      </m:oMath>
      <w:r><w:t>tail</w:t></w:r>
    </w:p>
  </w:body>
</w:document>`;

  const root = parser(xml);
  expect(root.localName).toBe("document");

  const body = findFirstChild(root, "body");
  expect(body).toBeDefined();

  const paragraph = body && findFirstChild(body, "p");
  expect(paragraph).toBeDefined();
  expect(paragraph?.children.some((child) => child.localName === "oMath")).toBe(false);
  expect(paragraph?.text).toContain("tail");
});
