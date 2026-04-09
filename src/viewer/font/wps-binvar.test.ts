import { expect, test } from "bun:test";

import { decodeWpsBinVar } from "./wps-binvar";

function pushUint8(bytes: number[], value: number): void {
  bytes.push(value & 0xff);
}

function pushUint16(bytes: number[], value: number): void {
  bytes.push(value & 0xff, (value >>> 8) & 0xff);
}

function pushInt32(bytes: number[], value: number): void {
  const uint = value >>> 0;
  bytes.push(uint & 0xff, (uint >>> 8) & 0xff, (uint >>> 16) & 0xff, (uint >>> 24) & 0xff);
}

function pushUint32(bytes: number[], value: number): void {
  pushInt32(bytes, value);
}

function pushAsciiString(bytes: number[], value: string): void {
  pushUint8(bytes, value.length);
  for (const char of value) {
    pushUint8(bytes, char.charCodeAt(0));
  }
}

function pushUtf16String(bytes: number[], value: string): void {
  pushUint32(bytes, value.length);
  for (const char of value) {
    pushUint16(bytes, char.charCodeAt(0));
  }
}

function buildFixture(): ArrayBuffer {
  const bytes: number[] = [];
  const names = [
    { id: 1, name: "version", type: 6 },
    { id: 2, name: "name", type: 14 },
    { id: 3, name: "familyName", type: 12 },
    { id: 4, name: "header", type: 16 },
    { id: 5, name: "object", type: 15 },
  ];

  pushUint16(bytes, names.length);
  for (const entry of names) {
    pushUint16(bytes, entry.id);
    pushAsciiString(bytes, entry.name);
    pushUint16(bytes, entry.type);
  }

  pushUint16(bytes, 1);
  pushUint32(bytes, 1);

  pushUint16(bytes, 2);
  pushUint16(bytes, 3);
  pushUtf16String(bytes, "Test Family");
  pushUint16(bytes, 5);

  pushUint16(bytes, 4);
  pushUint32(bytes, 3);
  pushUint16(bytes, 5);
  pushInt32(bytes, 1);
  pushInt32(bytes, 0);
  pushInt32(bytes, 1000);

  pushUint16(bytes, 5);

  return new Uint8Array(bytes).buffer;
}

test("decodeWpsBinVar decodes nested objects and numeric arrays", () => {
  const decoded = decodeWpsBinVar(buildFixture());

  expect(decoded.version).toBe(1);
  expect(decoded.name).toEqual({ familyName: "Test Family" });
  expect(decoded.header).toEqual([1, 0, 1000]);
});
