import {
  WPS_WEB_FONTS_BASE_URL,
  WPS_WEB_FONTS_MANIFEST_URL,
  normalizeWpsRequestedName,
  resolveWpsRemoteFamily,
  type WpsWebFontEntry,
} from "./wps-web-font-common";

const manifestPromiseCache: { promise?: Promise<Map<string, WpsWebFontEntry>> } = {};
const loadedAliases = new Set<string>();
const loadingAliases = new Map<string, Promise<void>>();

function addLoadedFace(face: FontFace): void {
  const fontSet = document.fonts as FontFaceSet & {
    add?: (font: FontFace) => FontFaceSet;
  };
  fontSet.add?.(face);
}

function faceDescriptors(styleFlag: string): FontFaceDescriptors {
  const normalized = styleFlag.trim().toLowerCase();
  const descriptors: FontFaceDescriptors = {};

  if (normalized.includes("italic")) descriptors.style = "italic";
  if (normalized.includes("oblique")) descriptors.style = "oblique";

  if (normalized.includes("bold")) descriptors.weight = "700";
  else if (normalized.includes("book")) descriptors.weight = "400";
  else descriptors.weight = "400";

  return descriptors;
}

async function getManifest(): Promise<Map<string, WpsWebFontEntry>> {
  if (!manifestPromiseCache.promise) {
    manifestPromiseCache.promise = fetch(WPS_WEB_FONTS_MANIFEST_URL)
      .then((resp) => {
        if (!resp.ok) throw new Error(`Failed to fetch WPS font manifest: ${resp.status}`);
        return resp.json() as Promise<WpsWebFontEntry[]>;
      })
      .then((entries) => new Map(entries.map((entry) => [entry.name, entry])));
  }

  return manifestPromiseCache.promise;
}

async function resolveRemoteFamily(requestedName: string): Promise<string | undefined> {
  const normalized = normalizeWpsRequestedName(requestedName);
  if (!normalized) return undefined;

  const manifest = await getManifest();
  return resolveWpsRemoteFamily(normalized, (family) => manifest.has(family));
}

async function loadAliasFont(aliasName: string, remoteFamily: string): Promise<void> {
  if (loadedAliases.has(aliasName)) return;

  const existing = loadingAliases.get(aliasName);
  if (existing) return existing;

  const promise = (async () => {
    const manifest = await getManifest();
    const entry = manifest.get(remoteFamily);
    if (!entry) throw new Error(`Missing WPS web font entry for ${remoteFamily}`);

    const faces = await Promise.all(
      entry.faces.map(async (face) => {
        const url = `${WPS_WEB_FONTS_BASE_URL}/${face.fn}`;
        const fontFace = new FontFace(aliasName, `url(${JSON.stringify(url)})`, faceDescriptors(face.sf));
        return fontFace.load();
      }),
    );

    for (const face of faces) {
      addLoadedFace(face);
    }

    loadedAliases.add(aliasName);
  })()
    .catch((error) => {
      console.warn(`[WPSFontLoader] Failed to load ${aliasName} from ${remoteFamily}:`, error);
    })
    .finally(() => {
      loadingAliases.delete(aliasName);
    });

  loadingAliases.set(aliasName, promise);
  return promise;
}

/**
 * Load WPS-hosted web fonts under the document's requested family names.
 *
 * This mirrors the WPS SDK behavior closely enough for layout/rendering:
 * the DOM still sees the original OOXML font family, but the actual glyphs
 * come from WPS's public web font CDN.
 */
export async function loadWpsWebFontsForRequestedNames(requestedNames: Iterable<string>): Promise<void> {
  const aliasLoads = new Map<string, string>();

  for (const requestedName of requestedNames) {
    const aliasName = normalizeWpsRequestedName(requestedName);
    if (!aliasName) continue;

    const remoteFamily = await resolveRemoteFamily(aliasName);
    if (!remoteFamily) continue;
    aliasLoads.set(aliasName, remoteFamily);
    if (remoteFamily !== aliasName) {
      aliasLoads.set(remoteFamily, remoteFamily);
    }
  }

  await Promise.all(
    [...aliasLoads.entries()].map(([aliasName, remoteFamily]) => loadAliasFont(aliasName, remoteFamily)),
  );
}
