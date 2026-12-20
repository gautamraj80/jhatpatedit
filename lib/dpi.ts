/**
 * Writes a print resolution (DPI) into an image file, so it reports its intended physical size
 * (e.g. 413×531 px at 300 DPI = 3.5×4.5 cm). Works on the bytes in memory; nothing is uploaded.
 * JPEG: JFIF APP0 density. PNG: pHYs chunk. Other formats are returned unchanged.
 */
export async function withDpi(blob: Blob, dpi: number): Promise<Blob> {
  const value = Math.max(1, Math.min(65535, Math.round(dpi)));
  const bytes = new Uint8Array(await blob.arrayBuffer());
  if (blob.type === "image/jpeg") return new Blob([jpegWithDpi(bytes, value)], { type: blob.type });
  if (blob.type === "image/png") return new Blob([pngWithDpi(bytes, value)], { type: blob.type });
  return blob;
}

function jpegWithDpi(bytes: Uint8Array, dpi: number): Uint8Array {
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) return bytes; // not a JPEG
  const hi = dpi >> 8;
  const lo = dpi & 0xff;
  const hasJfif = bytes[2] === 0xff && bytes[3] === 0xe0 && String.fromCharCode(...bytes.slice(6, 11)) === "JFIF\0";
  if (hasJfif) {
    const out = bytes.slice();
    out[13] = 1; // density units: dots per inch
    out[14] = hi;
    out[15] = lo;
    out[16] = hi;
    out[17] = lo;
    return out;
  }
  // No JFIF header: insert one right after the start-of-image marker.
  const app0 = [0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0x01, 0x01, hi, lo, hi, lo, 0x00, 0x00];
  const out = new Uint8Array(bytes.length + app0.length);
  out.set(bytes.subarray(0, 2), 0);
  out.set(app0, 2);
  out.set(bytes.subarray(2), 2 + app0.length);
  return out;
}

function pngWithDpi(bytes: Uint8Array, dpi: number): Uint8Array {
  const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (!PNG_SIGNATURE.every((b, i) => bytes[i] === b)) return bytes;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

  // Drop any existing pHYs chunk, then insert ours right after IHDR (which always comes first).
  const chunks: Uint8Array[] = [];
  let offset = 8;
  while (offset + 8 <= bytes.length) {
    const length = view.getUint32(offset);
    const type = String.fromCharCode(...bytes.slice(offset + 4, offset + 8));
    const end = offset + 12 + length;
    if (type !== "pHYs") chunks.push(bytes.subarray(offset, end));
    if (type === "IHDR") chunks.push(physChunk(Math.round(dpi / 0.0254)));
    offset = end;
  }
  const total = 8 + chunks.reduce((sum, c) => sum + c.length, 0);
  const out = new Uint8Array(total);
  out.set(PNG_SIGNATURE, 0);
  let at = 8;
  for (const chunk of chunks) {
    out.set(chunk, at);
    at += chunk.length;
  }
  return out;
}

function physChunk(pixelsPerMetre: number): Uint8Array {
  const chunk = new Uint8Array(21); // length(4) + type(4) + data(9) + crc(4)
  const view = new DataView(chunk.buffer);
  view.setUint32(0, 9);
  chunk.set([0x70, 0x48, 0x59, 0x73], 4); // "pHYs"
  view.setUint32(8, pixelsPerMetre);
  view.setUint32(12, pixelsPerMetre);
  chunk[16] = 1; // unit: metre
  view.setUint32(17, crc32(chunk.subarray(4, 17)));
  return chunk;
}

let crcTable: Uint32Array | null = null;
function crc32(data: Uint8Array): number {
  if (!crcTable) {
    crcTable = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      crcTable[n] = c >>> 0;
    }
  }
  let crc = 0xffffffff;
  for (const byte of data) crc = crcTable[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}
