declare module "bidi-js" {
  interface EmbeddingLevelsResult {
    levels: Uint8Array;
    paragraphs: Array<{ start: number; end: number; level: number }>;
  }

  interface BidiInstance {
    getEmbeddingLevels(
      text: string,
      baseDirection?: "ltr" | "rtl" | "auto",
    ): EmbeddingLevelsResult;

    getReorderedIndices(
      text: string,
      embeddingLevelsResult: EmbeddingLevelsResult,
      start?: number,
      end?: number,
    ): Uint32Array;

    getMirroredCharactersMap(
      text: string,
      embeddingLevels: Uint8Array,
      start?: number,
      end?: number,
    ): Map<number, string>;

    getReorderSegments(
      text: string,
      embeddingLevelsResult: EmbeddingLevelsResult,
      start?: number,
      end?: number,
    ): Array<[number, number]>;

    getReorderedString(
      text: string,
      embeddingLevelsResult: EmbeddingLevelsResult,
      start?: number,
      end?: number,
    ): string;
  }

  function bidiFactory(): BidiInstance;
  export default bidiFactory;
}
