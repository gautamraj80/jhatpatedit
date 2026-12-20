"use client";

import { useState } from "react";

import Icon from "@/components/Icon";
import Dropzone from "@/components/tools/Dropzone";
import { baseName, canvasToBlob, downloadBlob, isPdf } from "@/lib/files";
import { formatBytes } from "@/lib/format";

// Pages are re-drawn as JPEG images at this resolution (1 = 72 dpi) and quality.
const LEVELS = [
  { key: "small", label: "Smallest file", hint: "Good for scanned forms", scale: 1.25, quality: 0.5 },
  { key: "balanced", label: "Balanced", hint: "Recommended", scale: 1.6, quality: 0.65 },
  { key: "sharp", label: "Best quality", hint: "Larger file, clearer text", scale: 2.2, quality: 0.8 },
] as const;

type Level = (typeof LEVELS)[number];
type Output = { blob: Blob; smaller: boolean };

export default function PdfCompress() {
  const [file, setFile] = useState<File | null>(null);
  const [level, setLevel] = useState<Level>(LEVELS[1]);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [output, setOutput] = useState<Output | null>(null);
  const [error, setError] = useState<string | null>(null);

  function choose(files: File[]) {
    const picked = files[0];
    setOutput(null);
    setError(null);
    if (!isPdf(picked)) {
      setError("Please choose a PDF file.");
      return;
    }
    setFile(picked);
  }

  async function compress() {
    if (!file) return;
    setError(null);
    setOutput(null);
    try {
      const pdfjs = await import("pdfjs-dist");
      pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
      const { PDFDocument } = await import("pdf-lib");

      const source = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()), isEvalSupported: false }).promise;
      const out = await PDFDocument.create();
      setProgress({ done: 0, total: source.numPages });

      for (let n = 1; n <= source.numPages; n++) {
        const page = await source.getPage(n);
        const size = page.getViewport({ scale: 1 }); // PDF points
        const viewport = page.getViewport({ scale: level.scale });
        const canvas = document.createElement("canvas");
        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);
        const ctx = canvas.getContext("2d")!;
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({ canvasContext: ctx, viewport }).promise;
        const jpeg = await canvasToBlob(canvas, "image/jpeg", level.quality);
        const image = await out.embedJpg(await jpeg.arrayBuffer());
        out.addPage([size.width, size.height]).drawImage(image, { x: 0, y: 0, width: size.width, height: size.height });
        page.cleanup();
        canvas.width = canvas.height = 0; // free memory early
        setProgress({ done: n, total: source.numPages });
      }
      await source.destroy();

      const blob = new Blob([await out.save()], { type: "application/pdf" });
      setOutput({ blob, smaller: blob.size < file.size });
    } catch {
      setError("This PDF couldn't be processed. It may be password-protected or damaged.");
    } finally {
      setProgress(null);
    }
  }

  if (!file) {
    return (
      <div className="tool-section">
        <Dropzone accept="application/pdf,.pdf" icon="compress" title="Drop a PDF here" hint="Scanned certificates and mark sheets shrink the most" onFiles={choose} />
        {error && <p className="alert alert-error">{error}</p>}
      </div>
    );
  }

  const saved = output ? Math.round((1 - output.blob.size / file.size) * 100) : 0;

  return (
    <div className="tool-section">
      <div className="file-row">
        <span className="file-index">
          <Icon name="file" size={16} />
        </span>
        <span className="file-name">
          <strong>{file.name}</strong>
          <span>{formatBytes(file.size)}</span>
        </span>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          disabled={progress != null}
          onClick={() => {
            setFile(null);
            setOutput(null);
          }}
        >
          Change file
        </button>
      </div>

      <div className="level-list" role="radiogroup" aria-label="Compression level">
        {LEVELS.map((l) => (
          <button
            key={l.key}
            type="button"
            role="radio"
            aria-checked={l.key === level.key}
            className={l.key === level.key ? "preset active" : "preset"}
            disabled={progress != null}
            onClick={() => {
              setLevel(l);
              setOutput(null);
            }}
          >
            <strong>{l.label}</strong>
            <span>{l.hint}</span>
          </button>
        ))}
      </div>

      <p className="alert alert-info" style={{ margin: 0 }}>
        Pages are turned into images to shrink the file, so text in the result can&apos;t be selected or searched. Keep your original as well.
      </p>

      {progress ? (
        <div>
          <p className="small muted">
            Compressing page {Math.min(progress.done + 1, progress.total)} of {progress.total}…
          </p>
          <div className="progress">
            <span style={{ width: `${(progress.done / progress.total) * 100}%` }} />
          </div>
        </div>
      ) : output ? (
        <div className="result-card">
          <div className="result-stats">
            <span>
              Before <strong>{formatBytes(file.size)}</strong>
            </span>
            <span>
              After <strong>{formatBytes(output.blob.size)}</strong>
            </span>
            {output.smaller && (
              <span>
                Saved <strong>{saved}%</strong>
              </span>
            )}
          </div>
          {output.smaller ? (
            <button type="button" className="btn btn-primary" onClick={() => downloadBlob(output.blob, `${baseName(file.name)}-compressed.pdf`)}>
              <Icon name="download" size={17} /> Download compressed PDF
            </button>
          ) : (
            <p className="result-warn">This PDF is already well compressed — the result came out larger, so keep your original. Try “Smallest file” if it&apos;s still too big.</p>
          )}
        </div>
      ) : (
        <div>
          <button type="button" className="btn btn-primary btn-lg" onClick={compress}>
            <Icon name="compress" size={18} /> Compress PDF
          </button>
        </div>
      )}
      {error && <p className="alert alert-error">{error}</p>}
    </div>
  );
}
