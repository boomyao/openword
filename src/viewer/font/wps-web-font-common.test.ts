import { expect, test } from "bun:test";

import {
  isExpectedWpsSystemFont,
  isWpsSimSunTier1Family,
  isWpsSongFamily,
  resolveKnownWpsRemoteFamily,
  resolveWpsHostedBoldRenderMode,
  resolveWpsRemoteFamily,
  resolveWpsRenderFamily,
} from "./wps-web-font-common";

test("resolveKnownWpsRemoteFamily maps Wingdings variants to WPS symbol font", () => {
  expect(resolveKnownWpsRemoteFamily("Wingdings")).toBe("Kingsoft Confetti");
  expect(resolveKnownWpsRemoteFamily("Wingdings 2")).toBe("Kingsoft Confetti");
  expect(resolveKnownWpsRemoteFamily("Webdings")).toBe("Kingsoft Confetti");
});

test("resolveKnownWpsRemoteFamily maps Symbol and math faces to WPS public fonts", () => {
  expect(resolveKnownWpsRemoteFamily("Symbol")).toBe("Kingsoft Sign");
  expect(resolveKnownWpsRemoteFamily("SymbolMT")).toBe("Kingsoft Sign");
  expect(resolveKnownWpsRemoteFamily("Cambria Math")).toBe("Kingsoft Math");
});

test("resolveKnownWpsRemoteFamily maps DengXian and YaHei families to hosted WPS CJK fonts", () => {
  expect(resolveKnownWpsRemoteFamily("等线")).toBe("汉仪中等线KW");
  expect(resolveKnownWpsRemoteFamily("DengXian Light")).toBe("汉仪中等线KW");
  expect(resolveKnownWpsRemoteFamily("微软雅黑")).toBe("汉仪旗黑KW 55S");
  expect(resolveKnownWpsRemoteFamily("Microsoft YaHei Light")).toBe("汉仪旗黑KW 55S");
  expect(resolveKnownWpsRemoteFamily("方正仿宋_GB2312")).toBe("汉仪仿宋KW");
  expect(resolveKnownWpsRemoteFamily("方正小标宋_GBK")).toBeUndefined();
  expect(resolveKnownWpsRemoteFamily("FZXBSK--GBK1-0")).toBe("方正小标宋_GBK");
});

test("resolveWpsRemoteFamily keeps direct manifest families and alias families", () => {
  const hosted = new Set(["方正小标宋简体", "方正小标宋_GBK", "华文楷体", "汉仪中等线KW"]);
  expect(resolveWpsRemoteFamily("方正小标宋简体", (family) => hosted.has(family))).toBe("方正小标宋简体");
  expect(resolveWpsRemoteFamily("方正小标宋_GBK", (family) => hosted.has(family))).toBe("方正小标宋_GBK");
  expect(resolveWpsRemoteFamily("FZXBSK--GBK1-0", (family) => hosted.has(family))).toBe("方正小标宋_GBK");
  expect(resolveWpsRemoteFamily("华文楷体", (family) => hosted.has(family))).toBe("华文楷体");
  expect(resolveWpsRemoteFamily("等线", (family) => hosted.has(family))).toBe("汉仪中等线KW");
});

test("resolveWpsRenderFamily keeps song-family requests intact and routes YaHei-family requests for the current platform", () => {
  const expectedYaHeiFamily = process.platform === "darwin" ? "PingFang SC" : "汉仪旗黑KW 55S";
  expect(resolveWpsRenderFamily("宋体")).toBe("宋体");
  expect(resolveWpsRenderFamily("SimSun")).toBe("SimSun");
  expect(resolveWpsRenderFamily("新宋体")).toBe("新宋体");
  expect(resolveWpsRenderFamily("NSimSun")).toBe("NSimSun");
  expect(resolveWpsRenderFamily("方正仿宋_GB2312")).toBe("汉仪仿宋KW");
  expect(resolveWpsRenderFamily("FZXBSK--GBK1-0")).toBe("方正小标宋_GBK");
  expect(resolveWpsRenderFamily("Symbol")).toBe("Kingsoft Sign");
  expect(resolveWpsRenderFamily("等线")).toBe("汉仪中等线KW");
  expect(resolveWpsRenderFamily("微软雅黑")).toBe(expectedYaHeiFamily);
  expect(resolveWpsRenderFamily("Microsoft YaHei")).toBe(expectedYaHeiFamily);
});

test("isWpsSongFamily recognizes Song-family aliases without rewriting them", () => {
  expect(isWpsSongFamily("宋体")).toBe(true);
  expect(isWpsSongFamily("SimSun")).toBe(true);
  expect(isWpsSongFamily("STSong")).toBe(true);
  expect(isWpsSongFamily("华文宋体")).toBe(true);
  expect(isWpsSongFamily("微软雅黑")).toBe(false);
});

test("isWpsSimSunTier1Family only matches direct SimSun-style request names", () => {
  expect(isWpsSimSunTier1Family("宋体")).toBe(true);
  expect(isWpsSimSunTier1Family("SimSun")).toBe(true);
  expect(isWpsSimSunTier1Family("新宋体")).toBe(true);
  expect(isWpsSimSunTier1Family("NSimSun")).toBe(true);
  expect(isWpsSimSunTier1Family("STSong")).toBe(false);
  expect(isWpsSimSunTier1Family("华文宋体")).toBe(false);
});

test("isExpectedWpsSystemFont marks western office fonts as system-managed", () => {
  expect(isExpectedWpsSystemFont("Calibri")).toBe(true);
  expect(isExpectedWpsSystemFont("Calibri Light")).toBe(true);
  expect(isExpectedWpsSystemFont("Cambria")).toBe(true);
  expect(isExpectedWpsSystemFont("Times New Roman")).toBe(true);
  expect(isExpectedWpsSystemFont("方正舒体")).toBe(false);
});

test("resolveWpsHostedBoldRenderMode marks hosted title families with lighter WPS bold rendering", () => {
  expect(resolveWpsHostedBoldRenderMode("方正小标宋简体")).toBe("render-regular");
  expect(resolveWpsHostedBoldRenderMode("方正小标宋_GBK")).toBe("render-regular");
  expect(resolveWpsHostedBoldRenderMode("FZXiaoBiaoSong-B05S")).toBe("render-regular");
  expect(resolveWpsHostedBoldRenderMode("FZXBSJW--GB1-0")).toBe("render-regular");
  expect(resolveWpsHostedBoldRenderMode("FZXBSK--GBK1-0")).toBe("render-regular");
  expect(resolveWpsHostedBoldRenderMode("华文宋体")).toBe("default");
  expect(resolveWpsHostedBoldRenderMode("微软雅黑")).toBe("default");
});
