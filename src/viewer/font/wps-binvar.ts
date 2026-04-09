type BinVarObjectReference =
  | { field: string; isArr: false; oid: number; parent: Record<string, unknown> }
  | { index: number; isArr: true; oid: number; parent: unknown[] };

type BinVarNamedObjectReference = {
  field: string | number;
  parent: Record<string, unknown> | unknown[];
};

interface BinVarName {
  nameStr: string;
  type: number;
}

interface BinVarRoot extends Record<string, unknown> {
  __namedObjRefers: BinVarNamedObjectReference[];
  __objRefers: BinVarObjectReference[];
}

class BinVarDataReader {
  private view: DataView;
  private cursor = 0;

  constructor(buffer: ArrayBuffer) {
    this.view = new DataView(buffer);
  }

  getInt8(): number {
    const value = this.view.getInt8(this.cursor);
    this.cursor += 1;
    return value;
  }

  getUint8(): number {
    const value = this.view.getUint8(this.cursor);
    this.cursor += 1;
    return value;
  }

  getInt16(): number {
    const value = this.view.getInt16(this.cursor, true);
    this.cursor += 2;
    return value;
  }

  getUint16(): number {
    const value = this.view.getUint16(this.cursor, true);
    this.cursor += 2;
    return value;
  }

  getInt32(): number {
    const value = this.view.getInt32(this.cursor, true);
    this.cursor += 4;
    return value;
  }

  getUint32(): number {
    const value = this.view.getUint32(this.cursor, true);
    this.cursor += 4;
    return value;
  }

  getFloat32(): number {
    const value = this.view.getFloat32(this.cursor, true);
    this.cursor += 4;
    return value;
  }

  getFloat64(): number {
    const value = this.view.getFloat64(this.cursor, true);
    this.cursor += 8;
    return value;
  }

  getInt8Array(length: number): Int8Array {
    const value = new Int8Array(this.view.buffer, this.cursor, length);
    this.cursor += length;
    return value;
  }

  getUint8Array(length: number): Uint8Array {
    const value = new Uint8Array(this.view.buffer, this.cursor, length);
    this.cursor += length;
    return value;
  }

  getUint16Array(length: number): Uint16Array {
    const value = new Uint16Array(length);
    for (let index = 0; index < length; index += 1) {
      value[index] = this.getUint16();
    }
    return value;
  }

  dataLength(): number {
    return this.view.byteLength;
  }

  getCursor(): number {
    return this.cursor;
  }
}

class WpsBinVarDecoder {
  private buffer!: BinVarDataReader;
  private names: Record<number, BinVarName> = {};
  private root!: BinVarRoot;

  decode(buffer: ArrayBuffer): BinVarRoot {
    this.buffer = new BinVarDataReader(buffer);
    this.names = {};
    this.root = {
      __namedObjRefers: [],
      __objRefers: [],
    };

    this.readNameList();
    this.readObject(this.root);
    return this.root;
  }

  private readNameList(): void {
    const count = this.buffer.getUint16();
    for (let index = 0; index < count; index += 1) {
      const id = this.buffer.getUint16();
      const nameStr = this.readString(1, 1);
      const type = this.buffer.getUint16();
      this.names[id] = { nameStr, type };
    }
  }

  private readName(): BinVarName | undefined {
    const id = this.buffer.getUint16();
    return this.names[id];
  }

  private readString(lengthSize: 1 | 4, charSize: 1 | 2): string {
    const length = lengthSize === 1 ? this.buffer.getUint8() : this.buffer.getUint32();
    if (length <= 0) return "";

    let result = "";
    if (charSize === 2) {
      const chars = this.buffer.getUint16Array(length);
      for (const code of chars) result += String.fromCharCode(code);
      return result;
    }

    const chars = this.buffer.getUint8Array(length);
    for (const code of chars) result += String.fromCharCode(code);
    return result;
  }

  private readArrayBuffer(): ArrayBuffer {
    const length = this.buffer.getUint32();
    const bytes = new Uint8Array(length);
    bytes.set(this.buffer.getUint8Array(length), 0);
    return bytes.buffer;
  }

  private readNamedObject(): { data: Record<string, unknown>; structName: BinVarName | undefined } {
    const structName = this.readName();
    const data: Record<string, unknown> = {};
    this.readObject(data);
    return { structName, data };
  }

  private readValue(target: Record<string, unknown> | unknown[], name: BinVarName): void {
    if (Array.isArray(target)) return;

    switch (name.type) {
      case 1:
        target[name.nameStr] = this.buffer.getInt8();
        return;
      case 2:
        target[name.nameStr] = this.buffer.getUint8();
        return;
      case 3:
        target[name.nameStr] = this.buffer.getInt16();
        return;
      case 4:
        target[name.nameStr] = this.buffer.getUint16();
        return;
      case 5:
        target[name.nameStr] = this.buffer.getInt32();
        return;
      case 6:
        target[name.nameStr] = this.buffer.getUint32();
        return;
      case 7:
        target[name.nameStr] = this.buffer.getFloat32();
        return;
      case 8:
        target[name.nameStr] = this.buffer.getFloat64();
        return;
      case 9:
        target[name.nameStr] = this.buffer.getUint8() > 0;
        return;
      case 10: {
        const oid = this.buffer.getUint32();
        target[name.nameStr] = oid;
        this.root.__objRefers.push({ field: name.nameStr, isArr: false, oid, parent: target });
        return;
      }
      case 11: {
        const oid = this.buffer.getFloat64();
        target[name.nameStr] = oid;
        this.root.__objRefers.push({ field: name.nameStr, isArr: false, oid, parent: target });
        return;
      }
      case 12:
        target[name.nameStr] = this.readString(4, 2);
        return;
      case 13:
        target[name.nameStr] = this.readName()?.nameStr ?? "";
        return;
      case 17:
        target[name.nameStr] = this.readArrayBuffer();
        return;
      default:
        throw new Error(`Unsupported binvar value type: ${name.type}`);
    }
  }

  private readValueArray(target: unknown[], type: number, count: number): void {
    if (count <= 0) return;

    switch (type) {
      case 1:
        target.push(this.buffer.getInt8Array(count));
        return;
      case 2:
        target.push(this.buffer.getUint8Array(count));
        return;
      case 3:
        for (let index = 0; index < count; index += 1) target.push(this.buffer.getInt16());
        return;
      case 4:
        for (let index = 0; index < count; index += 1) target.push(this.buffer.getUint16());
        return;
      case 5:
        for (let index = 0; index < count; index += 1) target.push(this.buffer.getInt32());
        return;
      case 6:
        for (let index = 0; index < count; index += 1) target.push(this.buffer.getUint32());
        return;
      case 7:
        for (let index = 0; index < count; index += 1) target.push(this.buffer.getFloat32());
        return;
      case 8:
        for (let index = 0; index < count; index += 1) target.push(this.buffer.getFloat64());
        return;
      case 9: {
        const values = this.buffer.getUint8Array(count);
        for (const value of values) target.push(value > 0);
        return;
      }
      case 10:
        for (let index = 0; index < count; index += 1) {
          const oid = this.buffer.getUint32();
          target.push(oid);
          this.root.__objRefers.push({ index, isArr: true, oid, parent: target });
        }
        return;
      case 11:
        for (let index = 0; index < count; index += 1) {
          const oid = this.buffer.getFloat64();
          target.push(oid);
          this.root.__objRefers.push({ index, isArr: true, oid, parent: target });
        }
        return;
      case 12:
        for (let index = 0; index < count; index += 1) target.push(this.readString(4, 2));
        return;
      case 13:
        for (let index = 0; index < count; index += 1) target.push(this.readName()?.nameStr ?? "");
        return;
      default:
        throw new Error(`Unsupported binvar array type: ${type}`);
    }
  }

  private readArray(target: unknown[]): void {
    const count = this.buffer.getUint32();
    if (count === 0) return;

    const type = this.buffer.getUint16();
    if (type === 14 || type === 16 || type === 18) {
      for (let index = 0; index < count; index += 1) {
        this.readElement(target);
      }
      return;
    }

    this.readValueArray(target, type, count);
  }

  private readElement(target: Record<string, unknown> | unknown[]): number | null {
    const name = this.readName();
    if (!name) return null;

    switch (name.type) {
      case 14: {
        const value: Record<string, unknown> = {};
        this.readObject(value);
        if (Array.isArray(target)) {
          target.push(value);
        } else {
          target[name.nameStr] = value;
        }
        break;
      }
      case 16: {
        const value: unknown[] = [];
        this.readArray(value);
        if (Array.isArray(target)) {
          target.push(value);
        } else {
          target[name.nameStr] = value;
        }
        break;
      }
      case 18: {
        const value = this.readNamedObject();
        if (Array.isArray(target)) {
          this.root.__namedObjRefers.push({ parent: target, field: target.length });
          target.push(value);
        } else {
          target[name.nameStr] = value;
          this.root.__namedObjRefers.push({ parent: target, field: name.nameStr });
        }
        break;
      }
      case 15:
        break;
      default:
        this.readValue(target, name);
        break;
    }

    return name.type;
  }

  private readObject(target: Record<string, unknown>): void {
    while (
      this.buffer.getCursor() < this.buffer.dataLength()
      && this.readElement(target) !== 15
    ) {
      // Keep reading until object terminator.
    }
  }
}

export function decodeWpsBinVar(buffer: ArrayBuffer): Record<string, unknown> {
  return new WpsBinVarDecoder().decode(buffer);
}
