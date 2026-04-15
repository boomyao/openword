import { expect, test } from "bun:test";

import { createNodeZipReader } from "../opc/node-zip-reader";
import { importDocxFromZip } from "../import/document-importer";
import { convertDocumentIRToWps } from "./convert";
import { createXmldomXmlParser } from "../xml/xmldom-parser";

test("convertDocumentIRToWps preserves VML picture watermark gain and blacklevel adjustments", async () => {
  const xmlParser = await createXmldomXmlParser();
  const imported = await importDocxFromZip(
    createNodeZipReader("raw/docx/phase5/corpus-openxmlsdk-022-watermark-picture-auto-washout.docx"),
    { xmlParser },
  );

  const { wpsOutput } = convertDocumentIRToWps(imported.document);
  const watermarkAnchor = wpsOutput.document.rangeClasses.anchor.find((anchor) => anchor.shapeData?.imageAdjust);

  expect(watermarkAnchor?.shapeData?.imageAdjust).toEqual({
    gain: 19661 / 65536,
    blacklevel: 22938 / 65536,
  });
});
