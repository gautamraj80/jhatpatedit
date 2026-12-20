// Copies/downloads browser assets that tools load at runtime into public/, so the site serves them
// itself and no third-party request is made while a user processes files.
//  - pdf.js worker (Compress PDF)
//  - MediaPipe vision WASM runtime + selfie segmentation model (Remove background, person mode)
//
// Runs on `npm install` (postinstall). With --check (prebuild) it also fails the build if anything
// is missing, so a deployment can never ship without the model.
import { copyFileSync, cpSync, existsSync, mkdirSync, statSync, writeFileSync } from "node:fs";

const check = process.argv.includes("--check");

const PDF_WORKER = { from: "node_modules/pdfjs-dist/build/pdf.worker.min.mjs", to: "public/pdf.worker.min.mjs" };
const MEDIAPIPE_WASM = { from: "node_modules/@mediapipe/tasks-vision/wasm", to: "public/mediapipe" };
const MODEL = {
  url: "https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_multiclass_256x256/float32/latest/selfie_multiclass_256x256.tflite",
  to: "public/models/selfie_multiclass_256x256.tflite",
  minBytes: 1_000_000,
};

mkdirSync("public", { recursive: true });

if (existsSync(PDF_WORKER.from)) copyFileSync(PDF_WORKER.from, PDF_WORKER.to);
if (existsSync(MEDIAPIPE_WASM.from)) cpSync(MEDIAPIPE_WASM.from, MEDIAPIPE_WASM.to, { recursive: true });

const modelOk = () => existsSync(MODEL.to) && statSync(MODEL.to).size >= MODEL.minBytes;

if (!modelOk()) {
  mkdirSync("public/models", { recursive: true });
  try {
    const response = await fetch(MODEL.url);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    writeFileSync(MODEL.to, Buffer.from(await response.arrayBuffer()));
    console.log("Downloaded the background-removal model.");
  } catch (error) {
    console.warn(`Could not download the background-removal model (${error.message}). Run "npm run prepare-assets" to retry.`);
  }
}

if (check) {
  const missing = [
    !existsSync(PDF_WORKER.to) && PDF_WORKER.to,
    !existsSync(`${MEDIAPIPE_WASM.to}/vision_wasm_internal.wasm`) && `${MEDIAPIPE_WASM.to}/vision_wasm_internal.wasm`,
    !modelOk() && MODEL.to,
  ].filter(Boolean);
  if (missing.length) {
    console.error(`Build stopped: required tool assets are missing:\n  ${missing.join("\n  ")}\nRun "npm install" or "npm run prepare-assets".`);
    process.exit(1);
  }
  console.log("Tool assets present.");
}
