export interface ZipEntry {
  name: string;
  compressedSize?: number;
  uncompressedSize?: number;
}

export interface ZipReader {
  listEntries(): Promise<ZipEntry[]>;
  readText(partName: string): Promise<string | undefined>;
  readBytes(partName: string): Promise<Uint8Array | undefined>;
}

export async function readRequiredTextPart(reader: ZipReader, partName: string): Promise<string> {
  const value = await reader.readText(partName);
  if (value === undefined) {
    throw new Error(`Missing required zip part: ${partName}`);
  }
  return value;
}
