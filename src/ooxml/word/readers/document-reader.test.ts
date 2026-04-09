import { expect, test } from "bun:test";

import { createXmldomXmlParser } from "../../xml/xmldom-parser";
import { readDocumentPart } from "./document-reader";

test("readDocumentPart normalizes drawing wrap metadata from OOXML anchors", async () => {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
    <w:document
      xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"
      xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"
      xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">
      <w:body>
        <w:p>
          <w:r>
            <w:drawing>
              <wp:anchor distL="635" distR="1270" distT="1905" distB="2540">
                <wp:positionH relativeFrom="margin">
                  <wp:posOffset>6350</wp:posOffset>
                </wp:positionH>
                <wp:positionV relativeFrom="page">
                  <wp:posOffset>12700</wp:posOffset>
                </wp:positionV>
                <wp:extent cx="914400" cy="1828800"/>
                <wp:effectExtent l="635" t="1270" r="1905" b="2540"/>
                <wp:wrapTight wrapText="largest">
                  <wp:wrapPolygon edited="0">
                    <wp:start x="0" y="0"/>
                    <wp:lineTo x="21600" y="0"/>
                    <wp:lineTo x="21600" y="21600"/>
                    <wp:lineTo x="0" y="21600"/>
                    <wp:lineTo x="0" y="0"/>
                  </wp:wrapPolygon>
                </wp:wrapTight>
                <wp:docPr id="1" name="Shape 1"/>
                <a:graphic>
                  <a:graphicData>
                    <wps:wsp xmlns:wps="http://schemas.microsoft.com/office/word/2010/wordprocessingShape">
                      <wps:spPr>
                        <a:custGeom>
                          <a:pathLst>
                            <a:path w="43200" h="10800"/>
                          </a:pathLst>
                        </a:custGeom>
                      </wps:spPr>
                    </wps:wsp>
                  </a:graphicData>
                </a:graphic>
              </wp:anchor>
            </w:drawing>
          </w:r>
        </w:p>
      </w:body>
    </w:document>`;

  const xmlParser = await createXmldomXmlParser();
  const part = readDocumentPart(xml, {
    sourcePart: "/word/document.xml",
    xmlParser,
  });

  const paragraph = part.sections[0]?.blocks[0];
  expect(paragraph?.kind).toBe("paragraph");
  const drawing = paragraph?.kind === "paragraph" ? paragraph.runs[0]?.drawing : undefined;

  expect(drawing).toMatchObject({
    type: "anchor",
    name: "Shape 1",
    extentCx: 914400,
    extentCy: 1828800,
    wrapType: "tight",
    wrapSide: "largest",
    positionH: { relativeFrom: "margin", offset: 6350 },
    positionV: { relativeFrom: "page", offset: 12700 },
    geometryCoordWidth: 43200,
    geometryCoordHeight: 10800,
    effectExtent: { left: 635, right: 1905, top: 1270, bottom: 2540 },
    wrapPolygonPoints: [
      { x: 0, y: 0 },
      { x: 21600, y: 0 },
      { x: 21600, y: 21600 },
      { x: 0, y: 21600 },
      { x: 0, y: 0 },
    ],
    wrapDistanceLeft: 635,
    wrapDistanceRight: 1270,
    wrapDistanceTop: 1905,
    wrapDistanceBottom: 2540,
  });
});
