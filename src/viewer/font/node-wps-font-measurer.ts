import type { FontMeasurer } from "../types";
import { EstimationFontMeasurer } from "../measurement/canvas-measurer";
import { FontServer } from "./font-server";
import { FontTableMeasurer } from "./font-table-measurer";
import { loadDefaultFontsFromDisk } from "./load-default-fonts";
import { WpsWebFontMetricsMeasurer } from "./wps-web-font-metrics-measurer";

interface CreateNodeWpsFontMeasurerOptions {
  fontMetricsLookup?: (name: string) => { ascent: number; descent: number; emsize: number } | undefined;
  fontsDir?: string;
}

/**
 * Create the Node-side measurer stack used by geometry export and probe tools.
 *
 * Order matters:
 * 1. Hosted WPS metrics stay authoritative when available.
 * 2. System/bundled font tables provide strict fallback metrics instead of rough estimation.
 * 3. Estimation remains the last-resort fallback for truly unknown families.
 */
export async function createNodeWpsFontMeasurer(
  options: CreateNodeWpsFontMeasurerOptions = {},
): Promise<FontMeasurer> {
  const estimationFallback = new EstimationFontMeasurer();
  if (options.fontMetricsLookup) {
    estimationFallback.setFontMetricsLookup(options.fontMetricsLookup);
  }

  const fontServer = new FontServer();
  await loadDefaultFontsFromDisk(fontServer, options.fontsDir);

  const tableFallback = new FontTableMeasurer(fontServer, estimationFallback);
  return new WpsWebFontMetricsMeasurer(tableFallback);
}
