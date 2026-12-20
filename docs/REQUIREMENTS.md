# JhatpatEdit v2 — Project Requirements: Document Tools First

**Product:** JhatpatEdit (झटपटEdit — "quick edit"; previously called GovtRadar)
**Tagline:** Get your application documents ready — free, private, in your browser.
**Document status:** Version 2, a living document. The project is document tools only; the earlier job-board idea has been dropped and its code and documents removed.
**Date:** 2026-12-20

---

## 1. Product vision

JhatpatEdit is a free online toolkit for the documents that job and exam applications ask for: photos, signatures, scans and PDFs. It works like iLovePDF or iLoveIMG, with one important difference:

> **Every file is processed on the user's own device. No file is uploaded, sent to a server or saved in a database.**

Application forms are strict, for example "photo 200 × 230 px, 20–50 KB, JPG" or "all certificates in one PDF under 1 MB". Applicants usually struggle with these limits on a phone, often on a slow connection. JhatpatEdit makes each of these jobs a single, simple step.

JhatpatEdit is independent. It is not a government website and must never suggest that it is. It must not copy the name, branding, look or text of iLovePDF, iLoveIMG or any other product. Only the idea of a simple toolkit is the inspiration.

## 2. Goals

1. Let anyone prepare a photo, signature or document to an exact form requirement in under a minute.
2. Keep files completely private. Processing is local only, with no uploads and no file storage.
3. Work well on low-end Android phones and slow connections.
4. Each tool does one job, with one clear button and a clear result showing the size before and after.
5. Make results checkable before download, with a before/after comparison and the exact pixels, KB and format.

## 3. Target users

- Students and graduates applying for government jobs, exams and admissions.
- Anyone who needs to resize, compress or combine images and PDFs without installing software or uploading private documents such as ID proofs and mark sheets.

## 4. Core principles (non-negotiable)

1. **Local only.** All image and PDF processing runs in the browser (JavaScript, Canvas, Web Workers or WebAssembly). Files never go over the network.
2. **No file storage.** No database, server storage, cloud bucket or analytics event may contain file contents, file names, thumbnails or metadata from the file (such as EXIF).
3. **Honest results.** Show the real output size, dimensions and format. If a target can't be met, say so plainly. Never claim a result meets a form's rules. Remind users to check their own notification.
4. **No surprises.** Explain any loss up front, for example "compressed PDF pages become images, so text can't be selected".
5. **Works without an account.** No sign-up for any tool.
6. **Clear and simple.** One tool per page, big upload area, sensible defaults, a single primary action.

## 5. Tool catalogue and priorities

Priority key: **P0** = first release, **P1** = next, **P2** = later.

### 5.1 Image tools

| Tool | Priority | What it does |
|---|---|---|
| Photo & signature editor | **P0** *(built)* | Crop (drag box, fixed ratio for presets), rotate, mirror, brightness, contrast, black & white, exact output pixels, maximum KB, JPG/PNG/WebP. Presets for passport photo, signature and thumb impression. |
| Before/after compare | **P0** *(built)* | Slider comparing the original selection with the edited, compressed output. Small outputs are shown enlarged so blur and blockiness are visible. |
| Passport-size photo maker | **P0** *(partly built: px/cm/mm/inch + DPI saved in file, 3.5 × 4.5 cm preset; still to do: face guide, white background, print sheet)* | Presets in pixels and in centimetres (for example 3.5 × 4.5 cm) with DPI. Face-framing guide overlay. Option for a white or light background. Optional printable sheet (4 or 8 copies on A4 or 4×6 in). |
| Signature cleaner | **P0** *(built — “Signature / document” mode of the background remover)* | Turns a photo of a signature on paper into a clean signature: auto-crop to the ink, whiten the background (threshold), darken the ink, optional transparent PNG, then resize to the form size. |
| Image compressor | **P0** | Compress to a target size ("under 50 KB") or by quality. Batch mode for several images, downloaded as individual files or one ZIP. |
| Image resizer | **P0** | By pixels, percentage or centimetres + DPI, with an aspect-ratio lock. Batch mode. |
| Image converter | **P1** | Convert between JPG, PNG and WebP. Read HEIC/HEIF (iPhone photos). |
| Images to PDF | **P0** *(built)* | Combine any number of images (photos of documents) into one PDF. Reorder, rotate, choose page size (A4, Letter, or fit to image), margins, portrait or landscape. |
| Photo + signature joiner | **P1** | Put photo and signature into one image when a form asks for that, with a chosen layout and size. |
| Crop to document (scan) | **P2** | Pick the four corners of a paper document in a phone photo, straighten it, and boost contrast so it reads like a scan. |
| Background remover / replace | **P0** *(built, people only)* | Runs on the device with MediaPipe selfie segmentation (Apache-2.0); the model and runtime are served by our own site. Background becomes transparent, white, light blue or any colour, with soft-edge and keep controls, before/after compare, and "Resize for a form" handing the result to the photo editor. Person mode works for photos of people only; a “Signature / document” mode (no AI — local paper-brightness comparison) handles ink on paper, including shadows and uneven light. A general-object model is an open question (licence: the popular one is AGPL; size). |
| Watermark / text on image | **P2** | Add a name and date to a photo, which some forms require. |

### 5.2 PDF tools

| Tool | Priority | What it does |
|---|---|---|
| Merge PDF | **P0** *(built)* | Combine PDFs in a chosen order. |
| Compress PDF | **P0** *(built)* | Three levels. Re-draws pages as images. Warns that text becomes unselectable. Keeps the original if the result is not smaller. |
| Compress PDF to a target size | **P1** | "Make this under 1 MB": automatically tries lower settings until it fits, or says it can't. |
| Split / extract pages | **P0** | Choose pages or ranges and save them as a new PDF, or one PDF per page. |
| Organise pages | **P1** | Thumbnails to reorder, rotate and delete pages. |
| PDF to images | **P1** | Save each page as JPG or PNG at a chosen DPI. |
| Page numbers / watermark | **P2** | Add page numbers or a text watermark. |
| Protect / unlock PDF | Out of scope | Not planned (security and misuse concerns). |

### 5.3 Shared behaviour for every tool

- Drag-and-drop area plus a file picker. Works with the phone camera and gallery.
- Shows file name, size and (for images) dimensions before and after.
- One primary action, a clear progress indicator for long jobs, and a download button with a sensible file name (for example `photo-passport.jpg`).
- "Start again" without reloading. Clear errors (wrong file type, damaged or password-protected PDF, file too large for this device).
- Memory is released after each job (object URLs revoked, canvases cleared).
- A visible privacy note: "Your files stay on this device — nothing is uploaded".

## 6. Non-functional requirements

### Privacy and security
- No network request may carry file data. Check this in review and with a test that watches network traffic while each tool runs.
- Content Security Policy that blocks unexpected connections from tool pages *(done: `connect-src 'self'` in production, see `next.config.ts`)*.
- No third-party scripts on tool pages that could read files (no ad or analytics SDKs with DOM access).
- If anonymous usage counts are ever added, they record only events like "image tool used", never file details.

### Performance
- Heavy work (PDF rendering, batch compression, large images) runs in Web Workers so the page doesn't freeze.
- Targets: a 12 MP photo edited in under 2 s on a mid-range phone; a 20-page scanned PDF compressed in under 30 s.
- Big libraries (pdf.js, HEIC decoder, ZIP) load only on the tool page that needs them.

### Device support
- Latest two versions of Chrome, Edge, Firefox and Safari, plus Chrome on Android 10+.
- Mobile-first layout. Touch-friendly crop handles (at least 44 px touch targets).
- P1: installable PWA that works offline once loaded.

### Accessibility
- Keyboard access for all controls, including the crop box and compare slider.
- Labels for every control, and status messages announced to screen readers.
- Colour contrast at WCAG AA.

### Quality
- Output must match the requested pixel size exactly.
- When a maximum KB is set, the output must be at or under it, or the tool must say it couldn't reach it.
- JPEG output gets a white background where the source had transparency.
- Respect the EXIF orientation of photos. Remove EXIF metadata from outputs, since it can contain location data.

## 7. Architecture

- **App:** Next.js + TypeScript at the repository root, deployed on Vercel. The tools need no backend; every page is prerendered as static content.
- **Libraries (current and planned):**
  - Canvas 2D for image edits.
  - `pdf-lib` for creating and merging PDFs.
  - `pdfjs-dist` for rendering PDF pages.
  - Planned: `heic2any` or a WebAssembly HEIC decoder (HEIC), `fflate` (ZIP), and optionally WebAssembly MozJPEG/OxiPNG for better compression.
- **No database for tools.** Settings such as the last preset used may be kept in the browser's `localStorage` only. Never files.
- **No backend.** The whole site can be served as static files.

## 8. Acceptance criteria for the first release (P0)

1. Passport photo: from a phone photo, produce 200 × 230 px JPG between 20–50 KB in no more than 3 actions. Before/after comparison available.
2. Signature: from a photo of a signature on paper, produce a clean 140 × 60 px JPG between 10–20 KB with a white background.
3. Image compressor: 10 photos compressed to under 100 KB each and downloaded as a ZIP.
4. Images to PDF: 5 phone photos become one A4 PDF in the chosen order.
5. Merge, split and compress PDF work on PDFs up to 50 pages / 25 MB on a desktop browser, with progress shown.
6. A network test shows no requests carrying file data for any tool.
7. All tools usable on a 360 px wide phone screen and with keyboard only.

## 9. Milestones

| Milestone | Scope | Status |
|---|---|---|
| T0 | Tools-first home page, photo & signature editor with compare, merge PDF, compress PDF, images to PDF, background remover (people) | Done |
| T1 | Passport photo maker (cm/DPI, guide, print sheet), signature cleaner, image compressor + resizer with batch & ZIP, images to PDF, split PDF | Next |
| T2 | Image converter (incl. HEIC), photo + signature joiner, compress-to-target PDF, organise pages, PDF to images | |
| T3 | PWA / offline, Web Workers for heavy tools, network privacy test in CI, accessibility audit | |
| T4 | Crop-to-document scan, local background replace (if feasible), watermark / page numbers | |

## 10. Risks and open questions

- **Browser limits on PDF compression.** Without a server, shrinking a PDF means turning pages into images. Text is then lost, and some PDFs may come out larger. The tool must explain this and keep the original.
- **Memory on low-end phones.** Very large images and PDFs can crash a tab. Limits should depend on the device, with clear messages.
- **HEIC support** needs an extra decoder of about 1 MB, loaded only when a HEIC file is chosen.
- **Form sizes vary** by recruitment. Presets are common defaults only; users must check their notification.
- **Brand and legal:** don't use other products' names, logos or look; keep the "not a government website" notice.
- **Open question:** should the site carry ads to cover costs? Ads must never be able to read files (see section 6).
