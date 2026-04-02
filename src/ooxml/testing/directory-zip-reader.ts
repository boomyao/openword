import { readdir, readFile, type DirentLike } from "node:fs/promises";
import path from "node:path";

import { normalizePartName } from "../opc/part-names";
import type { ZipEntry, ZipReader } from "../opc/zip-reader";

async function collectDirectoryEntries(
  rootDirectory: string,
  currentDirectory: string,
): Promise<ZipEntry[]> {
  const directoryEntries = (await readdir(currentDirectory, {
    withFileTypes: true,
  })) as DirentLike[];
  const entries: ZipEntry[] = [];

  for (const entry of directoryEntries) {
    const absolutePath = path.join(currentDirectory, entry.name);
    if (entry.isDirectory()) {
      entries.push(...await collectDirectoryEntries(rootDirectory, absolutePath));
      continue;
    }
    if (!entry.isFile()) {
      continue;
    }
    const relativePath = path.relative(rootDirectory, absolutePath).split(path.sep).join("/");
    entries.push({
      name: normalizePartName(relativePath),
    });
  }

  return entries.sort((left, right) => left.name.localeCompare(right.name));
}

function resolvePartFilePath(rootDirectory: string, partName: string): string {
  return path.join(rootDirectory, normalizePartName(partName));
}

export class DirectoryZipReader implements ZipReader {
  readonly rootDirectory: string;

  constructor(rootDirectory: string) {
    this.rootDirectory = rootDirectory;
  }

  async listEntries(): Promise<ZipEntry[]> {
    return collectDirectoryEntries(this.rootDirectory, this.rootDirectory);
  }

  async readText(partName: string): Promise<string | undefined> {
    try {
      return await readFile(resolvePartFilePath(this.rootDirectory, partName), "utf8");
    } catch {
      return undefined;
    }
  }

  async readBytes(partName: string): Promise<Uint8Array | undefined> {
    try {
      return await readFile(resolvePartFilePath(this.rootDirectory, partName));
    } catch {
      return undefined;
    }
  }
}

export function createDirectoryZipReader(rootDirectory: string): DirectoryZipReader {
  return new DirectoryZipReader(rootDirectory);
}
