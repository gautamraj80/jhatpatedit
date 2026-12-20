# JhatpatEdit — System Architecture

**Status:** describes the code as of 2026-12-20. Product requirements are in [`REQUIREMENTS.md`](REQUIREMENTS.md). Production runs on Vercel.

JhatpatEdit is a set of document tools (photo & signature editor, remove background, images to PDF, merge PDF, compress PDF) that run **entirely in the user's browser**. There is no backend, database or account system.

The key rule: **user files never leave the device.** The server only delivers the website and the static files the tools need.

---

## 1. System context

```mermaid
flowchart LR
    user([Applicant<br/>phone or desktop browser])

    subgraph device["User's device (browser)"]
        ui["Next.js pages<br/>(React)"]
        tools["Tool engines<br/>Canvas · pdf-lib · pdf.js · MediaPipe WASM"]
        files[("User's files<br/>memory only")]
        ui --> tools
        tools <--> files
    end

    subgraph server["Web server / CDN"]
        next["Next.js<br/>pages + JS bundles"]
        assets["Static assets<br/>/models (16 MB model)<br/>/mediapipe (WASM)<br/>/pdf.worker.min.mjs"]
    end

    user --> ui
    ui -- "download only" --> next
    tools -- "download only, once" --> assets
    files -. "never sent" .-x server
```

- The browser downloads pages, code and the model files. It never sends anything back.
- In production the whole site can be served as static files from any host or CDN.

---

## 2. Build and deployment

```mermaid
flowchart LR
    repo["Git repository<br/>(app at repo root)"] --> vercel["Vercel build<br/>npm install → postinstall: prepare-assets<br/>prebuild: prepare-assets --check<br/>next build"]
    vercel --> edge["Vercel CDN<br/>static pages + /models + /mediapipe + pdf worker<br/>security headers from next.config.ts"]
    edge --> browser([User's browser])
    dev["Local dev<br/>npm run dev, or docker compose up<br/>(node:22-alpine, repo bind-mounted, hot reload)"] -.-> repo
```

- `scripts/prepare-assets.mjs` copies the pdf.js worker and MediaPipe WASM into `public/` and downloads the 16 MB segmentation model. With `--check` (run before every build) it **fails the build** if any of them is missing.
- All pages are prerendered as static content; there are no server functions or environment variables.
- Production responses carry a Content Security Policy with `connect-src 'self'`, so the browser blocks requests to any other server — the privacy promise is enforced by the browser.

---

## 3. Frontend structure

```mermaid
flowchart TB
    layout["app/layout.tsx<br/>SiteHeader · footer"]

    subgraph pages["app/ — routes only"]
        home["/ → ImageEditor<br/>(photo & signature editor)"]
        rbg["/tools/remove-background<br/>BackgroundRemover"]
        i2p["/tools/images-to-pdf<br/>ImagesToPdf"]
        merge["/tools/pdf-merge<br/>PdfMerge"]
        comp["/tools/pdf-compress<br/>PdfCompress"]
        idx["/tools (index)"]
    end

    subgraph shared["components/ and lib/"]
        drop["components/tools/Dropzone<br/>(+ PrivacyNote)"]
        cmp["components/tools/CompareSlider"]
        icon["components/Icon"]
        files["lib/files.ts<br/>download, canvas→blob"]
        hand["lib/handoff.ts<br/>pass image between tools (memory)"]
        fmt["lib/format.ts<br/>formatBytes"]
    end

    layout --> pages
    pages --> drop & cmp & icon & files & hand & fmt
    rbg -- "Resize for a form" --> hand --> home
```

- Tool components are client components (`"use client"`).
- Heavy libraries (`pdf-lib`, `pdfjs-dist`, `@mediapipe/tasks-vision`) load with dynamic `import()` only when a tool needs them.
- `lib/handoff.ts` passes a result from one tool to another (for example, background remover → photo editor) in memory during client-side navigation. Nothing is persisted.

---

## 4. Tool pipelines

All tools follow the same pattern:

```mermaid
flowchart LR
    pick["Pick / drop file<br/>(Dropzone)"] --> decode["Decode<br/>createImageBitmap / pdf.js"]
    decode --> analyse["Analyse once<br/>(model, ink map, page count)"]
    analyse --> compose["Compose output<br/>re-runs on every slider change"]
    compose --> preview["Preview + before/after compare"]
    preview --> dl["Download<br/>Blob → object URL"]
```

Memory is released along the way: object URLs are revoked and canvases are cleared.

### 4.1 Photo & signature editor (`components/tools/ImageEditor.tsx`)

```mermaid
flowchart LR
    f[Image file] --> bmp["ImageBitmap<br/>(EXIF orientation applied)"]
    bmp --> orient["Rotate 90° steps / mirror<br/>→ oriented canvas"]
    orient --> crop["Crop box<br/>(drag; fixed ratio for presets)"]
    crop --> resize["Draw to output size<br/>e.g. 200×230 px"]
    resize --> adj["Brightness · contrast · B&W<br/>(per-pixel)"]
    adj --> enc{"Max KB set?"}
    enc -- yes --> bs["Try quality 100%, else<br/>binary-search JPEG/WebP quality<br/>≤ limit (8 steps)"]
    enc -- no --> q["Encode at chosen quality"]
    bs --> out["Result + warnings<br/>(couldn't reach limit / below min KB)"]
    q --> out
    out --> cmpv["Compare view:<br/>original crop vs result"]
```

Presets: passport photo (200×230, 20–50 KB), signature (140×60, 10–20 KB), thumb impression (240×240), custom.

### 4.2 Remove background (`components/tools/BackgroundRemover.tsx`)

```mermaid
flowchart TB
    f[Image file] --> load["Load & scale to ≤1600 px<br/>keep RGBA pixels"]
    load --> mode{Mode}

    mode -- "Person photo" --> mp["MediaPipe ImageSegmenter<br/>selfie_multiclass_256x256 (WASM, GPU→CPU fallback)<br/>model + runtime served from /models, /mediapipe"]
    mp --> pmask["Person probability per pixel<br/>= 1 − background confidence"]
    pmask --> pal["Alpha = smoothstep(keep, soft edge)"]

    mode -- "Signature / document" --> gray["Grayscale"]
    gray --> sat["Summed-area table →<br/>local mean brightness (box ≈ image/40)"]
    sat --> dark["Darkness = (local mean − pixel) / local mean"]
    dark --> ial["Alpha = smoothstep around cut-off<br/>(Sensitivity slider)<br/>optional ink colour: black / blue"]

    pal --> comp["Put cut-out on background<br/>transparent (PNG) · white · light blue · custom"]
    ial --> comp
    comp --> out["Compare slider · download · 'Resize for a form' → editor"]
```

- **Person mode** works only for people. If under 3% of pixels look like a person, the UI suggests switching to Signature / document mode.
- **Signature / document mode** uses no AI. Comparing each pixel with its *local* paper brightness handles shadows and uneven light.
- The analysis happens once per image and mode. Moving a slider re-runs only the compose step.

### 4.3 Images to PDF (`components/tools/ImagesToPdf.tsx`)

For each image, in list order: decode → rotate → optionally scale to ≤1600 px → JPEG on a white background → `pdf-lib` `embedJpg` → new page (A4, Letter or image size; auto orientation; margins) → image centred to fit. Then save and download `images.pdf`.

### 4.4 Merge PDF (`components/tools/PdfMerge.tsx`)

`pdf-lib`: load each PDF (counts pages, rejects encrypted files) → `copyPages` into a new document, in the chosen order → save.

### 4.5 Compress PDF (`components/tools/PdfCompress.tsx`)

`pdf.js` renders each page to a canvas (scale 1.25 / 1.6 / 2.2 by level) → JPEG (quality 0.5 / 0.65 / 0.8) → `pdf-lib` page of the original size. If the result isn't smaller, the UI tells the user to keep the original. Text becomes an image; the UI warns about this.

---

## 5. Privacy boundaries

| Concern | How it's handled |
|---|---|
| User files (photos, signatures, PDFs) | Processed in browser memory only. No `fetch` or `XHR` carries file data. Object URLs are revoked and canvases cleared after use. |
| AI model / WASM / PDF worker | Served from our own origin. No third-party calls while a tool runs. |
| Passing a result between tools | `lib/handoff.ts`, in memory, single use. Not saved to `localStorage`, `sessionStorage` or a server. |
| Network | Production CSP: `connect-src 'self' blob: data:` — requests to other servers are blocked by the browser. |
| Accounts, cookies, database | None. |

---

## 6. Known gaps and next steps

1. **Web Workers:** move heavy processing (PDF compress, ink map on large images, batch jobs) off the main thread.
2. **Network privacy test:** an automated browser test that fails if any request carries file data while tools run.
3. **Tighten the CSP:** replace `'unsafe-inline'` scripts with nonces or hashes.
4. **PWA / offline:** cache the pages, model and WASM so tools work offline.
5. **More tools** from the requirements: passport photo sheet (cm/DPI), batch compressor and resizer with ZIP, split PDF, image converter (incl. HEIC).
