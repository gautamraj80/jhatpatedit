"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import Icon from "@/components/Icon";
import CompareSlider from "@/components/tools/CompareSlider";
import Dropzone from "@/components/tools/Dropzone";
import { drawScaled, encodeCanvas, EXTENSIONS, type OutputFormat } from "@/lib/encode";
import { baseName, canvasToBlob, downloadBlob } from "@/lib/files";
import { formatBytes } from "@/lib/format";
import { formatUnit, fromPx, inputStep, toPx, type Unit } from "@/lib/units";

type SizeUnit = Unit | "percent";
type Output = { blob: Blob; url: string; width: number; height: number };

const UNIT_OPTIONS: { key: SizeUnit; label: string }[] = [
  { key: "px", label: "px" },
  { key: "percent", label: "%" },
  { key: "cm", label: "cm" },
  { key: "mm", label: "mm" },
  { key: "in", label: "inch" },
];

const QUICK = [
  { label: "25%", percent: 25 },
  { label: "50%", percent: 50 },
  { label: "75%", percent: 75 },
  { label: "1920 px wide", width: 1920 },
  { label: "1280 px wide", width: 1280 },
  { label: "800 px wide", width: 800 },
];

function formatFor(file: File): OutputFormat {
  if (file.type === "image/png") return "image/png";
  if (file.type === "image/webp") return "image/webp";
  return "image/jpeg";
}

export default function ImageResizer() {
  const [file, setFile] = useState<File | null>(null);
  const [source, setSource] = useState<ImageBitmap | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [outW, setOutW] = useState(0);
  const [outH, setOutH] = useState(0);
  const [unit, setUnit] = useState<SizeUnit>("px");
  const [dpi, setDpi] = useState(300);
  const [lock, setLock] = useState(true);
  const [format, setFormat] = useState<OutputFormat>("image/jpeg");
  const [quality, setQuality] = useState(90);
  const [wText, setWText] = useState("");
  const [hText, setHText] = useState("");
  const [output, setOutput] = useState<Output | null>(null);
  const [beforeUrl, setBeforeUrl] = useState<string | null>(null);
  const [view, setView] = useState<"result" | "compare">("result");
  const wInput = useRef<HTMLInputElement>(null);
  const hInput = useRef<HTMLInputElement>(null);
  const outRef = useRef<Output | null>(null);

  const aspect = source ? source.width / source.height : 1;

  async function load(files: File[]) {
    const picked = files[0];
    setError(null);
    try {
      const bitmap = await createImageBitmap(picked, { imageOrientation: "from-image" });
      source?.close();
      setSource(bitmap);
      setFile(picked);
      setOutW(bitmap.width);
      setOutH(bitmap.height);
      setFormat(formatFor(picked));
      setView("result");
      // A smaller "before" image for the comparison view.
      const scale = Math.min(1, 1200 / Math.max(bitmap.width, bitmap.height));
      const preview = drawScaled(bitmap, bitmap.width * scale, bitmap.height * scale, "image/jpeg");
      const url = URL.createObjectURL(await canvasToBlob(preview, "image/jpeg", 0.9));
      setBeforeUrl((old) => {
        if (old) URL.revokeObjectURL(old);
        return url;
      });
    } catch {
      setError("This file couldn't be opened. Use a JPG, PNG or WebP image.");
    }
  }

  // Value shown in a field for a pixel size, in the chosen unit.
  const display = (px: number, original: number) =>
    unit === "percent" ? String(Math.round((px / original) * 1000) / 10) : formatUnit(fromPx(px, unit, dpi), unit);

  useEffect(() => {
    if (!source) return;
    if (document.activeElement !== wInput.current) setWText(display(outW, source.width));
    if (document.activeElement !== hInput.current) setHText(display(outH, source.height));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- display depends on unit/dpi listed here
  }, [outW, outH, unit, dpi, source]);

  function type(axis: "w" | "h", text: string) {
    (axis === "w" ? setWText : setHText)(text);
    const value = Number(text);
    if (!source || !(value > 0)) return;
    const original = axis === "w" ? source.width : source.height;
    const px = Math.min(10000, Math.max(1, unit === "percent" ? Math.round((original * value) / 100) : toPx(value, unit, dpi)));
    if (axis === "w") {
      setOutW(px);
      if (lock) setOutH(Math.max(1, Math.round(px / aspect)));
    } else {
      setOutH(px);
      if (lock) setOutW(Math.max(1, Math.round(px * aspect)));
    }
  }

  function quick(q: (typeof QUICK)[number]) {
    if (!source) return;
    const w = "percent" in q && q.percent ? Math.round((source.width * q.percent) / 100) : Math.min(q.width ?? source.width, 10000);
    setOutW(w);
    setOutH(Math.max(1, Math.round(w / aspect)));
  }

  // Render the resized image whenever settings change.
  useEffect(() => {
    if (!source || outW < 1 || outH < 1) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      const canvas = drawScaled(source, outW, outH, format);
      const encoded = await encodeCanvas(canvas, format, { quality: quality / 100, dpi });
      canvas.width = canvas.height = 0;
      if (cancelled) return;
      const next = { blob: encoded.blob, url: URL.createObjectURL(encoded.blob), width: outW, height: outH };
      if (outRef.current) URL.revokeObjectURL(outRef.current.url);
      outRef.current = next;
      setOutput(next);
    }, 200);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [source, outW, outH, format, quality, dpi]);

  if (!source || !file) {
    return (
      <div className="tool-section">
        <Dropzone accept="image/jpeg,image/png,image/webp,image/*" icon="image" title="Drop an image to resize" hint="JPG, PNG or WebP · resize by pixels, %, cm, mm or inches" onFiles={load} />
        {error && <p className="alert alert-error">{error}</p>}
      </div>
    );
  }

  const ext = EXTENSIONS[format];
  const upscaling = outW > source.width || outH > source.height;

  return (
    <div className="editor">
      <div className="editor-stage">
        <div className="stage-toolbar">
          <div className="seg" role="tablist" aria-label="View">
            <button type="button" role="tab" aria-selected={view === "result"} className={view === "result" ? "active" : ""} onClick={() => setView("result")}>
              <Icon name="image" size={15} /> Result
            </button>
            <button type="button" role="tab" aria-selected={view === "compare"} className={view === "compare" ? "active" : ""} onClick={() => setView("compare")}>
              <Icon name="compare" size={15} /> Compare
            </button>
          </div>
          <span className="spacer" />
          <span className="muted small">
            {file.name} · {source.width}×{source.height} · {formatBytes(file.size)}
          </span>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => {
              source.close();
              setSource(null);
              setFile(null);
              setOutput(null);
            }}
          >
            Change image
          </button>
        </div>
        <div className="stage">
          {output && view === "compare" && beforeUrl ? (
            <CompareSlider before={beforeUrl} after={output.url} width={output.width} height={output.height} />
          ) : output ? (
            // eslint-disable-next-line @next/next/no-img-element -- local result preview
            <img src={output.url} alt="Resized result" className="stage-result" />
          ) : (
            <p className="muted">Resizing…</p>
          )}
        </div>
        {output && (
          <section className="result-card" aria-live="polite">
            <div className="result-stats">
              <span>
                Original <strong>{source.width}×{source.height}</strong> · {formatBytes(file.size)}
              </span>
              <span aria-hidden="true">→</span>
              <span>
                <strong>
                  {output.width}×{output.height}
                </strong>{" "}
                px
              </span>
              <span>
                <strong>
                  {formatUnit(fromPx(output.width, "cm", dpi), "cm")}×{formatUnit(fromPx(output.height, "cm", dpi), "cm")}
                </strong>{" "}
                cm at {dpi} DPI
              </span>
              <span>
                Size <strong>{formatBytes(output.blob.size)}</strong>
              </span>
            </div>
            {upscaling && <p className="result-warn">Making an image bigger than the original can't add detail — it may look soft.</p>}
            <button type="button" className="btn btn-primary btn-block" onClick={() => downloadBlob(output.blob, `${baseName(file.name)}-${output.width}x${output.height}.${ext}`)}>
              <Icon name="download" size={17} /> Download {ext.toUpperCase()}
            </button>
          </section>
        )}
      </div>

      <div className="controls">
        <section className="control-group">
          <h3>New size</h3>
          <div className="two-col">
            <label className="field">
              Unit
              <select value={unit} onChange={(e) => setUnit(e.target.value as SizeUnit)}>
                {UNIT_OPTIONS.map((u) => (
                  <option key={u.key} value={u.key}>
                    {u.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              Resolution
              <span className="input-suffix">
                <input type="number" min={50} max={1200} defaultValue={dpi} key={dpi} onBlur={(e) => Number(e.target.value) >= 50 && setDpi(Math.round(Number(e.target.value)))} onKeyDown={(e) => e.key === "Enter" && Number(e.currentTarget.value) >= 50 && setDpi(Math.round(Number(e.currentTarget.value)))} />
                <span>DPI</span>
              </span>
            </label>
          </div>
          <div className="two-col">
            <label className="field">
              Width
              <span className="input-suffix">
                <input ref={wInput} type="number" inputMode="decimal" min={0} step={unit === "percent" ? 1 : inputStep(unit)} value={wText} onChange={(e) => type("w", e.target.value)} onBlur={() => setWText(display(outW, source.width))} />
                <span>{unit === "percent" ? "%" : unit}</span>
              </span>
            </label>
            <label className="field">
              Height
              <span className="input-suffix">
                <input ref={hInput} type="number" inputMode="decimal" min={0} step={unit === "percent" ? 1 : inputStep(unit)} value={hText} onChange={(e) => type("h", e.target.value)} onBlur={() => setHText(display(outH, source.height))} />
                <span>{unit === "percent" ? "%" : unit}</span>
              </span>
            </label>
          </div>
          <label className="toggle">
            <input type="checkbox" checked={lock} onChange={(e) => setLock(e.target.checked)} />
            Keep proportions
          </label>
          <div className="chip-row">
            {QUICK.map((q) => (
              <button key={q.label} type="button" className="chip" onClick={() => quick(q)}>
                {q.label}
              </button>
            ))}
          </div>
        </section>

        <section className="control-group">
          <h3>Format</h3>
          <select value={format} onChange={(e) => setFormat(e.target.value as OutputFormat)} aria-label="Output format">
            <option value="image/jpeg">JPG</option>
            <option value="image/png">PNG</option>
            <option value="image/webp">WebP</option>
          </select>
          {format !== "image/png" && (
            <label className="range-row">
              Quality
              <input type="range" min={40} max={100} value={quality} onChange={(e) => setQuality(Number(e.target.value))} />
              <output>{quality}%</output>
            </label>
          )}
          <p className="muted small" style={{ margin: 0 }}>
            Need a file under a certain KB? Use the <Link href="/image-compressor">Image compressor</Link>.
          </p>
        </section>
      </div>
    </div>
  );
}
