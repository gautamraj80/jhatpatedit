import { withDpi } from "./dpi";
import { canvasToBlob } from "./files";

export type OutputFormat = "image/jpeg" | "image/png" | "image/webp";

export const EXTENSIONS: Record<OutputFormat, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

export type Encoded = { blob: Blob; quality: number | null; hitTarget: boolean };

/**
 * Encodes a canvas. With a size limit (bytes), finds the highest JPEG/WebP quality that fits
 * (binary search). PNG is lossless, so it can only report whether it fits. DPI is written when given.
 */
export async function encodeCanvas(canvas: HTMLCanvasElement, format: OutputFormat, opts: { limit?: number | null; quality?: number; dpi?: number } = {}): Promise<Encoded> {
  const encode = async (q?: number) => {
    const blob = await canvasToBlob(canvas, format, q);
    return opts.dpi ? withDpi(blob, opts.dpi) : blob;
  };
  const limit = opts.limit && opts.limit > 0 ? opts.limit : null;

  if (format === "image/png") {
    const blob = await encode();
    return { blob, quality: null, hitTarget: !limit || blob.size <= limit };
  }
  if (!limit) {
    const q = opts.quality ?? 0.85;
    return { blob: await encode(q), quality: q, hitTarget: true };
  }
  const top = await encode(0.95);
  if (top.size <= limit) return { blob: top, quality: 0.95, hitTarget: true };
  let lo = 0.05;
  let hi = 0.95;
  let best: Blob | null = null;
  let bestQ = lo;
  for (let i = 0; i < 8; i++) {
    const mid = (lo + hi) / 2;
    const attempt = await encode(mid);
    if (attempt.size <= limit) {
      best = attempt;
      bestQ = mid;
      lo = mid;
    } else hi = mid;
  }
  if (best) return { blob: best, quality: bestQ, hitTarget: true };
  return { blob: await encode(0.05), quality: 0.05, hitTarget: false };
}

/** Draws a bitmap onto a new canvas at the given size (white background for JPEG). */
export function drawScaled(source: CanvasImageSource, width: number, height: number, format: OutputFormat): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  const ctx = canvas.getContext("2d")!;
  if (format === "image/jpeg") {
    ctx.fillStyle = "#ffffff"; // JPEG has no transparency
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
  return canvas;
}
