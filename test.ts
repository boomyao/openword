import { convertDocxFileToWps } from "./src/ooxml/wps";
import { createXmldomXmlParser } from "./src/ooxml/xml/xmldom-parser";

const xmlParser = await createXmldomXmlParser();
const result = await convertDocxFileToWps("document.docx", { xmlParser });

console.log(JSON.stringify(result, null, 2));