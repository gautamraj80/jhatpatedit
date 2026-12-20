"use client";

import { type PointerEvent as ReactPointerEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";

import Icon from "@/components/Icon";
import CompareSlider from "@/components/tools/CompareSlider";
import Dropzone from "@/components/tools/Dropzone";
import { withDpi } from "@/lib/dpi";
import { baseName, canvasToBlob, downloadBlob } from "@/lib/files";
import { formatBytes } from "@/lib/format";
import { takeHandedOffImage } from "@/lib/handoff";
import { formatUnit, fromPx, inputStep, toPx, UNITS, type Unit } from "@/lib/units";

// ---------- Presets ----------

type Preset = {
  key: string;
  label: string;
  hint: string;
  width: number | null; // null = follow the crop
  height: number | null;
  minKB: number | null;
  maxKB: number | null;
  grayscale?: boolean;
  contrast?: number;
  unit?: Unit; // unit shown in the size fields (defaults to px)
  dpi?: number;
};

// Common sizes seen on Indian recruitment forms. Each notification sets its own rules, so users can change everything.
const PRESETS: Preset[] = [
  { key: "photo", label: "Passport-size photo", hint: "200 × 230 px · 20–50 KB", width: 200, height: 230, minKB: 20, maxKB: 50 },
  // 3.5 × 4.5 cm at 300 DPI = 413 × 531 px
  { key: "photo-cm", label: "Passport photo (cm)", hint: "3.5 × 4.5 cm · 300 DPI · 20–50 KB", width: 413, height: 531, minKB: 20, maxKB: 50, unit: "cm", dpi: 300 },
  { key: "signature", label: "Signature", hint: "140 × 60 px · 10–20 KB", width: 140, height: 60, minKB: 10, maxKB: 20, contrast: 120 },
  { key: "thumb", label: "Thumb impression", hint: "240 × 240 px · 20–50 KB", width: 240, height: 240, minKB: 20, maxKB: 50 },
  { key: "custom", label: "Custom", hint: "Free crop, your own size", width: null, height: null, minKB: null, maxKB: null },
];

type Rect = { x: number; y: number; w: number; h: number };
type Corner = "nw" | "ne" | "sw" | "se";
type Drag = { mode: "move" | Corner; startX: number; startY: number; start: Rect };
type Format = "image/jpeg" | "image/png" | "image/webp";
type Result = { blob: Blob; url: string; width: number; height: number; quality: number | null; hitTarget: boolean };

const MIN_CROP = 20;
const EXT: Record<Format, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

/** Largest rectangle with the given aspect ratio, centred in a W×H image. */
function centredRect(W: number, H: number, aspect: number | null): Rect {
  if (!aspect) return { x: 0, y: 0, w: W, h: H };
  let w = W;
  let h = w / aspect;
  if (h > H) {
    h = H;
    w = h * aspect;
  }
  return { x: (W - w) / 2, y: (H - h) / 2, w, h };
}

/** Draws the image rotated (multiples of 90°) and optionally mirrored. */
function orient(source: ImageBitmap, rotation: number, flip: boolean): HTMLCanvasElement {
  const swap = rotation % 180 !== 0;
  const canvas = document.createElement("canvas");
  canvas.width = swap ? source.height : source.width;
  canvas.height = swap ? source.width : source.height;
  const ctx = canvas.getContext("2d")!;
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate((rotation * Math.PI) / 180);
  if (flip) ctx.scale(-1, 1);
  ctx.drawImage(source, -source.width / 2, -source.height / 2);
  return canvas;
}

/** Brightness / contrast / greyscale applied pixel by pixel (works in every browser). */
function adjust(ctx: CanvasRenderingContext2D, w: number, h: number, brightness: number, contrast: number, grayscale: boolean) {
  if (brightness === 100 && contrast === 100 && !grayscale) return;
  const image = ctx.getImageData(0, 0, w, h);
  const d = image.data;
  const b = brightness / 100;
  const c = contrast / 100;
  for (let i = 0; i < d.length; i += 4) {
    let r = (d[i] * b - 128) * c + 128;
    let g = (d[i + 1] * b - 128) * c + 128;
    let bl = (d[i + 2] * b - 128) * c + 128;
    if (grayscale) r = g = bl = 0.299 * r + 0.587 * g + 0.114 * bl;
    d[i] = r;
    d[i + 1] = g;
    d[i + 2] = bl;
  }
  ctx.putImageData(image, 0, 0);
}

export default function ImageEditor() {
  const [fileName, setFileName] = useState("");
  const [fileSize, setFileSize] = useState(0);
  const [view, setView] = useState<"edit" | "compare">("edit");
  const [beforeUrl, setBeforeUrl] = useState<string | null>(null);
  const [source, setSource] = useState<ImageBitmap | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [rotation, setRotation] = useState(0);
  const [flip, setFlip] = useState(false);
  const [preset, setPreset] = useState<Preset>(PRESETS[0]);
  const [crop, setCrop] = useState<Rect | null>(null);
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [grayscale, setGrayscale] = useState(false);
  const [outW, setOutW] = useState(200);
  const [outH, setOutH] = useState(230);
  const [unit, setUnit] = useState<Unit>("px");
  const [dpi, setDpi] = useState(300);
  const [widthText, setWidthText] = useState("200");
  const [heightText, setHeightText] = useState("230");
  const widthInput = useRef<HTMLInputElement>(null);
  const heightInput = useRef<HTMLInputElement>(null);
  const [format, setFormat] = useState<Format>("image/jpeg");
  const [quality, setQuality] = useState(85);
  const [maxKB, setMaxKB] = useState<string>("50");
  const [result, setResult] = useState<Result | null>(null);
  const [busy, setBusy] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<HTMLCanvasElement>(null);
  const [scale, setScale] = useState(1);
  const drag = useRef<Drag | null>(null);

  const oriented = useMemo(() => (source ? orient(source, rotation, flip) : null), [source, rotation, flip]);
  const aspect = preset.width && preset.height ? preset.width / preset.height : null;

  // Draw the oriented image into the visible canvas and track its on-screen scale.
  useEffect(() => {
    const view = viewRef.current;
    if (!view || !oriented) return;
    view.width = oriented.width;
    view.height = oriented.height;
    view.getContext("2d")!.drawImage(oriented, 0, 0);
    const update = () => setScale(view.clientWidth / oriented.width || 1);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(view);
    return () => observer.disconnect();
  }, [oriented]);

  // Reset the crop when the image, its orientation or the preset's shape changes.
  useEffect(() => {
    if (oriented) setCrop(centredRect(oriented.width, oriented.height, aspect));
  }, [oriented, aspect]);

  // In custom mode the output follows the crop's shape.
  useEffect(() => {
    if (preset.width || !crop) return;
    const w = Math.round(Math.min(crop.w, 1600));
    setOutW(w);
    setOutH(Math.round((w * crop.h) / crop.w));
  }, [crop, preset]);

  // Show the pixel size in the chosen unit; skip a field while it's being typed in.
  useEffect(() => {
    if (document.activeElement !== widthInput.current) setWidthText(formatUnit(fromPx(outW, unit, dpi), unit));
    if (document.activeElement !== heightInput.current) setHeightText(formatUnit(fromPx(outH, unit, dpi), unit));
  }, [outW, outH, unit, dpi]);

  function typeSize(axis: "w" | "h", text: string) {
    (axis === "w" ? setWidthText : setHeightText)(text);
    const value = Number(text);
    if (!(value > 0)) return;
    const px = Math.min(8000, toPx(value, unit, dpi));
    (axis === "w" ? setOutW : setOutH)(px);
  }

  function changeDpi(text: string) {
    const next = Math.round(Number(text));
    if (!(next >= 50 && next <= 1200)) return;
    // Keep the physical size (cm/mm/in) the same when DPI changes.
    if (unit !== "px") {
      setOutW((w) => Math.max(1, Math.round((w * next) / dpi)));
      setOutH((h) => Math.max(1, Math.round((h * next) / dpi)));
    }
    setDpi(next);
  }

  async function loadFile(file: File) {
    setLoadError(null);
    setResult(null);
    try {
      const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
      source?.close();
      setSource(bitmap);
      setFileName(file.name);
      setFileSize(file.size);
      setView("edit");
      setRotation(0);
      setFlip(false);
    } catch {
      setLoadError("This file couldn't be opened. Use a JPG, PNG or WebP image (HEIC photos from iPhones need converting first).");
    }
  }

  function choosePreset(next: Preset) {
    setPreset(next);
    if (next.width && next.height) {
      setOutW(next.width);
      setOutH(next.height);
    }
    if (next.unit) setUnit(next.unit);
    if (next.dpi) setDpi(next.dpi);
    setMaxKB(next.maxKB ? String(next.maxKB) : "");
    setGrayscale(next.grayscale ?? false);
    setContrast(next.contrast ?? 100);
    if (next.key !== "custom" && format === "image/png") setFormat("image/jpeg");
  }

  // ---------- Crop dragging ----------

  function pointer(event: ReactPointerEvent) {
    const box = stageRef.current!.getBoundingClientRect();
    return { x: (event.clientX - box.left) / scale, y: (event.clientY - box.top) / scale };
  }

  function startDrag(event: ReactPointerEvent<HTMLElement>, mode: Drag["mode"]) {
    if (!crop) return;
    event.preventDefault();
    event.stopPropagation();
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    const p = pointer(event);
    drag.current = { mode, startX: p.x, startY: p.y, start: crop };
  }

  function onDrag(event: ReactPointerEvent<HTMLElement>) {
    const d = drag.current;
    if (!d || !oriented) return;
    const W = oriented.width;
    const H = oriented.height;
    const p = pointer(event);
    const r = d.start;
    if (d.mode === "move") {
      setCrop({ ...r, x: clamp(r.x + p.x - d.startX, 0, W - r.w), y: clamp(r.y + p.y - d.startY, 0, H - r.h) });
      return;
    }
    const dirX = d.mode.includes("e") ? 1 : -1;
    const dirY = d.mode.includes("s") ? 1 : -1;
    const ax = dirX > 0 ? r.x : r.x + r.w; // opposite corner stays fixed
    const ay = dirY > 0 ? r.y : r.y + r.h;
    const maxW = dirX > 0 ? W - ax : ax;
    const maxH = dirY > 0 ? H - ay : ay;
    let w = clamp((p.x - ax) * dirX, MIN_CROP, maxW);
    let h = clamp((p.y - ay) * dirY, MIN_CROP, maxH);
    if (aspect) {
      if (w / h > aspect) w = h * aspect;
      else h = w / aspect;
    }
    setCrop({ x: dirX > 0 ? ax : ax - w, y: dirY > 0 ? ay : ay - h, w, h });
  }

  function endDrag() {
    drag.current = null;
  }

  // ---------- Rendering the output ----------

  const render = useCallback(async (): Promise<Result | null> => {
    if (!oriented || !crop || outW < 1 || outH < 1) return null;
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(outW);
    canvas.height = Math.round(outH);
    const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
    ctx.imageSmoothingQuality = "high";
    if (format === "image/jpeg") {
      ctx.fillStyle = "#ffffff"; // JPEG has no transparency
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.drawImage(oriented, crop.x, crop.y, crop.w, crop.h, 0, 0, canvas.width, canvas.height);
    adjust(ctx, canvas.width, canvas.height, brightness, contrast, grayscale);

    const limit = Number(maxKB) > 0 ? Number(maxKB) * 1024 : null;
    // Every encoded file carries the DPI, so it reports the intended print size (e.g. 3.5 × 4.5 cm).
    const encode = async (q?: number) => withDpi(await canvasToBlob(canvas, format, q), dpi);
    let blob: Blob;
    let used: number | null = null;
    let hitTarget = true;
    if (format === "image/png") {
      blob = await encode();
      hitTarget = !limit || blob.size <= limit;
    } else if (limit) {
      // Binary-search the highest quality that still fits under the size limit.
      let lo = 0.05;
      let hi = 1;
      let best: Blob | null = null;
      let bestQ = lo;
      // Try full quality first: small forms images often fit under the limit even at 100%.
      const full = await encode(1);
      if (full.size <= limit) {
        return { blob: full, url: URL.createObjectURL(full), width: canvas.width, height: canvas.height, quality: 1, hitTarget: true };
      }
      for (let i = 0; i < 8; i++) {
        const mid = (lo + hi) / 2;
        const attempt = await encode(mid);
        if (attempt.size <= limit) {
          best = attempt;
          bestQ = mid;
          lo = mid;
        } else hi = mid;
      }
      if (best) {
        blob = best;
        used = bestQ;
      } else {
        blob = await encode(0.05);
        used = 0.05;
        hitTarget = false;
      }
    } else {
      used = quality / 100;
      blob = await encode(used);
    }
    return { blob, url: URL.createObjectURL(blob), width: canvas.width, height: canvas.height, quality: used, hitTarget };
  }, [oriented, crop, outW, outH, format, brightness, contrast, grayscale, maxKB, quality, dpi]);

  // Re-render shortly after any change, so the size and preview are always current.
  useEffect(() => {
    if (!oriented || !crop) return;
    let cancelled = false;
    setBusy(true);
    const timer = setTimeout(async () => {
      const next = await render().catch(() => null);
      if (cancelled) {
        if (next) URL.revokeObjectURL(next.url);
        return;
      }
      setResult((previous) => {
        if (previous) URL.revokeObjectURL(previous.url);
        return next;
      });
      setBusy(false);
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [render, oriented, crop]);

  // Open an image passed from another tool (e.g. the background remover).
  useEffect(() => {
    const handed = takeHandedOffImage();
    if (handed) void loadFile(handed);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once on mount
  }, []);

  // "Before" image for the comparison: the selected area of the original, unedited and uncompressed.
  useEffect(() => {
    if (view !== "compare" || !oriented || !crop) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      const canvas = document.createElement("canvas");
      const w = Math.max(1, Math.round(Math.min(crop.w, 1200)));
      canvas.width = w;
      canvas.height = Math.max(1, Math.round((w * crop.h) / crop.w));
      const ctx = canvas.getContext("2d")!;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(oriented, crop.x, crop.y, crop.w, crop.h, 0, 0, canvas.width, canvas.height);
      const blob = await canvasToBlob(canvas, "image/jpeg", 0.95);
      if (cancelled) return;
      const url = URL.createObjectURL(blob);
      setBeforeUrl((previous) => {
        if (previous) URL.revokeObjectURL(previous);
        return url;
      });
    }, 150);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [view, oriented, crop]);

  if (!source || !oriented) {
    return (
      <div className="tool-section">
        <Dropzone accept="image/jpeg,image/png,image/webp,image/*" icon="image" title="Drop your photo or signature here" hint="JPG, PNG or WebP · stays on your device" onFiles={(files) => loadFile(files[0])} />
        {loadError && <p className="alert alert-error">{loadError}</p>}
      </div>
    );
  }

  const tooSmall = result && preset.minKB && result.blob.size < preset.minKB * 1024;
  const outName = `${baseName(fileName) || "image"}-${preset.key}.${EXT[format]}`;

  return (
    <div className="editor">
      <div className="editor-stage">
        <div className="stage-toolbar">
          <div className="seg" role="tablist" aria-label="View">
            <button type="button" role="tab" aria-selected={view === "edit"} className={view === "edit" ? "active" : ""} onClick={() => setView("edit")}>
              <Icon name="crop" size={15} /> Edit
            </button>
            <button type="button" role="tab" aria-selected={view === "compare"} className={view === "compare" ? "active" : ""} onClick={() => setView("compare")}>
              <Icon name="compare" size={15} /> Compare
            </button>
          </div>
          <button type="button" className="icon-btn" title="Rotate left" aria-label="Rotate left" onClick={() => setRotation((r) => (r + 270) % 360)}>
            <Icon name="rotateLeft" size={18} />
          </button>
          <button type="button" className="icon-btn" title="Rotate right" aria-label="Rotate right" onClick={() => setRotation((r) => (r + 90) % 360)}>
            <Icon name="rotateRight" size={18} />
          </button>
          <button type="button" className="icon-btn" title="Mirror" aria-label="Mirror" onClick={() => setFlip((f) => !f)}>
            <Icon name="flip" size={18} />
          </button>
          <button type="button" className="icon-btn" title="Reset crop" aria-label="Reset crop" onClick={() => setCrop(centredRect(oriented.width, oriented.height, aspect))}>
            <Icon name="crop" size={17} />
          </button>
          <span className="spacer" />
          <span className="muted small">
            {fileName} · {oriented.width}×{oriented.height}
          </span>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => {
              source.close();
              setSource(null);
              setResult(null);
            }}
          >
            Change image
          </button>
        </div>
        {view === "compare" && (
          <div className="stage">
            {beforeUrl && result ? (
              <CompareSlider before={beforeUrl} after={result.url} width={result.width} height={result.height} />
            ) : (
              <p className="muted">Preparing comparison…</p>
            )}
          </div>
        )}
        {/* Kept mounted while comparing so the canvas keeps its drawing. */}
        <div className="stage" hidden={view !== "edit"}>
          <div className="stage-inner" ref={stageRef} onPointerMove={onDrag} onPointerUp={endDrag} onPointerCancel={endDrag}>
            <canvas ref={viewRef} aria-label="Image being edited" />
            {crop && (
              <div
                className="crop-box"
                style={{ left: crop.x * scale, top: crop.y * scale, width: crop.w * scale, height: crop.h * scale }}
                onPointerDown={(e) => startDrag(e, "move")}
              >
                {(["nw", "ne", "sw", "se"] as Corner[]).map((corner) => (
                  <span key={corner} className={`crop-handle ${corner}`} onPointerDown={(e) => startDrag(e, corner)} />
                ))}
              </div>
            )}
          </div>
        </div>
        <p className="muted small">
          {view === "edit"
            ? "Drag the box to choose the area; drag a corner to resize it. Switch to Compare to check the result."
            : "Slide to compare the original (left) with your edited, compressed file (right). Small files are shown enlarged so you can spot blur or blockiness."}
        </p>
        <section className="result-card" aria-live="polite">
          {result ? (
            <>
              {view === "edit" && (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element -- local blob preview */}
                  <img src={result.url} alt="Result preview" className="result-preview" />
                </>
              )}
              <div className="result-stats">
                <span>
                  Original <strong>{formatBytes(fileSize)}</strong> · {oriented.width}×{oriented.height}
                </span>
                <span aria-hidden="true">→</span>
                <span>
                  Size <strong>{formatBytes(result.blob.size)}</strong>
                </span>
                <span>
                  <strong>
                    {result.width}×{result.height}
                  </strong>{" "}
                  px
                </span>
                <span>
                  <strong>
                    {formatUnit(fromPx(result.width, "cm", dpi), "cm")}×{formatUnit(fromPx(result.height, "cm", dpi), "cm")}
                  </strong>{" "}
                  cm at {dpi} DPI
                </span>
                {result.quality != null && (
                  <span>
                    Quality <strong>{Math.round(result.quality * 100)}%</strong>
                  </span>
                )}
                {fileSize > result.blob.size && (
                  <span className="text-ok">{Math.round((1 - result.blob.size / fileSize) * 100)}% smaller</span>
                )}
              </div>
              {!result.hitTarget && <p className="result-warn">Couldn&apos;t get under {maxKB} KB at this size. Reduce the width/height or allow a bigger file.</p>}
              {tooSmall && <p className="result-warn">Under {preset.minKB} KB — some forms reject files that small. Raise the max size or the dimensions.</p>}
              <button type="button" className="btn btn-primary btn-block" disabled={busy} onClick={() => downloadBlob(result.blob, outName)}>
                <Icon name="download" size={17} /> {busy ? "Updating…" : `Download ${EXT[format].toUpperCase()}`}
              </button>
            </>
          ) : (
            <p className="muted small" style={{ margin: 0 }}>
              Preparing…
            </p>
          )}
        </section>
      </div>

      <div className="controls">
        <section className="control-group">
          <h3>1. What is it for?</h3>
          <div className="preset-list">
            {PRESETS.map((p) => (
              <button key={p.key} type="button" className={p.key === preset.key ? "preset active" : "preset"} onClick={() => choosePreset(p)}>
                <strong>{p.label}</strong>
                <span>{p.hint}</span>
              </button>
            ))}
          </div>
          <p className="muted small" style={{ margin: 0 }}>
            Common sizes only — always check the exact size in your notification.
          </p>
        </section>

        <section className="control-group">
          <h3>2. Adjust</h3>
          <label className="range-row">
            Brightness
            <input type="range" min={50} max={150} value={brightness} onChange={(e) => setBrightness(Number(e.target.value))} />
            <output>{brightness}%</output>
          </label>
          <label className="range-row">
            Contrast
            <input type="range" min={50} max={180} value={contrast} onChange={(e) => setContrast(Number(e.target.value))} />
            <output>{contrast}%</output>
          </label>
          <label className="toggle">
            <input type="checkbox" checked={grayscale} onChange={(e) => setGrayscale(e.target.checked)} />
            Black &amp; white
          </label>
        </section>

        <section className="control-group">
          <h3>3. Size &amp; format</h3>
          <div className="two-col">
            <label className="field">
              Unit
              <select value={unit} onChange={(e) => setUnit(e.target.value as Unit)}>
                {UNITS.map((u) => (
                  <option key={u.key} value={u.key}>
                    {u.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              Resolution
              <span className="input-suffix">
                <input type="number" min={50} max={1200} step={1} defaultValue={dpi} key={dpi} onBlur={(e) => changeDpi(e.target.value)} onKeyDown={(e) => e.key === "Enter" && changeDpi(e.currentTarget.value)} />
                <span>DPI</span>
              </span>
            </label>
          </div>
          <div className="two-col">
            <label className="field">
              Width
              <span className="input-suffix">
                <input ref={widthInput} type="number" inputMode="decimal" min={0} step={inputStep(unit)} value={widthText} onChange={(e) => typeSize("w", e.target.value)} onBlur={() => setWidthText(formatUnit(fromPx(outW, unit, dpi), unit))} />
                <span>{unit}</span>
              </span>
            </label>
            <label className="field">
              Height
              <span className="input-suffix">
                <input ref={heightInput} type="number" inputMode="decimal" min={0} step={inputStep(unit)} value={heightText} onChange={(e) => typeSize("h", e.target.value)} onBlur={() => setHeightText(formatUnit(fromPx(outH, unit, dpi), unit))} />
                <span>{unit}</span>
              </span>
            </label>
          </div>
          {unit !== "px" ? (
            <p className="muted small size-note">
              = <strong>{outW} × {outH} px</strong> at {dpi} DPI. The DPI is saved in the file, so it prints at this size.
            </p>
          ) : (
            <p className="muted small size-note">
              = {formatUnit(fromPx(outW, "cm", dpi), "cm")} × {formatUnit(fromPx(outH, "cm", dpi), "cm")} cm when printed at {dpi} DPI.
            </p>
          )}
          <div className="two-col">
            <label className="field">
              Format
              <select value={format} onChange={(e) => setFormat(e.target.value as Format)}>
                <option value="image/jpeg">JPG</option>
                <option value="image/png">PNG</option>
                <option value="image/webp">WebP</option>
              </select>
            </label>
            <label className="field">
              Max size
              <span className="input-suffix">
                <input type="number" min={1} placeholder="none" value={maxKB} disabled={format === "image/png"} onChange={(e) => setMaxKB(e.target.value)} />
                <span>KB</span>
              </span>
            </label>
          </div>
          {format !== "image/png" && !(Number(maxKB) > 0) && (
            <label className="range-row">
              Quality
              <input type="range" min={10} max={100} value={quality} onChange={(e) => setQuality(Number(e.target.value))} />
              <output>{quality}%</output>
            </label>
          )}
          {format === "image/png" && <p className="muted small" style={{ margin: 0 }}>PNG is lossless, so a size limit can&apos;t be targeted. Use JPG for forms.</p>}
        </section>
      </div>
    </div>
  );
}
