"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import Icon from "@/components/Icon";
import CompareSlider from "@/components/tools/CompareSlider";
import Dropzone from "@/components/tools/Dropzone";
import { baseName, canvasToBlob, downloadBlob } from "@/lib/files";
import { formatBytes } from "@/lib/format";
import { handOffImage } from "@/lib/handoff";

// Larger images are scaled down before processing: plenty for forms, and fast on phones.
const MAX_SIDE = 1600;

type Mode = "person" | "ink";

const MODES: { key: Mode; label: string; hint: string }[] = [
  { key: "person", label: "Person photo", hint: "Passport photos, selfies" },
  { key: "ink", label: "Signature / document", hint: "Ink on paper, handwriting" },
];

const BACKGROUNDS = [
  { key: "transparent", label: "Transparent", color: null },
  { key: "white", label: "White", color: "#ffffff" },
  { key: "blue", label: "Light blue", color: "#dbeafe" },
  { key: "custom", label: "Custom", color: null },
] as const;
type BackgroundKey = (typeof BACKGROUNDS)[number]["key"];

const INK_COLOURS = [
  { key: "original", label: "Original", rgb: null },
  { key: "black", label: "Black", rgb: [17, 17, 17] },
  { key: "blue", label: "Blue", rgb: [23, 37, 120] },
] as const;
type InkKey = (typeof INK_COLOURS)[number]["key"];

/** The loaded image plus per-mode analysis, computed once and reused while options change. */
type Prepared = {
  canvas: HTMLCanvasElement;
  pixels: Uint8ClampedArray;
  beforeUrl: string;
  person?: Float32Array; // 0–1, how likely each pixel is part of a person (AI model)
  personCoverage?: number;
  darkness?: Float32Array; // how much darker each pixel is than the paper around it (0–1)
};
type Output = { blob: Blob; url: string };

// ---------- Person mode: MediaPipe selfie segmentation, served by this site ----------

type Segmenter = import("@mediapipe/tasks-vision").ImageSegmenter;
let segmenterPromise: Promise<Segmenter> | null = null;

function loadSegmenter(): Promise<Segmenter> {
  segmenterPromise ??= (async () => {
    const { FilesetResolver, ImageSegmenter } = await import("@mediapipe/tasks-vision");
    const fileset = await FilesetResolver.forVisionTasks("/mediapipe");
    const options = (delegate: "GPU" | "CPU") => ({
      baseOptions: { modelAssetPath: "/models/selfie_multiclass_256x256.tflite", delegate },
      runningMode: "IMAGE" as const,
      outputConfidenceMasks: true,
      outputCategoryMask: false,
    });
    try {
      return await ImageSegmenter.createFromOptions(fileset, options("GPU"));
    } catch {
      return await ImageSegmenter.createFromOptions(fileset, options("CPU"));
    }
  })().catch((error) => {
    segmenterPromise = null;
    throw error;
  });
  return segmenterPromise;
}

async function analysePerson(p: Prepared): Promise<void> {
  const { width, height } = p.canvas;
  const segmenter = await loadSegmenter();
  const result = segmenter.segment(p.canvas);
  try {
    const mask = result.confidenceMasks?.[0]; // category 0 = background
    if (!mask) throw new Error("No mask");
    const background = mask.getAsFloat32Array();
    const person = new Float32Array(width * height);
    let found = 0;
    for (let y = 0; y < height; y++) {
      const my = Math.min(mask.height - 1, Math.floor((y * mask.height) / height));
      for (let x = 0; x < width; x++) {
        const mx = Math.min(mask.width - 1, Math.floor((x * mask.width) / width));
        const value = 1 - background[my * mask.width + mx];
        person[y * width + x] = value;
        if (value > 0.5) found++;
      }
    }
    p.person = person;
    p.personCoverage = found / person.length;
  } finally {
    result.close();
  }
}

// ---------- Ink mode: compare each pixel with the local paper brightness ----------

/**
 * For each pixel, how much darker it is than the average of its neighbourhood (relative, 0–1).
 * Using a local average (not one global cut-off) copes with shadows and uneven lighting.
 */
function analyseInk(p: Prepared): void {
  const { width: w, height: h } = p.canvas;
  const d = p.pixels;
  const gray = new Float32Array(w * h);
  for (let i = 0; i < gray.length; i++) gray[i] = 0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2];

  // Summed-area table for fast box averages.
  const W = w + 1;
  const sat = new Float64Array(W * (h + 1));
  for (let y = 1; y <= h; y++) {
    let row = 0;
    for (let x = 1; x <= w; x++) {
      row += gray[(y - 1) * w + (x - 1)];
      sat[y * W + x] = sat[(y - 1) * W + x] + row;
    }
  }
  const r = Math.max(8, Math.min(40, Math.round(Math.max(w, h) / 40)));
  const darkness = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    const y0 = Math.max(0, y - r);
    const y1 = Math.min(h, y + r + 1);
    for (let x = 0; x < w; x++) {
      const x0 = Math.max(0, x - r);
      const x1 = Math.min(w, x + r + 1);
      const sum = sat[y1 * W + x1] - sat[y0 * W + x1] - sat[y1 * W + x0] + sat[y0 * W + x0];
      const mean = sum / ((x1 - x0) * (y1 - y0));
      darkness[y * w + x] = mean > 1 ? Math.max(0, (mean - gray[y * w + x]) / mean) : 0;
    }
  }
  p.darkness = darkness;
}

// ---------- Compose the output ----------

type Settings = {
  mode: Mode;
  keep: number; // person: 20–80
  softness: number; // person: soft edge 2–60
  sensitivity: number; // ink: 1–40 (higher picks up lighter strokes)
  ink: InkKey;
  color: string | null;
  format: "image/png" | "image/jpeg";
};

const smooth = (t: number) => {
  const c = Math.min(1, Math.max(0, t));
  return c * c * (3 - 2 * c);
};

async function compose(p: Prepared, s: Settings): Promise<Blob> {
  const { width, height } = p.canvas;
  const image = new ImageData(new Uint8ClampedArray(p.pixels), width, height);
  const data = image.data;
  if (s.mode === "person" && p.person) {
    const threshold = 1 - s.keep / 100;
    const span = Math.max(s.softness / 100, 0.001);
    const lo = threshold - span / 2;
    for (let i = 0; i < p.person.length; i++) data[i * 4 + 3] = Math.round(smooth((p.person[i] - lo) / span) * 255);
  } else if (s.mode === "ink" && p.darkness) {
    // A pixel this much darker than its surroundings counts as ink; a narrow ramp keeps strokes smooth.
    const cut = (42 - s.sensitivity) / 200; // sensitivity 1–40 -> 0.205–0.01
    const ramp = Math.max(0.03, cut * 0.6);
    const rgb = INK_COLOURS.find((c) => c.key === s.ink)!.rgb;
    for (let i = 0; i < p.darkness.length; i++) {
      const alpha = smooth((p.darkness[i] - cut) / ramp + 0.5);
      data[i * 4 + 3] = Math.round(alpha * 255);
      if (rgb) {
        data[i * 4] = rgb[0];
        data[i * 4 + 1] = rgb[1];
        data[i * 4 + 2] = rgb[2];
      }
    }
  }
  const cut = document.createElement("canvas");
  cut.width = width;
  cut.height = height;
  cut.getContext("2d")!.putImageData(image, 0, 0);
  if (!s.color) return canvasToBlob(cut, "image/png");

  const out = document.createElement("canvas");
  out.width = width;
  out.height = height;
  const ctx = out.getContext("2d")!;
  ctx.fillStyle = s.color;
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(cut, 0, 0);
  return canvasToBlob(out, s.format, s.format === "image/jpeg" ? 0.92 : undefined);
}

async function load(file: File): Promise<Prepared> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  const beforeUrl = URL.createObjectURL(await canvasToBlob(canvas, "image/jpeg", 0.92));
  return { canvas, pixels, beforeUrl };
}

// ---------- Component ----------

export default function BackgroundRemover() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("person");
  const [file, setFile] = useState<File | null>(null);
  const [prepared, setPrepared] = useState<Prepared | null>(null);
  const [analysed, setAnalysed] = useState(0); // bumps when an analysis finishes
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [background, setBackground] = useState<BackgroundKey>("white");
  const [custom, setCustom] = useState("#f5f5f5");
  const [keep, setKeep] = useState(50);
  const [softness, setSoftness] = useState(30);
  const [sensitivity, setSensitivity] = useState(24);
  const [ink, setInk] = useState<InkKey>("original");
  const [format, setFormat] = useState<"image/png" | "image/jpeg">("image/jpeg");
  const [output, setOutput] = useState<Output | null>(null);
  const outputRef = useRef<Output | null>(null);

  const chosen = BACKGROUNDS.find((b) => b.key === background)!;
  const color = background === "custom" ? custom : chosen.color;
  const effectiveFormat = color ? format : "image/png"; // transparency needs PNG

  async function choose(files: File[]) {
    const picked = files[0];
    setError(null);
    setOutput(null);
    setPrepared((old) => {
      if (old) URL.revokeObjectURL(old.beforeUrl);
      return null;
    });
    setFile(picked);
    try {
      setPrepared(await load(picked));
    } catch {
      setError("Couldn't open this image. Use a JPG, PNG or WebP photo.");
    }
  }

  // Run the analysis the current mode needs (once per image per mode).
  useEffect(() => {
    if (!prepared) return;
    if (mode === "ink" && !prepared.darkness) {
      setStatus("Finding the ink…");
      // Let the status paint before the (short) blocking calculation.
      const timer = setTimeout(() => {
        analyseInk(prepared);
        setStatus(null);
        setAnalysed((n) => n + 1);
      }, 30);
      return () => clearTimeout(timer);
    }
    if (mode === "person" && !prepared.person) {
      let cancelled = false;
      setStatus(segmenterPromise ? "Finding the person…" : "Loading the person-detection model (first time only, about 16 MB)…");
      analysePerson(prepared)
        .then(() => !cancelled && setAnalysed((n) => n + 1))
        .catch(() => !cancelled && setError("Couldn't run person detection on this device. Reload the page and try again."))
        .finally(() => !cancelled && setStatus(null));
      return () => {
        cancelled = true;
      };
    }
  }, [prepared, mode]);

  const ready = prepared && (mode === "person" ? prepared.person : prepared.darkness);

  // Re-compose whenever an option changes.
  useEffect(() => {
    if (!prepared || !ready) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      const blob = await compose(prepared, { mode, keep, softness, sensitivity, ink, color, format: effectiveFormat });
      if (cancelled) return;
      const next = { blob, url: URL.createObjectURL(blob) };
      if (outputRef.current) URL.revokeObjectURL(outputRef.current.url);
      outputRef.current = next;
      setOutput(next);
    }, 100);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [prepared, ready, analysed, mode, keep, softness, sensitivity, ink, color, effectiveFormat]);

  function sendToEditor() {
    if (!output || !file) return;
    handOffImage(new File([output.blob], `${baseName(file.name)}-no-bg.${effectiveFormat === "image/png" ? "png" : "jpg"}`, { type: effectiveFormat }));
    router.push("/");
  }

  const modePicker = (
    <div className="seg" role="tablist" aria-label="What is in the photo?">
      {MODES.map((m) => (
        <button key={m.key} type="button" role="tab" aria-selected={mode === m.key} className={mode === m.key ? "active" : ""} disabled={status != null} onClick={() => setMode(m.key)}>
          <Icon name={m.key === "person" ? "user" : "file"} size={15} /> {m.label}
        </button>
      ))}
    </div>
  );

  if (!file) {
    return (
      <div className="tool-section">
        <div className="mode-row">
          <span className="small muted">What&apos;s in the photo?</span>
          {modePicker}
        </div>
        <Dropzone
          accept="image/jpeg,image/png,image/webp,image/*"
          icon="image"
          title={mode === "person" ? "Drop a photo of a person" : "Drop a photo of your signature or document"}
          hint={mode === "person" ? "Passport photos and selfies · stays on your device" : "Ink on paper — the paper becomes clean white or transparent · stays on your device"}
          onFiles={choose}
        />
        {error && <p className="alert alert-error">{error}</p>}
      </div>
    );
  }

  const ext = effectiveFormat === "image/png" ? "png" : "jpg";
  const noPerson = mode === "person" && prepared?.personCoverage != null && prepared.personCoverage < 0.03;

  return (
    <div className="editor">
      <div className="editor-stage">
        <div className="stage-toolbar">
          {modePicker}
          <span className="spacer" />
          <span className="muted small">
            {file.name} · {formatBytes(file.size)}
          </span>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            disabled={status != null}
            onClick={() => {
              setFile(null);
              setOutput(null);
            }}
          >
            Change image
          </button>
        </div>
        <div className="stage">
          {status ? (
            <div className="stage-status">
              <span className="spinner" aria-hidden="true" />
              <p>{status}</p>
            </div>
          ) : error ? (
            <p className="alert alert-error">{error}</p>
          ) : prepared && output ? (
            <CompareSlider before={prepared.beforeUrl} after={output.url} width={prepared.canvas.width} height={prepared.canvas.height} checker={!color} />
          ) : (
            <p className="muted">Preparing…</p>
          )}
        </div>
        <p className="muted small">
          {mode === "person"
            ? "Slide to compare. Works best when the person stands out clearly from the background."
            : "Slide to compare. Raise sensitivity if light strokes disappear; lower it if specks of paper texture remain."}
        </p>
        {output && prepared && (
          <section className="result-card" aria-live="polite">
            {noPerson && (
              <div className="switch-hint">
                <p className="result-warn">We couldn&apos;t find a person in this photo. Is it a signature or a document?</p>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setMode("ink")}>
                  <Icon name="file" size={15} /> Switch to Signature / document
                </button>
              </div>
            )}
            <div className="result-stats">
              <span>
                <strong>
                  {prepared.canvas.width}×{prepared.canvas.height}
                </strong>{" "}
                px
              </span>
              <span>
                Size <strong>{formatBytes(output.blob.size)}</strong>
              </span>
              <span>
                Format <strong>{ext.toUpperCase()}</strong>
              </span>
            </div>
            <div className="two-col">
              <button type="button" className="btn btn-primary" onClick={() => downloadBlob(output.blob, `${baseName(file.name)}-no-bg.${ext}`)}>
                <Icon name="download" size={17} /> Download {ext.toUpperCase()}
              </button>
              <button type="button" className="btn btn-ghost" onClick={sendToEditor}>
                <Icon name="crop" size={16} /> Resize for a form
              </button>
            </div>
          </section>
        )}
      </div>

      <div className="controls">
        <section className="control-group">
          <h3>New background</h3>
          <div className="swatches">
            {BACKGROUNDS.map((b) => (
              <button key={b.key} type="button" className={b.key === background ? "swatch active" : "swatch"} onClick={() => setBackground(b.key)} aria-pressed={b.key === background}>
                <span className={`swatch-chip swatch-${b.key}`} style={b.key === "custom" ? { background: custom } : b.color ? { background: b.color } : undefined} />
                {b.label}
              </button>
            ))}
          </div>
          {background === "custom" && (
            <label className="field">
              Colour
              <input type="color" value={custom} onChange={(e) => setCustom(e.target.value)} className="color-input" />
            </label>
          )}
        </section>

        {mode === "person" ? (
          <section className="control-group">
            <h3>Fine-tune</h3>
            <label className="range-row">
              Keep
              <input type="range" min={20} max={80} value={keep} onChange={(e) => setKeep(Number(e.target.value))} aria-label="Keep more or less of the image" />
              <output>{keep}%</output>
            </label>
            <label className="range-row">
              Soft edge
              <input type="range" min={2} max={60} value={softness} onChange={(e) => setSoftness(Number(e.target.value))} />
              <output>{softness}%</output>
            </label>
            <p className="muted small" style={{ margin: 0 }}>
              Raise “Keep” if parts of the person are cut off; lower it if background is left behind.
            </p>
          </section>
        ) : (
          <section className="control-group">
            <h3>Ink</h3>
            <label className="range-row">
              Sensitivity
              <input type="range" min={1} max={40} value={sensitivity} onChange={(e) => setSensitivity(Number(e.target.value))} />
              <output>{sensitivity}</output>
            </label>
            <div className="field">
              Ink colour
              <div className="seg seg-full">
                {INK_COLOURS.map((c) => (
                  <button key={c.key} type="button" className={ink === c.key ? "active" : ""} aria-pressed={ink === c.key} onClick={() => setInk(c.key)}>
                    {c.label}
                  </button>
                ))}
              </div>
            </div>
            <p className="muted small" style={{ margin: 0 }}>
              Black or blue makes faint ink crisp and even — useful for signatures.
            </p>
          </section>
        )}

        <section className="control-group">
          <h3>Format</h3>
          <select value={effectiveFormat} disabled={!color} onChange={(e) => setFormat(e.target.value as "image/png" | "image/jpeg")} aria-label="Output format">
            <option value="image/jpeg">JPG — smaller, for forms</option>
            <option value="image/png">PNG — lossless</option>
          </select>
          {!color && <p className="muted small" style={{ margin: 0 }}>Transparent backgrounds are saved as PNG.</p>}
        </section>
      </div>
    </div>
  );
}
