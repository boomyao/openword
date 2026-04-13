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

test("readDocumentPart preserves drawing alignment, z-order, and in-cell anchor flags", async () => {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
    <w:document
      xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"
      xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"
      xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">
      <w:body>
        <w:p>
          <w:r>
            <w:drawing>
              <wp:anchor relativeHeight="17" allowOverlap="0" layoutInCell="0">
                <wp:positionH relativeFrom="margin">
                  <wp:align>center</wp:align>
                </wp:positionH>
                <wp:positionV relativeFrom="page">
                  <wp:align>bottom</wp:align>
                </wp:positionV>
                <wp:extent cx="914400" cy="1828800"/>
                <wp:wrapSquare wrapText="bothSides"/>
                <wp:docPr id="2" name="Aligned Shape"/>
                <a:graphic>
                  <a:graphicData>
                    <wps:wsp xmlns:wps="http://schemas.microsoft.com/office/word/2010/wordprocessingShape"/>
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
    name: "Aligned Shape",
    wrapType: "square",
    wrapSide: "bothSides",
    positionH: { relativeFrom: "margin", align: "center" },
    positionV: { relativeFrom: "page", align: "bottom" },
    relativeHeight: 17,
    allowOverlap: false,
    layoutInCell: false,
  });
});

test("readDocumentPart preserves w:sym metadata for symbol-font rendering", async () => {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
    <w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
      <w:body>
        <w:p>
          <w:r>
            <w:sym w:font="Wingdings" w:char="F0A3"/>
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
  const run = paragraph?.kind === "paragraph" ? paragraph.runs[0] : undefined;

  expect(run?.text).toBe(String.fromCodePoint(0xF0A3));
  expect(run?.properties).toMatchObject({
    symbolFontName: "Wingdings",
    symbolChar: "F0A3",
    fontAscii: "Wingdings",
    fontHAnsi: "Wingdings",
    fontEastAsia: "Wingdings",
  });
});

test("readDocumentPart synthesizes visible fallback text for OMML runs", async () => {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
    <w:document
      xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"
      xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math">
      <w:body>
        <w:p>
          <m:oMath>
            <m:r><m:t>x</m:t></m:r>
            <m:r><m:t>+</m:t></m:r>
            <m:sSup>
              <m:e><m:r><m:t>y</m:t></m:r></m:e>
              <m:sup><m:r><m:t>2</m:t></m:r></m:sup>
            </m:sSup>
          </m:oMath>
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
  const run = paragraph?.kind === "paragraph" ? paragraph.runs[0] : undefined;

  expect(run?.math).toBeDefined();
  expect(run?.text).toBe("[Equation: x + y 2]");
  expect(paragraph?.kind === "paragraph" ? paragraph.text : undefined).toBe("[Equation: x + y 2]");
});

test("readDocumentPart preserves legacy checkbox form field metadata from fldChar ffData", async () => {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
    <w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
      <w:body>
        <w:p>
          <w:r>
            <w:fldChar w:fldCharType="begin">
              <w:ffData>
                <w:name w:val="Check1"/>
                <w:enabled/>
                <w:checkBox>
                  <w:sizeAuto/>
                  <w:default w:val="1"/>
                  <w:checked w:val="0"/>
                </w:checkBox>
              </w:ffData>
            </w:fldChar>
          </w:r>
          <w:r><w:instrText xml:space="preserve"> FORMCHECKBOX </w:instrText></w:r>
          <w:r><w:fldChar w:fldCharType="separate"/></w:r>
          <w:r><w:t>☒</w:t></w:r>
          <w:r><w:fldChar w:fldCharType="end"/></w:r>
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
  const beginRun = paragraph?.kind === "paragraph" ? paragraph.runs[0] : undefined;

  expect(beginRun?.fieldCharType).toBe("begin");
  expect(beginRun?.formFieldData).toEqual({
    type: "checkbox",
    autoSize: true,
    defaultCheck: true,
    checked: false,
  });
});

test("readDocumentPart preserves paragraph-mark run properties from pPr/rPr", async () => {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
    <w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
      <w:body>
        <w:p>
          <w:pPr>
            <w:rPr>
              <w:rFonts w:ascii="宋体" w:hAnsi="宋体" w:cs="宋体"/>
              <w:sz w:val="52"/>
            </w:rPr>
          </w:pPr>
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
  expect(paragraph?.kind === "paragraph" ? paragraph.properties.paraMarkRunProperties : undefined).toMatchObject({
    fontAscii: "宋体",
    fontHAnsi: "宋体",
    fontCs: "宋体",
    fontSizeHalfPoint: 52,
  });
});

test("readDocumentPart defaults page borders to measure from text when offsetFrom is omitted", async () => {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
    <w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
      <w:body>
        <w:p>
          <w:r><w:t>Bordered</w:t></w:r>
          <w:pPr>
            <w:sectPr>
              <w:pgBorders>
                <w:top w:val="single" w:sz="8" w:space="24" w:color="000000"/>
              </w:pgBorders>
            </w:sectPr>
          </w:pPr>
        </w:p>
      </w:body>
    </w:document>`;

  const xmlParser = await createXmldomXmlParser();
  const part = readDocumentPart(xml, {
    sourcePart: "/word/document.xml",
    xmlParser,
  });

  expect(part.sections[0]?.properties.pageBorders).toMatchObject({
    offsetFrom: 1,
    top: { type: "single", size: 8, space: 24, color: "000000" },
  });
});

test("readDocumentPart preserves table cell diagonal borders", async () => {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
    <w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
      <w:body>
        <w:tbl>
          <w:tr>
            <w:tc>
              <w:tcPr>
                <w:tcBorders>
                  <w:tl2br w:val="single" w:sz="8" w:color="112233"/>
                  <w:tr2bl w:val="double" w:sz="12" w:color="445566"/>
                </w:tcBorders>
              </w:tcPr>
              <w:p/>
            </w:tc>
          </w:tr>
        </w:tbl>
      </w:body>
    </w:document>`;

  const xmlParser = await createXmldomXmlParser();
  const part = readDocumentPart(xml, {
    sourcePart: "/word/document.xml",
    xmlParser,
  });

  const table = part.sections[0]?.blocks[0];
  expect(table?.kind).toBe("table");
  expect(table?.kind === "table" ? table.rows[0]?.cells[0]?.properties : undefined).toMatchObject({
    borderTl2Br: { type: "single", size: 8, color: "112233" },
    borderTr2Bl: { type: "double", size: 12, color: "445566" },
  });
});

test("readDocumentPart preserves positioned table metadata from w:tblpPr", async () => {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
    <w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
      <w:body>
        <w:tbl>
          <w:tblPr>
            <w:tblpPr
              w:tblpX="-120"
              w:tblpY="822"
              w:tblpXSpec="center"
              w:tblpYSpec="top"
              w:horzAnchor="margin"
              w:vertAnchor="page"
              w:leftFromText="180"
              w:rightFromText="240"
              w:topFromText="60"
              w:bottomFromText="120"/>
          </w:tblPr>
          <w:tr>
            <w:tc><w:p/></w:tc>
          </w:tr>
        </w:tbl>
      </w:body>
    </w:document>`;

  const xmlParser = await createXmldomXmlParser();
  const part = readDocumentPart(xml, {
    sourcePart: "/word/document.xml",
    xmlParser,
  });

  const table = part.sections[0]?.blocks[0];
  expect(table?.kind).toBe("table");
  expect(table?.kind === "table" ? table.properties?.positioning : undefined).toEqual({
    tblpXTwip: -120,
    tblpYTwip: 822,
    tblpXSpec: "center",
    tblpYSpec: "top",
    horzAnchor: "margin",
    vertAnchor: "page",
    leftFromTextTwip: 180,
    rightFromTextTwip: 240,
    topFromTextTwip: 60,
    bottomFromTextTwip: 120,
  });
});

test("readDocumentPart preserves drawing crop rectangles and textbox auto-fit", async () => {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
    <w:document
      xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"
      xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"
      xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"
      xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"
      xmlns:wps="http://schemas.microsoft.com/office/word/2010/wordprocessingShape">
      <w:body>
        <w:p>
          <w:r>
            <w:drawing>
              <wp:inline>
                <wp:extent cx="914400" cy="457200"/>
                <a:graphic>
                  <a:graphicData>
                    <wps:wsp>
                      <wps:bodyPr lIns="1000" tIns="2000" rIns="3000" bIns="4000" wrap="none">
                        <a:spAutoFit/>
                      </wps:bodyPr>
                      <wps:spPr/>
                      <a:blipFill>
                        <a:blip r:embed="rId5"/>
                        <a:srcRect l="10000" t="5000" r="15000" b="20000"/>
                      </a:blipFill>
                    </wps:wsp>
                  </a:graphicData>
                </a:graphic>
              </wp:inline>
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
    relationshipId: "rId5",
    cropRect: { l: 10000, t: 5000, r: 15000, b: 20000 },
    textboxBodyProperties: {
      paddingLeftEmu: 1000,
      paddingTopEmu: 2000,
      paddingRightEmu: 3000,
      paddingBottomEmu: 4000,
      wrap: "none",
      autoFit: "spAutoFit",
    },
  });
});

test("readDocumentPart preserves DrawingML effects on WordprocessingShape anchors", async () => {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
    <w:document
      xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"
      xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"
      xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"
      xmlns:wps="http://schemas.microsoft.com/office/word/2010/wordprocessingShape">
      <w:body>
        <w:p>
          <w:r>
            <w:drawing>
              <wp:anchor>
                <wp:extent cx="914400" cy="457200"/>
                <wp:docPr id="3" name="Effect Shape"/>
                <a:graphic>
                  <a:graphicData>
                    <wps:wsp>
                      <wps:spPr>
                        <a:prstGeom prst="roundRect"/>
                        <a:effectLst>
                          <a:outerShdw blurRad="12700" dist="3810" dir="5400000">
                            <a:srgbClr val="445566">
                              <a:alpha val="30000"/>
                            </a:srgbClr>
                          </a:outerShdw>
                          <a:glow rad="9525">
                            <a:srgbClr val="112233">
                              <a:alpha val="40000"/>
                            </a:srgbClr>
                          </a:glow>
                          <a:softEdge rad="6350"/>
                          <a:reflection blurRad="3175" dist="2540" stA="50000" endA="10000" endPos="60000" sy="80000"/>
                        </a:effectLst>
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

  expect(drawing?.presetGeometry).toBe("roundRect");
  expect(drawing?.shapeShadow).toMatchObject({
    blurRadEmu: 12700,
    distEmu: 3810,
    dir: 5400000,
    color: "#4455664d",
    alpha: 0.3,
  });
  expect(drawing?.shapeGlow).toMatchObject({
    radiusEmu: 9525,
    color: "#112233",
  });
  expect(drawing?.shapeGlow?.alpha).toBeCloseTo(0.4, 4);
  expect(drawing?.shapeSoftEdge).toMatchObject({
    radiusEmu: 6350,
  });
  expect(drawing?.shapeReflection).toMatchObject({
    blurRadEmu: 3175,
    distEmu: 2540,
    startAlpha: 0.5,
    endAlpha: 0.1,
    endPos: 0.6,
    scaleY: 0.8,
  });
});

test("readDocumentPart preserves DrawingML effects on picture runs", async () => {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
    <w:document
      xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"
      xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"
      xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"
      xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"
      xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture">
      <w:body>
        <w:p>
          <w:r>
            <w:drawing>
              <wp:inline>
                <wp:extent cx="914400" cy="457200"/>
                <wp:docPr id="4" name="Effect Picture"/>
                <a:graphic>
                  <a:graphicData>
                    <pic:pic>
                      <pic:blipFill>
                        <a:blip r:embed="rId8"/>
                      </pic:blipFill>
                      <pic:spPr>
                        <a:prstGeom prst="ellipse"/>
                        <a:effectLst>
                          <a:glow rad="12700">
                            <a:srgbClr val="AA3300">
                              <a:alpha val="25000"/>
                            </a:srgbClr>
                          </a:glow>
                          <a:softEdge rad="5080"/>
                          <a:reflection blurRad="2540" dist="1270" stA="35000" endA="0" endPos="55000"/>
                        </a:effectLst>
                      </pic:spPr>
                    </pic:pic>
                  </a:graphicData>
                </a:graphic>
              </wp:inline>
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

  expect(drawing?.relationshipId).toBe("rId8");
  expect(drawing?.presetGeometry).toBe("ellipse");
  expect(drawing?.shapeGlow).toMatchObject({
    radiusEmu: 12700,
    color: "#aa3300",
  });
  expect(drawing?.shapeGlow?.alpha).toBeCloseTo(0.25098, 5);
  expect(drawing?.shapeSoftEdge).toMatchObject({
    radiusEmu: 5080,
  });
  expect(drawing?.shapeReflection).toMatchObject({
    blurRadEmu: 2540,
    distEmu: 1270,
    startAlpha: 0.35,
    endAlpha: 0,
    endPos: 0.55,
  });
});

test("readDocumentPart preserves paragraph shading fill, foreground color, and texture", async () => {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
    <w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
      <w:body>
        <w:p>
          <w:pPr>
            <w:shd w:val="pct20" w:fill="112233" w:color="ABCDEF"/>
          </w:pPr>
          <w:r><w:t>A</w:t></w:r>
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
  expect(paragraph?.kind === "paragraph" ? paragraph.properties : undefined).toMatchObject({
    shading: "112233",
    shadingForeColor: "ABCDEF",
    shadingVal: "pct20",
  });
});

test("readDocumentPart preserves section-level docGrid and layout properties", async () => {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
    <w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
      <w:body>
        <w:p>
          <w:r><w:t>First section</w:t></w:r>
          <w:pPr>
            <w:sectPr>
              <w:type w:val="continuous"/>
              <w:pgSz w:w="11906" w:h="16838"/>
              <w:pgMar w:top="1440" w:right="1800" w:bottom="1440" w:left="1800" w:gutter="120"/>
              <w:cols w:num="2" w:space="425"/>
              <w:docGrid w:type="lines" w:linePitch="312" w:charSpace="0"/>
            </w:sectPr>
          </w:pPr>
        </w:p>
      </w:body>
    </w:document>`;

  const xmlParser = await createXmldomXmlParser();
  const part = readDocumentPart(xml, {
    sourcePart: "/word/document.xml",
    xmlParser,
  });

  expect(part.sections).toHaveLength(1);
  expect(part.sections[0]?.properties).toMatchObject({
    sectionType: "continuous",
    pageWidthTwip: 11906,
    pageHeightTwip: 16838,
    marginTopTwip: 1440,
    marginRightTwip: 1800,
    marginBottomTwip: 1440,
    marginLeftTwip: 1800,
    gutterTwip: 120,
    columns: {
      count: 2,
      spaceTwip: 425,
      equalWidth: true,
      separator: false,
    },
    docGrid: {
      type: "lines",
      linePitch: 312,
      charSpace: 0,
    },
  });
});

test("readDocumentPart converts strict measurement values to twips", async () => {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
    <w:document xmlns:w="http://purl.oclc.org/ooxml/wordprocessingml/main">
      <w:body>
        <w:p>
          <w:pPr>
            <w:spacing w:before="8pt" w:line="12.95pt" w:lineRule="auto"/>
            <w:ind w:start="36pt" w:hanging="18pt"/>
          </w:pPr>
          <w:r><w:t>Strict units</w:t></w:r>
        </w:p>
        <w:sectPr>
          <w:pgSz w:w="419.60pt" w:h="297.70pt" w:orient="landscape"/>
          <w:pgMar w:top="72pt" w:right="72pt" w:bottom="72pt" w:left="72pt" w:header="35.45pt" w:footer="35.45pt" w:gutter="0pt"/>
          <w:cols w:num="2" w:space="35.40pt"/>
        </w:sectPr>
      </w:body>
    </w:document>`;

  const xmlParser = await createXmldomXmlParser();
  const part = readDocumentPart(xml, {
    sourcePart: "/word/document.xml",
    xmlParser,
  });

  const paragraph = part.sections[0]?.blocks[0];
  expect(paragraph?.kind).toBe("paragraph");
  expect(paragraph?.kind === "paragraph" ? paragraph.properties : undefined).toMatchObject({
    spacingBeforeTwip: 160,
    spacingLineTwip: 259,
    spacingLineRule: "auto",
    indentLeftTwip: 720,
    indentFirstLineTwip: -360,
  });
  expect(part.sections[0]?.properties).toMatchObject({
    pageWidthTwip: 8392,
    pageHeightTwip: 5954,
    orientation: "landscape",
    marginTopTwip: 1440,
    marginRightTwip: 1440,
    marginBottomTwip: 1440,
    marginLeftTwip: 1440,
    headerDistanceTwip: 709,
    footerDistanceTwip: 709,
    columns: {
      count: 2,
      spaceTwip: 708,
    },
  });
});

test("readDocumentPart imports VML line shapes from w:pict", async () => {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
    <w:document
      xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"
      xmlns:v="urn:schemas-microsoft-com:vml"
      xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
      <w:body>
        <w:p>
          <w:r>
            <w:pict>
              <v:line
                style="position:absolute;margin-left:18pt;margin-top:9pt;width:72pt;height:36pt"
                filled="f"
                strokecolor="#336699"
                strokeweight="1.5pt"/>
            </w:pict>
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
    extentCx: 914400,
    extentCy: 457200,
    presetGeometry: "line",
    positionH: { relativeFrom: "column", offset: 228600 },
    positionV: { relativeFrom: "paragraph", offset: 114300 },
    shapeOutline: {
      color: "#336699",
      widthEmu: 19050,
    },
    shapeFill: { type: "none" },
  });
});

test("readDocumentPart keeps top-level wp anchor offsets when wsp transform offsets are present", async () => {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
    <w:document
      xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"
      xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"
      xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"
      xmlns:wps="http://schemas.microsoft.com/office/word/2010/wordprocessingShape">
      <w:body>
        <w:p>
          <w:r>
            <w:drawing>
              <wp:anchor distT="0" distB="0" distL="0" distR="0" simplePos="0" relativeHeight="0" behindDoc="0" locked="0" layoutInCell="1" allowOverlap="1">
                <wp:simplePos x="0" y="0"/>
                <wp:positionH relativeFrom="column"><wp:posOffset>875665</wp:posOffset></wp:positionH>
                <wp:positionV relativeFrom="paragraph"><wp:posOffset>-380365</wp:posOffset></wp:positionV>
                <wp:extent cx="4032250" cy="914400"/>
                <wp:wrapNone/>
                <wp:docPr id="9" name="文本框 9"/>
                <a:graphic>
                  <a:graphicData uri="http://schemas.microsoft.com/office/word/2010/wordprocessingShape">
                    <wps:wsp>
                      <wps:cNvSpPr txBox="1"/>
                      <wps:spPr>
                        <a:xfrm>
                          <a:off x="1317625" y="563245"/>
                          <a:ext cx="4032250" cy="914400"/>
                        </a:xfrm>
                        <a:prstGeom prst="rect"><a:avLst/></a:prstGeom>
                      </wps:spPr>
                      <wps:txbx>
                        <w:txbxContent>
                          <w:p>
                            <w:r><w:t>Box</w:t></w:r>
                          </w:p>
                        </w:txbxContent>
                      </wps:txbx>
                      <wps:bodyPr wrap="square"/>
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
    name: "文本框 9",
    positionH: { relativeFrom: "column", offset: 875665 },
    positionV: { relativeFrom: "paragraph", offset: -380365 },
    extentCx: 4032250,
    extentCy: 914400,
  });
});

test("readDocumentPart reuses the VML fallback inside w:object for embedded object previews", async () => {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
    <w:document
      xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"
      xmlns:v="urn:schemas-microsoft-com:vml"
      xmlns:o="urn:schemas-microsoft-com:office:office"
      xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
      <w:body>
        <w:p>
          <w:r>
            <w:object>
              <v:shape style="position:absolute;margin-left:12pt;margin-top:6pt;width:48pt;height:24pt">
                <v:imagedata r:id="rId5"/>
                <o:OLEObject ProgID="Package"/>
              </v:shape>
            </w:object>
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
    relationshipId: "rId5",
    extentCx: 609600,
    extentCy: 304800,
    positionH: { relativeFrom: "column", offset: 152400 },
    positionV: { relativeFrom: "paragraph", offset: 76200 },
  });
});

test("readDocumentPart maps generic VML line shapetypes onto line geometry", async () => {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
    <w:document
      xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"
      xmlns:v="urn:schemas-microsoft-com:vml">
      <w:body>
        <w:p>
          <w:r>
            <w:pict>
              <v:shape
                type="#_x0000_t20"
                style="position:absolute;margin-left:12pt;margin-top:6pt;width:60pt;height:24pt"
                filled="f"
                strokecolor="#ff0000"/>
            </w:pict>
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
    extentCx: 762000,
    extentCy: 304800,
    presetGeometry: "line",
    shapeFill: { type: "none" },
    shapeOutline: { color: "#ff0000" },
  });
});

test("readDocumentPart strips BOM-prefixed XML junk and preserves non-equal columns", async () => {
  const xml = `\uFEFF
    <?xml version="1.0" encoding="UTF-8"?>
    <w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
      <w:body>
        <w:p>
          <w:r><w:t>Columns</w:t></w:r>
          <w:pPr>
            <w:sectPr>
              <w:pgSz w:w="12240" w:h="15840"/>
              <w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440"/>
              <w:cols w:num="2" w:space="425" w:equalWidth="0" w:sep="1">
                <w:col w:w="2640" w:space="720"/>
                <w:col w:w="5895"/>
              </w:cols>
            </w:sectPr>
          </w:pPr>
        </w:p>
      </w:body>
    </w:document>`;

  const xmlParser = await createXmldomXmlParser();
  const part = readDocumentPart(xml, {
    sourcePart: "/word/document.xml",
    xmlParser,
  });

  expect(part.sections[0]?.properties.columns).toEqual({
    count: 2,
    spaceTwip: 425,
    equalWidth: false,
    separator: true,
    items: [
      { widthTwip: 2640, spaceTwip: 720 },
      { widthTwip: 5895, spaceTwip: undefined },
    ],
  });
});
