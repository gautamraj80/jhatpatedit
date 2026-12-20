"use client";

import { useState } from "react";

import Icon from "@/components/Icon";
import Dropzone from "@/components/tools/Dropzone";
import { downloadBlob, isPdf } from "@/lib/files";
import { formatBytes } from "@/lib/format";

type Item = { id: number; file: File; pages: number | null; error: string | null };

let nextId = 1;

async function countPages(file: File): Promise<number> {
  const { PDFDocument } = await import("pdf-lib");
  const doc = await PDFDocument.load(await file.arrayBuffer());
  return doc.getPageCount();
}

export default function PdfMerge() {
  const [items, setItems] = useState<Item[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [merged, setMerged] = useState<Blob | null>(null);

  function addFiles(files: File[]) {
    setMerged(null);
    setError(null);
    const added = files.map((file) => ({ id: nextId++, file, pages: null, error: isPdf(file) ? null : "Not a PDF" }));
    setItems((current) => [...current, ...added]);
    for (const item of added) {
      if (item.error) continue;
      countPages(item.file)
        .then((pages) => setItems((current) => current.map((i) => (i.id === item.id ? { ...i, pages } : i))))
        .catch(() =>
          setItems((current) => current.map((i) => (i.id === item.id ? { ...i, error: "Can't read this PDF (it may be password-protected)" } : i))),
        );
    }
  }

  function move(index: number, delta: number) {
    setMerged(null);
    setItems((current) => {
      const next = [...current];
      const [item] = next.splice(index, 1);
      next.splice(index + delta, 0, item);
      return next;
    });
  }

  async function merge() {
    setBusy(true);
    setError(null);
    try {
      const { PDFDocument } = await import("pdf-lib");
      const out = await PDFDocument.create();
      for (const item of items) {
        const doc = await PDFDocument.load(await item.file.arrayBuffer());
        const pages = await out.copyPages(doc, doc.getPageIndices());
        pages.forEach((page) => out.addPage(page));
      }
      const bytes = await out.save();
      setMerged(new Blob([bytes], { type: "application/pdf" }));
    } catch {
      setError("Merging failed. Remove any file marked with a problem and try again.");
    } finally {
      setBusy(false);
    }
  }

  const ready = items.length >= 2 && items.every((i) => i.pages != null && !i.error);
  const totalPages = items.reduce((sum, i) => sum + (i.pages ?? 0), 0);

  return (
    <div className="tool-section">
      <Dropzone accept="application/pdf,.pdf" multiple icon="merge" title="Drop PDFs here" hint="Add two or more files — you can reorder them below" onFiles={addFiles} />

      {items.length > 0 && (
        <>
          <ol className="file-list">
            {items.map((item, index) => (
              <li key={item.id} className="file-row">
                <span className="file-index">{index + 1}</span>
                <span className="file-name">
                  <strong>{item.file.name}</strong>
                  <span className={item.error ? "text-error" : ""}>
                    {item.error ?? `${item.pages == null ? "Reading…" : `${item.pages} page${item.pages === 1 ? "" : "s"}`} · ${formatBytes(item.file.size)}`}
                  </span>
                </span>
                <span className="file-actions">
                  <button type="button" className="icon-btn" aria-label="Move up" disabled={index === 0} onClick={() => move(index, -1)}>
                    <Icon name="up" size={16} />
                  </button>
                  <button type="button" className="icon-btn" aria-label="Move down" disabled={index === items.length - 1} onClick={() => move(index, 1)}>
                    <Icon name="down" size={16} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label={`Remove ${item.file.name}`}
                    onClick={() => {
                      setMerged(null);
                      setItems((current) => current.filter((i) => i.id !== item.id));
                    }}
                  >
                    <Icon name="trash" size={16} />
                  </button>
                </span>
              </li>
            ))}
          </ol>

          <div className="action-bar">
            <span className="muted small">
              {items.length} file{items.length === 1 ? "" : "s"} · {totalPages} pages in total
            </span>
            {merged ? (
              <span style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                <span className="text-ok small">Done · {formatBytes(merged.size)}</span>
                <button type="button" className="btn btn-primary" onClick={() => downloadBlob(merged, "merged.pdf")}>
                  <Icon name="download" size={17} /> Download merged PDF
                </button>
              </span>
            ) : (
              <button type="button" className="btn btn-primary" disabled={!ready || busy} onClick={merge}>
                <Icon name="merge" size={17} /> {busy ? "Merging…" : items.length < 2 ? "Add at least 2 PDFs" : "Merge PDFs"}
              </button>
            )}
          </div>
          {error && <p className="alert alert-error">{error}</p>}
        </>
      )}
    </div>
  );
}
