import type { WordPartTargets } from "../word/part-dispatch";

export class PartRegistry {
  private readonly parts = new Map<string, Set<string>>();

  register(kind: string, partName: string | undefined): void {
    if (!partName) {
      return;
    }
    const existing = this.parts.get(kind) ?? new Set<string>();
    existing.add(partName);
    this.parts.set(kind, existing);
  }

  all(kind: string): string[] {
    return [...(this.parts.get(kind) ?? [])];
  }

  first(kind: string): string | undefined {
    return this.all(kind)[0];
  }
}

export function buildWordPartRegistry(targets: WordPartTargets): PartRegistry {
  const registry = new PartRegistry();
  registry.register("styles", targets.styles);
  registry.register("numbering", targets.numbering);
  registry.register("settings", targets.settings);
  registry.register("theme", targets.theme);
  registry.register("fontTable", targets.fontTable);
  registry.register("comments", targets.comments);
  registry.register("footnotes", targets.footnotes);
  registry.register("endnotes", targets.endnotes);
  registry.register("vbaProject", targets.vbaProject);
  registry.register("people", targets.people);
  targets.headers.forEach((partName) => registry.register("header", partName));
  targets.footers.forEach((partName) => registry.register("footer", partName));
  targets.customXml.forEach((partName) => registry.register("customXml", partName));
  return registry;
}
