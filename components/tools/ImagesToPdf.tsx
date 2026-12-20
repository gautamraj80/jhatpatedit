"use client";

import { useEffect, useRef, useState } from "react";

import Icon from "@/components/Icon";
import Dropzone from "@/components/tools/Dropzone";
import { canvasToBlob, downloadBlob } from "@/lib/files";
import { formatBytes } from "@/lib/format";

type Item = { id: number; file: File; url: string; rotation: number };
type PageSize = "a4" | "letter" | "fit";
type Orientation = "auto" | "portrait" | "landscape";
type Quality = "original" | "compressed";

const PAGE_SIZES: Record<Exclude<PageSize, "fit">, [number, number]> = { a4: [595.28, 841.89], letter: [612, 792] }; // PDF points
const MARGINS = { none: 0, small: 18, large: 36 } as const;
type Margin = keyof typeof MARGINS;
const PX_TO_PT = 0.75; // 96 dpi pixels -> 72 dpi points, for "fit to image" pages
const COMPRESSED_MAX_SIDE = 1600;

let nextId = 1;

/** Draws one image (rotated, optionally scaled down) as a JPEG with a white background. */
async function toJpeg(item: Item, quality: Quality): Promise<{ bytes: ArrayBuffer; width: number; height: number }> {
  const bitmap = await createImageBitmap(item.file, { imageOrientation: "from-image" });
  try {
    const scale = quality === "compressed" ? Math.min(1, COMPRESSED_MAX_SIDE / Math.max(bitmap.width, bitmap.height)) : 1;
    const w = Math.round(bitmap.width * scale);
    const h = Math.round(bitmap.height * scale);
    const swap = item.rotation % 180 !== 0;
    const canvas = document.createElement("canvas");
    canvas.width = swap ? h : w;
    canvas.height = swap ? w : h;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate((item.rotation * Math.PI) / 180);
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(bitmap, -w / 2, -h / 2, w, h);
    const blob = await canvasToBlob(canvas, "image/jpeg", quality === "compressed" ? 0.75 : 0.92);
    const result = { bytes: await blob.arrayBuffer(), width: canvas.width, height: canvas.height };
    canvas.width = canvas.height = 0;
    return result;
  } finally {
    bitmap.close();
  }
}

export default function ImagesToPdf() {
  const [items, setItems] = useState<Item[]>([]);
  const [pageSize, setPageSize] = useState<PageSize>("a4");
  const [orientation, setOrientation] = useState<Orientation>("auto");
  const [margin, setMargin] = useState<Margin>("small");
  const [quality, setQuality] = useState<Quality>("compressed");
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [pdf, setPdf] = useState<Blob | null>(null);
  const [error, setError] = useState<string | null>(null);
  const itemsRef = useRef(items);
  itemsRef.current = items;

  // Release thumbnail URLs when leaving the page.
  useEffect(() => () => itemsRef.current.forEach((i) => URL.revokeObjectURL(i.url)), []);

  function change(updater: (current: Item[]) => Item[]) {
    setPdf(null);
    setItems(updater);
  }

  function addFiles(files: File[]) {
    setError(null);
    const images = files.filter((f) => f.type.startsWith("image/") || /\.(jpe?g|png|webp|gif|bmp)$/i.test(f.name));
    if (images.length < files.length) setError(`${files.length - images.length} file(s) skipped — only images can be added.`);
    change((current) => [...current, ...images.map((file) => ({ id: nextId++, file, url: URL.createObjectURL(file), rotation: 0 }))]);
  }

  function move(index: number, delta: number) {
    change((current) => {
      const next = [...current];
      const [item] = next.splice(index, 1);
      next.splice(index + delta, 0, item);
      return next;
    });
  }

  function remove(id: number) {
    change((current) => {
      const gone = current.find((i) => i.id === id);
      if (gone) URL.revokeObjectURL(gone.url);
      return current.filter((i) => i.id !== id);
    });
  }

  async function build() {
    setError(null);
    setPdf(null);
    setProgress({ done: 0, total: items.length });
    try {
      const { PDFDocument } = await import("pdf-lib");
      const doc = await PDFDocument.create();
      for (let n = 0; n < items.length; n++) {
        let image;
        try {
          const jpeg = await toJpeg(items[n], quality);
          image = { ...jpeg, embedded: await doc.embedJpg(jpeg.bytes) };
        } catch {
          throw new Error(`“${items[n].file.name}” couldn't be read. Remove it or convert it to JPG/PNG.`);
        }
        const m = MARGINS[margin];
        let pageW: number;
        let pageH: number;
        if (pageSize === "fit") {
          pageW = image.width * PX_TO_PT + 2 * m;
          pageH = image.height * PX_TO_PT + 2 * m;
        } else {
          [pageW, pageH] = PAGE_SIZES[pageSize];
          const landscape = orientation === "landscape" || (orientation === "auto" && image.width > image.height);
          if (landscape) [pageW, pageH] = [pageH, pageW];
        }
        const fit = Math.min((pageW - 2 * m) / image.width, (pageH - 2 * m) / image.height);
        const w = image.width * fit;
        const h = image.height * fit;
        doc.addPage([pageW, pageH]).drawImage(image.embedded, { x: (pageW - w) / 2, y: (pageH - h) / 2, width: w, height: h });
        setProgress({ done: n + 1, total: items.length });
      }
      setPdf(new Blob([await doc.save()], { type: "application/pdf" }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Creating the PDF failed.");
    } finally {
      setProgress(null);
    }
  }

  const totalSize = items.reduce((sum, i) => sum + i.file.size, 0);
  const busy = progress != null;

  return (
    <div className="tool-section">
      <Dropzone
        accept="image/jpeg,image/png,image/webp,image/*"
        multiple
        icon="image"
        title={items.length ? "Add more images" : "Drop your images here"}
        hint="Add as many as you need — reorder and rotate them below"
        onFiles={addFiles}
      />
      {error && <p className="alert alert-error">{error}</p>}

      {items.length > 0 && (
        <>
          <section className="control-group">
            <h3>PDF settings</h3>
            <div className="options-grid">
              <label className="field">
                Page size
                <select value={pageSize} disabled={busy} onChange={(e) => { setPageSize(e.target.value as PageSize); setPdf(null); }}>
                  <option value="a4">A4</option>
                  <option value="letter">Letter</option>
                  <option value="fit">Same as image</option>
                </select>
              </label>
              <label className="field">
                Orientation
                <select value={orientation} disabled={busy || pageSize === "fit"} onChange={(e) => { setOrientation(e.target.value as Orientation); setPdf(null); }}>
                  <option value="auto">Automatic</option>
                  <option value="portrait">Portrait</option>
                  <option value="landscape">Landscape</option>
                </select>
              </label>
              <label className="field">
                Margin
                <select value={margin} disabled={busy} onChange={(e) => { setMargin(e.target.value as Margin); setPdf(null); }}>
                  <option value="none">None</option>
                  <option value="small">Small</option>
                  <option value="large">Large</option>
                </select>
              </label>
              <label className="field">
                File size
                <select value={quality} disabled={busy} onChange={(e) => { setQuality(e.target.value as Quality); setPdf(null); }}>
                  <option value="compressed">Smaller PDF (recommended)</option>
                  <option value="original">Original quality</option>
                </select>
              </label>
            </div>
          </section>

          <div className="list-head">
            <span className="muted small">
              {items.length} image{items.length === 1 ? "" : "s"} · {formatBytes(totalSize)} · one image per page, in this order
            </span>
            <span style={{ display: "flex", gap: 8 }}>
              <button type="button" className="btn btn-ghost btn-sm" disabled={busy} onClick={() => change((c) => [...c].sort((a, b) => a.file.name.localeCompare(b.file.name, undefined, { numeric: true })))}>
                Sort by name
              </button>
              <button type="button" className="btn btn-ghost btn-sm" disabled={busy} onClick={() => change((c) => { c.forEach((i) => URL.revokeObjectURL(i.url)); return []; })}>
                Clear all
              </button>
            </span>
          </div>

          <ol className="file-list">
            {items.map((item, index) => (
              <li key={item.id} className="file-row">
                <span className="file-index">{index + 1}</span>
                {/* eslint-disable-next-line @next/next/no-img-element -- local object URL thumbnail */}
                <img src={item.url} alt="" className="file-thumb" style={{ transform: `rotate(${item.rotation}deg)` }} />
                <span className="file-name">
                  <strong>{item.file.name}</strong>
                  <span>{formatBytes(item.file.size)}</span>
                </span>
                <span className="file-actions">
                  <button type="button" className="icon-btn" aria-label="Rotate" title="Rotate" disabled={busy} onClick={() => change((c) => c.map((i) => (i.id === item.id ? { ...i, rotation: (i.rotation + 90) % 360 } : i)))}>
                    <Icon name="rotateRight" size={16} />
                  </button>
                  <button type="button" className="icon-btn" aria-label="Move up" disabled={busy || index === 0} onClick={() => move(index, -1)}>
                    <Icon name="up" size={16} />
                  </button>
                  <button type="button" className="icon-btn" aria-label="Move down" disabled={busy || index === items.length - 1} onClick={() => move(index, 1)}>
                    <Icon name="down" size={16} />
                  </button>
                  <button type="button" className="icon-btn" aria-label={`Remove ${item.file.name}`} disabled={busy} onClick={() => remove(item.id)}>
                    <Icon name="trash" size={16} />
                  </button>
                </span>
              </li>
            ))}
          </ol>

          <div className="action-bar">
            {busy ? (
              <div style={{ flex: 1 }}>
                <p className="small muted">
                  Adding image {Math.min(progress.done + 1, progress.total)} of {progress.total}…
                </p>
                <div className="progress">
                  <span style={{ width: `${(progress.done / progress.total) * 100}%` }} />
                </div>
              </div>
            ) : pdf ? (
              <>
                <span className="text-ok small">
                  PDF ready · {items.length} pages · {formatBytes(pdf.size)}
                </span>
                <button type="button" className="btn btn-primary" onClick={() => downloadBlob(pdf, "images.pdf")}>
                  <Icon name="download" size={17} /> Download PDF
                </button>
              </>
            ) : (
              <>
                <span className="muted small">Nothing is uploaded — the PDF is made on your device.</span>
                <button type="button" className="btn btn-primary btn-lg" onClick={build}>
                  <Icon name="file" size={18} /> Create PDF
                </button>
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}
