import type { FontDefinitionIR } from "../../ooxml/ir/document";
import type { ZipReader } from "../../ooxml/opc/zip-reader";

const EMBEDDED_FONT_FACE_DESCRIPTORS = [
  { key: "embedRegular", style: "normal", weight: "400" },
  { key: "embedBold", style: "normal", weight: "700" },
  { key: "embedItalic", style: "italic", weight: "400" },
  { key: "embedBoldItalic", style: "italic", weight: "700" },
] as const;

const loadingEmbeddedFaces = new Map<string, Promise<boolean>>();

function normalizeFontName(name: string | undefined): string {
  return name?.trim() ?? "";
}

function addLoadedFace(face: FontFace): void {
  const fontSet = document.fonts as FontFaceSet & {
    add?: (font: FontFace) => FontFaceSet;
  };
  fontSet.add?.(face);
}

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
}

function parseOoxmlFontKey(fontKey: string): Uint8Array {
  const normalized = fontKey.replace(/[^0-9a-f]/gi, "");
  if (normalized.length !== 32) {
    throw new Error(`Invalid embedded font key: ${fontKey}`);
  }

  const keyBytes = new Uint8Array(16);
  for (let index = 0; index < 16; index++) {
    keyBytes[index] = Number.parseInt(normalized.slice(index * 2, index * 2 + 2), 16);
  }

  return keyBytes.reverse();
}

export function deobfuscateOoxmlEmbeddedFont(
  bytes: Uint8Array | ArrayBuffer,
  fontKey: string,
): Uint8Array {
  const source = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  const decoded = new Uint8Array(source);
  const keyBytes = parseOoxmlFontKey(fontKey);
  const obfuscatedPrefixLength = Math.min(32, decoded.length);

  for (let index = 0; index < obfuscatedPrefixLength; index++) {
    const decodedByte = decoded[index];
    const keyByte = keyBytes[index % keyBytes.length];
    if (decodedByte === undefined || keyByte === undefined) {
      continue;
    }
    decoded[index] = decodedByte ^ keyByte;
  }

  return decoded;
}

async function loadEmbeddedFontFace(
  familyName: string,
  partName: string,
  fontKey: string | undefined,
  descriptors: FontFaceDescriptors,
  reader: ZipReader,
): Promise<boolean> {
  const cacheKey = [
    familyName,
    descriptors.style ?? "normal",
    descriptors.weight ?? "400",
    partName,
    fontKey ?? "",
  ].join("|");

  const existing = loadingEmbeddedFaces.get(cacheKey);
  if (existing) {
    return existing;
  }

  const promise = (async () => {
    const rawBytes = await reader.readBytes(partName);
    if (!rawBytes) {
      throw new Error(`Missing embedded font part: ${partName}`);
    }

    const fontSource = fontKey
      ? deobfuscateOoxmlEmbeddedFont(rawBytes, fontKey)
      : new Uint8Array(rawBytes);
    const fontSourceBuffer = toArrayBuffer(fontSource);
    const fontFace = new FontFace(familyName, fontSourceBuffer, descriptors);
    const loadedFace = await fontFace.load();
    addLoadedFace(loadedFace);
    return true;
  })()
    .catch((error) => {
      console.warn(`[EmbeddedFontLoader] Failed to load ${familyName} from ${partName}:`, error);
      return false;
    })
    .finally(() => {
      loadingEmbeddedFaces.delete(cacheKey);
    });

  loadingEmbeddedFaces.set(cacheKey, promise);
  return promise;
}

export async function loadOoxmlEmbeddedFonts(
  fontTable: FontDefinitionIR[],
  reader: ZipReader,
  requestedNames: Iterable<string>,
): Promise<Set<string>> {
  const requestedFamilies = new Set(
    [...requestedNames].map((name) => normalizeFontName(name)).filter((name) => name.length > 0),
  );

  if (requestedFamilies.size === 0) {
    return new Set<string>();
  }

  const loadedFamilies = new Set<string>();
  const loadPromises: Promise<void>[] = [];

  for (const font of fontTable) {
    const familyName = normalizeFontName(font.name);
    if (!familyName || !requestedFamilies.has(familyName)) {
      continue;
    }

    for (const descriptor of EMBEDDED_FONT_FACE_DESCRIPTORS) {
      const embeddedReference = font[descriptor.key];
      const partName = normalizeFontName(embeddedReference?.partName);
      if (!partName) {
        continue;
      }

      loadPromises.push(
        loadEmbeddedFontFace(
          familyName,
          partName,
          embeddedReference?.fontKey,
          { style: descriptor.style, weight: descriptor.weight },
          reader,
        ).then((loaded) => {
          if (loaded) {
            loadedFamilies.add(familyName);
          }
        }),
      );
    }
  }

  await Promise.all(loadPromises);
  return loadedFamilies;
}
