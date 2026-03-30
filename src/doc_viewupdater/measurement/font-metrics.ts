import type { FontMetrics } from "../types";

export interface FontMetricsStore {
  get(family: string, size: number): FontMetrics | undefined;
  set(metrics: FontMetrics): void;
}

export class InMemoryFontMetricsStore implements FontMetricsStore {
  private readonly map = new Map<string, FontMetrics>();

  get(family: string, size: number): FontMetrics | undefined {
    return this.map.get(`${family}:${size}`);
  }

  set(metrics: FontMetrics): void {
    this.map.set(`${metrics.family}:${metrics.size}`, metrics);
  }
}

export function loadFontMetrics(_source?: unknown): FontMetricsStore {
  return new InMemoryFontMetricsStore();
}

export function measureFontWidth(text: string, metrics?: FontMetrics): number {
  return text.length * (metrics?.width ?? 1);
}

