"use client";

import { useEffect, useRef, useState } from "react";

import Icon from "@/components/Icon";
import Dropzone from "@/components/tools/Dropzone";
import { drawScaled, encodeCanvas, EXTENSIONS, type OutputFormat } from "@/lib/encode";
import { baseName, downloadBlob } from "@/lib/files";
import { formatBytes } from "@/lib/format";

type Output = { blob: Blob; width: number; height: number; quality: number | null; hitTarget: boolean; keptOriginal: boolean };
type Item = { id: number; file: File; url: string; status: "waiting" | "working" | "done" | "error"; out?: Output; error?: string };

const TARGETS = ["20", "50", "100", "200", "500"];
const MAX_SIDES = [
  { value: "0", label: "Keep original size" },
  { value: "2560", label: "Max 2560 px" },
  { value: "1920", label: "Max 1920 px" },
  { value: "1280", label: "Max 1280 px" },
  { value: "800", label: "Max 800 px" },
];

let nextId = 1;

type Settings = { targetKB: string; quality: number; maxSide: number; format: OutputFormat; allowShrink: boolean };

/** Compresses one image according to the settings. Never returns something bigger than the original. */
async function compress(file: File, s: Settings): Promise<Output> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  try {
    const limit = Number(s.targetKB) > 0 ? Number(s.targetKB) * 1024 : null;
    let scale = s.maxSide > 0 ? Math.min(1, s.maxSide / Math.max(bitmap.width, bitmap.height)) : 1;
    let result;
    let width = 0;
    let height = 0;
    // If a size target can't be met at this resolution, optionally shrink step by step until it fits.
    for (let attempt = 0; attempt < 12; attempt++) {
      width = Math.max(1, Math.round(bitmap.width * scale));
      height = Math.max(1, Math.round(bitmap.height * scale));
      const canvas = drawScaled(bitmap, width, height, s.format);
      result = await encodeCanvas(canvas, s.format, { limit, quality: s.quality / 100 });
      canvas.width = canvas.height = 0;
      if (result.hitTarget || !limit || !s.allowShrink || Math.max(width, height) < 120) break;
      scale *= 0.82;
    }
    const encoded = result!;
    // Already smaller than our result (and within any limit)? Keep the original file.
    if (file.size <= encoded.blob.size && (!limit || file.size <= limit) && scale === 1) {
      return { blob: file, width: bitmap.width, height: bitmap.height, quality: null, hitTarget: true, keptOriginal: true };
    }
    return { blob: encoded.blob, width, height, quality: encoded.quality, hitTarget: encoded.hitTarget, keptOriginal: false };
  } finally {
    bitmap.close();
  }
}

export default function ImageCompressor() {
  const [items, setItems] = useState<Item[]>([]);
  const [targetKB, setTargetKB] = useState("100");
  const [quality, setQuality] = useState(80);
  const [maxSide, setMaxSide] = useState("0");
  const [format, setFormat] = useState<OutputFormat>("image/jpeg");
  const [allowShrink, setAllowShrink] = useState(true);
  const itemsRef = useRef(items);
  itemsRef.current = items;
  const runRef = useRef(0);
  const lastSettings = useRef("");

  useEffect(() => () => itemsRef.current.forEach((i) => URL.revokeObjectURL(i.url)), []);

  const settingsKey = `${targetKB}|${quality}|${maxSide}|${format}|${allowShrink}`;
  const idsKey = items.map((i) => i.id).join(",");

  // (Re)compress every image whenever files or settings change. A newer run cancels an older one.
  useEffect(() => {
    if (!itemsRef.current.length) return;
    const run = ++runRef.current;
    const settings: Settings = { targetKB, quality, maxSide: Number(maxSide), format, allowShrink };
    const timer = setTimeout(async () => {
      // Only redo finished images when the settings changed; otherwise just process new ones.
      const settingsChanged = lastSettings.current !== settingsKey;
      lastSettings.current = settingsKey;
      for (const item of itemsRef.current) {
        if (run !== runRef.current) return;
        if (!settingsChanged && item.status === "done") continue;
        setItems((cur) => cur.map((i) => (i.id === item.id ? { ...i, status: "working" } : i)));
        try {
          const out = await compress(item.file, settings);
          if (run !== runRef.current) return;
          setItems((cur) => cur.map((i) => (i.id === item.id ? { ...i, status: "done", out, error: undefined } : i)));
        } catch {
          if (run !== runRef.current) return;
          setItems((cur) => cur.map((i) => (i.id === item.id ? { ...i, status: "error", error: "Can't read this image (use JPG, PNG or WebP)." } : i)));
        }
      }
    }, 250);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- keyed on ids + settings
  }, [idsKey, settingsKey]);

  function addFiles(files: File[]) {
    const images = files.filter((f) => f.type.startsWith("image/") || /\.(jpe?g|png|webp)$/i.test(f.name));
    setItems((cur) => [...cur, ...images.map((file) => ({ id: nextId++, file, url: URL.createObjectURL(file), status: "waiting" as const }))]);
  }

  function remove(id: number) {
    setItems((cur) => {
      const gone = cur.find((i) => i.id === id);
      if (gone) URL.revokeObjectURL(gone.url);
      return cur.filter((i) => i.id !== id);
    });
  }

  const done = items.filter((i) => i.status === "done" && i.out);
  const before = done.reduce((s, i) => s + i.file.size, 0);
  const after = done.reduce((s, i) => s + (i.out?.blob.size ?? 0), 0);
  const busy = items.some((i) => i.status === "working" || i.status === "waiting");

  function fileName(item: Item) {
    if (item.out?.keptOriginal) return item.file.name;
    return `${baseName(item.file.name)}-compressed.${EXTENSIONS[format]}`;
  }

  async function downloadAll() {
    for (const item of done) {
      downloadBlob(item.out!.blob, fileName(item));
      await new Promise((r) => setTimeout(r, 350)); // browsers allow multiple downloads when spaced out
    }
  }

  return (
    <div className="tool-section">
      <Dropzone accept="image/jpeg,image/png,image/webp,image/*" multiple icon="compress" title={items.length ? "Add more images" : "Drop images to compress"} hint="JPG, PNG or WebP · one or many at once" onFiles={addFiles} />

      <section className="control-group">
        <h3>Compression settings</h3>
        <div className="options-grid">
          <label className="field">
            Target size
            <span className="input-suffix">
              <input type="number" min={5} placeholder="no limit" value={targetKB} onChange={(e) => setTargetKB(e.target.value)} />
              <span>KB</span>
            </span>
          </label>
          <label className="field">
            Max dimensions
            <select value={maxSide} onChange={(e) => setMaxSide(e.target.value)}>
              {MAX_SIDES.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            Format
            <select value={format} onChange={(e) => setFormat(e.target.value as OutputFormat)}>
              <option value="image/jpeg">JPG — best for photos &amp; forms</option>
              <option value="image/webp">WebP — smallest files</option>
            </select>
          </label>
          {!(Number(targetKB) > 0) ? (
            <label className="field">
              Quality: {quality}%
              <input type="range" min={30} max={95} value={quality} onChange={(e) => setQuality(Number(e.target.value))} />
            </label>
          ) : (
            <label className="toggle field-toggle">
              <input type="checkbox" checked={allowShrink} onChange={(e) => setAllowShrink(e.target.checked)} />
              Shrink dimensions if needed to reach the target
            </label>
          )}
        </div>
        <div className="chip-row">
          <span className="muted small">Quick targets:</span>
          {TARGETS.map((t) => (
            <button key={t} type="button" className={targetKB === t ? "chip active" : "chip"} onClick={() => setTargetKB(t)}>
              {t} KB
            </button>
          ))}
          <button type="button" className={!targetKB ? "chip active" : "chip"} onClick={() => setTargetKB("")}>
            By quality
          </button>
        </div>
      </section>

      {items.length > 0 && (
        <>
          <div className="list-head">
            <span className="muted small">
              {items.length} image{items.length === 1 ? "" : "s"}
              {done.length > 0 && before > 0 && (
                <>
                  {" "}
                  · {formatBytes(before)} → <strong>{formatBytes(after)}</strong> ({Math.max(0, Math.round((1 - after / before) * 100))}% smaller)
                </>
              )}
            </span>
            <span style={{ display: "flex", gap: 8 }}>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setItems((c) => (c.forEach((i) => URL.revokeObjectURL(i.url)), []))}>
                Clear all
              </button>
              {done.length > 1 && (
                <button type="button" className="btn btn-primary btn-sm" disabled={busy} onClick={downloadAll}>
                  <Icon name="download" size={15} /> Download all ({done.length})
                </button>
              )}
            </span>
          </div>

          <ul className="file-list">
            {items.map((item) => {
              const out = item.out;
              const saved = out ? Math.round((1 - out.blob.size / item.file.size) * 100) : 0;
              return (
                <li key={item.id} className="file-row">
                  {/* eslint-disable-next-line @next/next/no-img-element -- local preview */}
                  <img src={item.url} alt="" className="file-thumb" />
                  <span className="file-name">
                    <strong>{item.file.name}</strong>
                    <span>
                      {item.status === "error"
                        ? item.error
                        : item.status !== "done" || !out
                          ? `${formatBytes(item.file.size)} · compressing…`
                          : out.keptOriginal
                            ? `${formatBytes(item.file.size)} · already small — original kept`
                            : `${formatBytes(item.file.size)} → ${formatBytes(out.blob.size)} (${saved}% smaller) · ${out.width}×${out.height}`}
                    </span>
                    {out && !out.hitTarget && <span className="result-warn">Couldn&apos;t reach {targetKB} KB — try a smaller max size or a bigger target.</span>}
                  </span>
                  <span className="file-actions">
                    {out && (
                      <button type="button" className="btn btn-primary btn-sm" onClick={() => downloadBlob(out.blob, fileName(item))}>
                        <Icon name="download" size={15} /> Download
                      </button>
                    )}
                    <button type="button" className="icon-btn" aria-label={`Remove ${item.file.name}`} onClick={() => remove(item.id)}>
                      <Icon name="trash" size={16} />
                    </button>
                  </span>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}
