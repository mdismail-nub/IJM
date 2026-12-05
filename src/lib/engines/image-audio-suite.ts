import { formatBytes, validateDecodedImageDimensions } from "../file-utils";
import { buildZipArchive } from "../release2-tools";
import {
  getBoolVal,
  getNumberVal,
  getStringVal,
  type EngineFileInput,
  type EngineRunResult,
  type EngineToolSpec,
  type EngineValues,
} from "./types";

const IMG_SUB = "Image Tools";
const AV_SUB = "Audio & Video";

// ============================================================================
// PURE BINARY & DSP HELPERS (Testable in Node & Browser)
// ============================================================================

export function packIcoFromPngBuffers(
  images: { width: number; height: number; pngBytes: Uint8Array }[],
): Uint8Array {
  if (images.length === 0)
    throw new Error("At least one PNG image is required to pack an .ico file.");
  const count = Math.min(images.length, 255);
  const headerSize = 6 + count * 16;
  const totalData = images.slice(0, count).reduce((a, img) => a + img.pngBytes.byteLength, 0);
  const out = new Uint8Array(headerSize + totalData);
  const view = new DataView(out.buffer);
  view.setUint16(0, 0, true); // reserved
  view.setUint16(2, 1, true); // type 1 = ICO
  view.setUint16(4, count, true);
  let dataOffset = headerSize;
  for (let i = 0; i < count; i++) {
    const img = images[i]!;
    const entryOff = 6 + i * 16;
    out[entryOff] = img.width >= 256 ? 0 : Math.max(1, img.width);
    out[entryOff + 1] = img.height >= 256 ? 0 : Math.max(1, img.height);
    out[entryOff + 2] = 0;
    out[entryOff + 3] = 0;
    view.setUint16(entryOff + 4, 1, true);
    view.setUint16(entryOff + 6, 32, true);
    view.setUint32(entryOff + 8, img.pngBytes.byteLength, true);
    view.setUint32(entryOff + 12, dataOffset, true);
    out.set(img.pngBytes, dataOffset);
    dataOffset += img.pngBytes.byteLength;
  }
  return out;
}

export function inspectImageChunksFromBytes(bytes: Uint8Array): {
  format: "PNG" | "JPEG" | "Unknown";
  chunks: string[][];
} {
  if (
    bytes.length >= 24 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const dec = new TextDecoder("latin1");
    const chunks: string[][] = [];
    let pos = 8;
    while (pos + 12 <= bytes.length && chunks.length < 40) {
      const len = view.getUint32(pos, false);
      const type = dec.decode(bytes.subarray(pos + 4, pos + 8));
      let detail = `${len} bytes`;
      if (type === "IHDR" && pos + 21 <= bytes.length) {
        const w = view.getUint32(pos + 8, false);
        const h = view.getUint32(pos + 12, false);
        detail = `${w}×${h} px, bitDepth=${bytes[pos + 16]}, colorType=${bytes[pos + 17]}`;
      } else if (type === "tEXt" || type === "iTXt") {
        detail = dec
          .decode(bytes.subarray(pos + 8, pos + 8 + Math.min(len, 60)))
          .replace(/\0/g, ": ");
      }
      chunks.push([type, String(len), detail]);
      pos += 12 + len;
      if (type === "IEND") break;
    }
    return { format: "PNG", chunks };
  }
  if (bytes.length >= 4 && bytes[0] === 0xff && bytes[1] === 0xd8) {
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const chunks: string[][] = [];
    let pos = 2;
    while (pos + 4 <= bytes.length && chunks.length < 40) {
      if (bytes[pos] !== 0xff) break;
      const marker = bytes[pos + 1]!;
      if (marker === 0xda || marker === 0xd9) {
        chunks.push([
          `0xFF${marker.toString(16).toUpperCase()}`,
          "—",
          marker === 0xda ? "SOS (Image Scan Data)" : "EOI",
        ]);
        break;
      }
      const len = view.getUint16(pos + 2, false);
      const labelMap: Record<number, string> = {
        0xe0: "APP0 (JFIF)",
        0xe1: "APP1 (EXIF / XMP)",
        0xe2: "APP2 (ICC Profile)",
        0xdb: "DQT (Quantization Table)",
        0xc0: "SOF0 (Baseline DCT)",
        0xc2: "SOF2 (Progressive DCT)",
        0xc4: "DHT (Huffman Table)",
        0xfe: "COM (Comment)",
      };
      chunks.push([
        `0xFF${marker.toString(16).toUpperCase()}`,
        String(len),
        labelMap[marker] ?? "JPEG Segment",
      ]);
      pos += 2 + len;
    }
    return { format: "JPEG", chunks };
  }
  return { format: "Unknown", chunks: [] };
}

export interface WavAudioData {
  sampleRate: number;
  channels: number;
  samples: Float32Array[]; // per channel, -1..1
}

export function encodeWavPcm16(wav: WavAudioData): Uint8Array {
  const ch = Math.max(1, wav.channels);
  const frameCount = wav.samples[0]?.length ?? 0;
  const dataBytes = frameCount * ch * 2;
  const out = new Uint8Array(44 + dataBytes);
  const view = new DataView(out.buffer);
  const writeStr = (off: number, s: string) => {
    for (let i = 0; i < s.length; i++) out[off + i] = s.charCodeAt(i);
  };
  writeStr(0, "RIFF");
  view.setUint32(4, 36 + dataBytes, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true); // PCM fmt chunk size
  view.setUint16(20, 1, true); // PCM format = 1
  view.setUint16(22, ch, true);
  view.setUint32(24, wav.sampleRate, true);
  view.setUint32(28, wav.sampleRate * ch * 2, true);
  view.setUint16(32, ch * 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, "data");
  view.setUint32(40, dataBytes, true);
  let p = 44;
  for (let i = 0; i < frameCount; i++) {
    for (let c = 0; c < ch; c++) {
      const s = Math.max(-1, Math.min(1, wav.samples[c]?.[i] ?? 0));
      view.setInt16(p, s < 0 ? Math.round(s * 32768) : Math.round(s * 32767), true);
      p += 2;
    }
  }
  return out;
}

export function parseWavPcm16(bytes: Uint8Array): WavAudioData {
  if (bytes.length < 44) throw new Error("File is too small to be a valid RIFF/WAV file.");
  const dec = new TextDecoder("ascii");
  if (dec.decode(bytes.subarray(0, 4)) !== "RIFF" || dec.decode(bytes.subarray(8, 12)) !== "WAVE") {
    throw new Error("Invalid WAV header (missing RIFF/WAVE signature).");
  }
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let pos = 12;
  let sampleRate = 44100;
  let channels = 1;
  let bitsPerSample = 16;
  let dataStart = -1;
  let dataLen = 0;
  while (pos + 8 <= bytes.length) {
    const id = dec.decode(bytes.subarray(pos, pos + 4));
    const size = view.getUint32(pos + 4, true);
    if (id === "fmt " && pos + 24 <= bytes.length) {
      const format = view.getUint16(pos + 8, true);
      if (format !== 1)
        throw new Error(
          `Only uncompressed PCM WAV (format 1) is supported (found format ${format}).`,
        );
      channels = Math.max(1, view.getUint16(pos + 10, true));
      sampleRate = Math.max(8000, view.getUint32(pos + 12, true));
      bitsPerSample = view.getUint16(pos + 22, true);
      if (bitsPerSample !== 16)
        throw new Error(`Only 16-bit PCM WAV is supported (found ${bitsPerSample}-bit).`);
    } else if (id === "data") {
      dataStart = pos + 8;
      dataLen = Math.min(size, bytes.length - dataStart);
      break;
    }
    pos += 8 + size + (size % 2);
  }
  if (dataStart === -1 || dataLen <= 0) throw new Error("No PCM audio data chunk found.");
  const frameCount = Math.floor(dataLen / (channels * 2));
  const chArrays = Array.from({ length: channels }, () => new Float32Array(frameCount));
  let p = dataStart;
  for (let i = 0; i < frameCount; i++) {
    for (let c = 0; c < channels; c++) {
      chArrays[c]![i] = view.getInt16(p, true) / 32768;
      p += 2;
    }
  }
  return { sampleRate, channels, samples: chArrays };
}

export function shiftSrtVttSubtitles(raw: string, target: "srt" | "vtt", shiftMs: number): string {
  const parseTs = (ts: string) => {
    const m = ts.trim().match(/(?:(\d{1,2}):)?(\d{2}):(\d{2})[,.](\d{3})/);
    if (!m) return null;
    const h = Number(m[1] ?? 0);
    const min = Number(m[2]);
    const s = Number(m[3]);
    const ms = Number(m[4]);
    return ((h * 60 + min) * 60 + s) * 1000 + ms;
  };
  const fmtTs = (msTotal: number, sep: "," | ".") => {
    const clamped = Math.max(0, Math.round(msTotal));
    const h = Math.floor(clamped / 3600000);
    const m = Math.floor((clamped % 3600000) / 60000);
    const s = Math.floor((clamped % 60000) / 1000);
    const ms = clamped % 1000;
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}${sep}${String(ms).padStart(3, "0")}`;
  };
  const sep = target === "srt" ? "," : ".";
  const lines = raw
    .replace(/\r\n/g, "\n")
    .split("\n")
    .filter((l) => !/^WEBVTT/i.test(l.trim()));
  const converted = lines.map((line) => {
    const m = line.match(/^([\d:,.]+)\s*-->\s*([\d:,.]+)(.*)$/);
    if (!m) return line;
    const start = parseTs(m[1]!);
    const end = parseTs(m[2]!);
    if (start === null || end === null) return line;
    return `${fmtTs(start + shiftMs, sep)} --> ${fmtTs(end + shiftMs, sep)}${m[3] ?? ""}`;
  });
  return target === "vtt"
    ? `WEBVTT\n\n${converted.join("\n").trim()}`
    : converted.join("\n").trim();
}

// ---------- Canvas Browser Image Pipeline Helper ----------

async function loadImageInBrowser(
  file: EngineFileInput,
): Promise<{ img: HTMLImageElement; cleanup: () => void }> {
  if (typeof Image === "undefined" || typeof document === "undefined") {
    throw new Error("Image pixel rendering requires a browser DOM canvas environment.");
  }
  const blob = new Blob([new Uint8Array(file.bytes)], { type: file.type || "image/png" });
  const url = URL.createObjectURL(blob);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error(`Browser could not decode "${file.name}".`));
      el.src = url;
    });
    const dimCheck = validateDecodedImageDimensions(
      img.naturalWidth || img.width,
      img.naturalHeight || img.height,
      file.name,
    );
    if (!dimCheck.valid) {
      throw new Error(dimCheck.error ?? `Unable to validate "${file.name}" dimensions.`);
    }
    return { img, cleanup: () => URL.revokeObjectURL(url) };
  } catch (err) {
    URL.revokeObjectURL(url);
    throw err;
  }
}

function waitForVideoEvent(
  video: HTMLVideoElement,
  event: "loadedmetadata" | "seeked",
  timeoutMs = 8000,
): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    const timer = setTimeout(() => {
      cleanup();
      reject(new Error("Video decoding timed out."));
    }, timeoutMs);
    const onSuccess = () => {
      cleanup();
      resolve();
    };
    const onError = () => {
      cleanup();
      reject(new Error("Browser could not decode this video format."));
    };
    const cleanup = () => {
      clearTimeout(timer);
      video.removeEventListener(event, onSuccess);
      video.removeEventListener("error", onError);
    };
    video.addEventListener(event, onSuccess, { once: true });
    video.addEventListener("error", onError, { once: true });
  });
}

async function canvasToUint8(
  canvas: HTMLCanvasElement,
  mime: "image/png" | "image/jpeg" | "image/webp" = "image/png",
  quality = 0.92,
): Promise<Uint8Array> {
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, mime, quality));
  if (!blob) throw new Error("Canvas export failed.");
  return new Uint8Array(await blob.arrayBuffer());
}

function imgSpec(
  slug: string,
  name: string,
  desc: string,
  keywords: string[],
  fields: EngineToolSpec["fields"],
  run: (v: EngineValues, files?: EngineFileInput[]) => EngineRunResult | Promise<EngineRunResult>,
  extra?: Partial<EngineToolSpec>,
): EngineToolSpec {
  return {
    slug,
    family: "image-audio-extra",
    categorySlug: "file-tools",
    subcategory: extra?.subcategory ?? IMG_SUB,
    name,
    desc,
    keywords,
    inputTypes: extra?.inputTypes ?? ["image"],
    outputTypes: extra?.outputTypes ?? ["image"],
    capabilities: extra?.capabilities ?? ["image-edit"],
    acceptFiles: extra?.acceptFiles ?? "image/*",
    allowMultipleFiles: extra?.allowMultipleFiles ?? false,
    ...(extra?.filePrompt
      ? { filePrompt: extra.filePrompt }
      : { filePrompt: "Upload a local PNG, JPG, WebP, or SVG image" }),
    fields,
    run,
  };
}

function avSpec(
  slug: string,
  name: string,
  desc: string,
  keywords: string[],
  fields: EngineToolSpec["fields"],
  run: (v: EngineValues, files?: EngineFileInput[]) => EngineRunResult | Promise<EngineRunResult>,
  extra?: Partial<EngineToolSpec>,
): EngineToolSpec {
  return {
    slug,
    family: "image-audio-extra",
    categorySlug: "file-tools",
    subcategory: AV_SUB,
    name,
    desc,
    keywords,
    inputTypes: extra?.inputTypes ?? ["audio"],
    outputTypes: extra?.outputTypes ?? ["audio"],
    capabilities: extra?.capabilities ?? ["audio-dsp"],
    ...(extra?.acceptFiles ? { acceptFiles: extra.acceptFiles } : {}),
    ...(extra?.allowMultipleFiles !== undefined
      ? { allowMultipleFiles: extra.allowMultipleFiles }
      : {}),
    ...(extra?.filePrompt ? { filePrompt: extra.filePrompt } : {}),
    fields,
    run,
  };
}

async function runCanvasPixelEdit(
  files: EngineFileInput[] | undefined,
  fn: (
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    img: HTMLImageElement,
    canvas: HTMLCanvasElement,
  ) => {
    mime?: "image/png" | "image/jpeg" | "image/webp";
    filenameSuffix: string;
    summary: string;
    outputText?: string;
  },
): Promise<EngineRunResult> {
  const f = files?.[0];
  if (!f) return { ok: false, error: "Please upload an image file first." };
  const { img, cleanup } = await loadImageInBrowser(f);
  const canvas = document.createElement("canvas");
  try {
    canvas.width = img.naturalWidth || img.width;
    canvas.height = img.naturalHeight || img.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return { ok: false, error: "Canvas 2D context unavailable." };
    ctx.drawImage(img, 0, 0);
    const meta = fn(ctx, canvas.width, canvas.height, img, canvas);
    const mime = meta.mime ?? "image/png";
    const ext = mime === "image/jpeg" ? "jpg" : mime === "image/webp" ? "webp" : "png";
    const bytes = await canvasToUint8(canvas, mime, 0.92);
    const baseName = f.name.replace(/\.[^.]+$/, "");
    return {
      ok: true,
      summary: meta.summary,
      ...(meta.outputText ? { outputText: meta.outputText, outputLabel: "Generated Output" } : {}),
      metrics: [
        { label: "Dimensions", value: `${canvas.width} × ${canvas.height}`, tone: "accent" },
        { label: "Output Size", value: formatBytes(bytes.byteLength) },
      ],
      download: {
        filename: `${baseName}-${meta.filenameSuffix}.${ext}`,
        mimeType: mime,
        content: bytes,
      },
    };
  } finally {
    cleanup();
    canvas.width = 0;
    canvas.height = 0;
  }
}

function hexToRgbTuple(hex: string): [number, number, number] {
  const clean = hex.replace("#", "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean.padEnd(6, "0");
  return [
    parseInt(full.slice(0, 2), 16) || 0,
    parseInt(full.slice(2, 4), 16) || 0,
    parseInt(full.slice(4, 6), 16) || 0,
  ];
}

// ============================================================================
// 26 IMAGE TOOLS + 16 AUDIO/VIDEO TOOLS = 42 TOOLS
// ============================================================================

export const IMAGE_AUDIO_SUITE_TOOLS: EngineToolSpec[] = [
  // 1
  imgSpec(
    "image-rotate-flip",
    "Rotate & Flip Image (90° / 180° / Mirror)",
    "Rotate photos by 90°, 180°, or 270° and flip horizontally or vertically cleanly on local canvas.",
    ["rotate image", "flip image", "mirror photo"],
    [
      {
        key: "angle",
        label: "Rotation",
        type: "select",
        defaultValue: "90",
        options: [
          { label: "0° (No Rotation)", value: "0" },
          { label: "90° Clockwise", value: "90" },
          { label: "180° Upside Down", value: "180" },
          { label: "270° Counter-Clockwise", value: "270" },
        ],
      },
      { key: "flipH", label: "Flip Horizontally (Mirror)", type: "checkbox", defaultValue: false },
      { key: "flipV", label: "Flip Vertically", type: "checkbox", defaultValue: false },
    ],
    (v, files) =>
      runCanvasPixelEdit(files, (ctx, w, h, img, canvas) => {
        const angle = Number(getStringVal(v, "angle", "90"));
        const flipH = getBoolVal(v, "flipH", false) ? -1 : 1;
        const flipV = getBoolVal(v, "flipV", false) ? -1 : 1;
        const swap = angle === 90 || angle === 270;
        canvas.width = swap ? h : w;
        canvas.height = swap ? w : h;
        ctx.save();
        ctx.translate(canvas.width / 2, canvas.height / 2);
        ctx.rotate((angle * Math.PI) / 180);
        ctx.scale(flipH, flipV);
        ctx.drawImage(img, -w / 2, -h / 2);
        ctx.restore();
        return {
          filenameSuffix: `rot${angle}`,
          summary: `Rotated ${angle}°${flipH < 0 ? " + mirrored" : ""}.`,
        };
      }),
  ),

  // 2
  imgSpec(
    "image-adjustments-filter",
    "Image Brightness, Contrast & Saturation Editor",
    "Adjust brightness, contrast, saturation, and hue rotation interactively and export crisp PNG/JPG.",
    ["image filter", "brightness", "contrast", "saturation", "photo editor"],
    [
      {
        key: "brightness",
        label: "Brightness (%)",
        type: "range",
        defaultValue: 110,
        min: 30,
        max: 200,
      },
      {
        key: "contrast",
        label: "Contrast (%)",
        type: "range",
        defaultValue: 110,
        min: 30,
        max: 200,
      },
      {
        key: "saturate",
        label: "Saturation (%)",
        type: "range",
        defaultValue: 115,
        min: 0,
        max: 250,
      },
    ],
    (v, files) =>
      runCanvasPixelEdit(files, (ctx, w, h, img) => {
        const b = getNumberVal(v, "brightness", 110);
        const c = getNumberVal(v, "contrast", 110);
        const s = getNumberVal(v, "saturate", 115);
        ctx.clearRect(0, 0, w, h);
        ctx.filter = `brightness(${b}%) contrast(${c}%) saturate(${s}%)`;
        ctx.drawImage(img, 0, 0, w, h);
        ctx.filter = "none";
        return {
          filenameSuffix: "adjusted",
          summary: `Applied Brightness ${b}%, Contrast ${c}%, Saturation ${s}%.`,
        };
      }),
  ),

  // 3
  imgSpec(
    "image-grayscale-threshold",
    "Grayscale & High-Contrast B/W Converter",
    "Convert color images to luminance-weighted grayscale or crisp pure black-and-white scan threshold.",
    ["grayscale image", "black and white photo", "threshold document scan"],
    [
      {
        key: "mode",
        label: "Mode",
        type: "select",
        defaultValue: "grayscale",
        options: [
          { label: "Smooth Luminance Grayscale", value: "grayscale" },
          { label: "Pure Black & White Threshold (Document Scan)", value: "threshold" },
        ],
      },
      {
        key: "cutoff",
        label: "Threshold Cutoff (0–255)",
        type: "range",
        defaultValue: 140,
        min: 20,
        max: 235,
      },
    ],
    (v, files) =>
      runCanvasPixelEdit(files, (ctx, w, h) => {
        const mode = getStringVal(v, "mode", "grayscale");
        const cutoff = getNumberVal(v, "cutoff", 140);
        const imgData = ctx.getImageData(0, 0, w, h);
        const d = imgData.data;
        for (let i = 0; i < d.length; i += 4) {
          const luma = Math.round(0.299 * d[i]! + 0.587 * d[i + 1]! + 0.114 * d[i + 2]!);
          const out = mode === "threshold" ? (luma >= cutoff ? 255 : 0) : luma;
          d[i] = out;
          d[i + 1] = out;
          d[i + 2] = out;
        }
        ctx.putImageData(imgData, 0, 0);
        return { filenameSuffix: mode, summary: `Converted image to ${mode}.` };
      }),
  ),

  // 4
  imgSpec(
    "image-blur-pixelate",
    "Image Pixelate & Privacy Blur Tool",
    "Pixelate the full image or a rectangular privacy region (faces, plates, emails) locally using pixel block averaging.",
    ["pixelate image", "blur photo", "censor image", "privacy pixelate"],
    [
      {
        key: "blockSize",
        label: "Pixel Block Size (px)",
        type: "number",
        defaultValue: 16,
        min: 4,
        max: 80,
      },
      {
        key: "regionOnly",
        label: "Pixelate center 50% privacy box only",
        type: "checkbox",
        defaultValue: false,
      },
    ],
    (v, files) =>
      runCanvasPixelEdit(files, (ctx, w, h) => {
        const block = Math.max(4, Math.min(80, Math.trunc(getNumberVal(v, "blockSize", 16))));
        const centerOnly = getBoolVal(v, "regionOnly", false);
        const x0 = centerOnly ? Math.floor(w * 0.25) : 0;
        const y0 = centerOnly ? Math.floor(h * 0.25) : 0;
        const x1 = centerOnly ? Math.floor(w * 0.75) : w;
        const y1 = centerOnly ? Math.floor(h * 0.75) : h;
        const imgData = ctx.getImageData(0, 0, w, h);
        const d = imgData.data;
        for (let y = y0; y < y1; y += block) {
          for (let x = x0; x < x1; x += block) {
            const idx =
              (Math.min(h - 1, y + Math.floor(block / 2)) * w +
                Math.min(w - 1, x + Math.floor(block / 2))) *
              4;
            const r = d[idx]!;
            const g = d[idx + 1]!;
            const b = d[idx + 2]!;
            for (let by = y; by < Math.min(y + block, y1); by++) {
              for (let bx = x; bx < Math.min(x + block, x1); bx++) {
                const p = (by * w + bx) * 4;
                d[p] = r;
                d[p + 1] = g;
                d[p + 2] = b;
              }
            }
          }
        }
        ctx.putImageData(imgData, 0, 0);
        return { filenameSuffix: "pixelated", summary: `Applied ${block}px mosaic pixelation.` };
      }),
  ),

  // 5
  imgSpec(
    "image-border-frame",
    "Add Solid or Polaroid Border Frame",
    "Add a clean uniform gallery matte or classic wide-bottom Polaroid border frame in any background color.",
    ["image border", "polaroid frame", "add margin image"],
    [
      {
        key: "padding",
        label: "Border Width (px)",
        type: "number",
        defaultValue: 32,
        min: 4,
        max: 300,
      },
      { key: "color", label: "Frame Color", type: "color", defaultValue: "#ffffff" },
      {
        key: "polaroid",
        label: "Extra Polaroid bottom margin",
        type: "checkbox",
        defaultValue: true,
      },
    ],
    (v, files) =>
      runCanvasPixelEdit(files, (ctx, w, h, img, canvas) => {
        const pad = Math.max(4, Math.trunc(getNumberVal(v, "padding", 32)));
        const color = getStringVal(v, "color", "#ffffff");
        const bottom = getBoolVal(v, "polaroid", true) ? pad * 2.5 : pad;
        canvas.width = w + pad * 2;
        canvas.height = Math.round(h + pad + bottom);
        ctx.fillStyle = color;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, pad, pad);
        return { filenameSuffix: "framed", summary: `Added ${pad}px border frame.` };
      }),
  ),

  // 6
  imgSpec(
    "image-rounded-circle-crop",
    "Rounded Corners & Circular Avatar Maker",
    "Clip any photo into a transparent circular avatar or rounded-square badge exported as crisp PNG.",
    ["circle crop", "round corners image", "avatar maker"],
    [
      {
        key: "circle",
        label: "Circular crop (1:1 centered)",
        type: "checkbox",
        defaultValue: true,
      },
      {
        key: "radiusPct",
        label: "Corner Radius % (if not circle)",
        type: "range",
        defaultValue: 18,
        min: 2,
        max: 50,
      },
    ],
    (v, files) =>
      runCanvasPixelEdit(files, (ctx, w, h, img, canvas) => {
        const circle = getBoolVal(v, "circle", true);
        if (circle) {
          const size = Math.min(w, h);
          canvas.width = size;
          canvas.height = size;
          ctx.clearRect(0, 0, size, size);
          ctx.beginPath();
          ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
          ctx.clip();
          ctx.drawImage(img, (w - size) / 2, (h - size) / 2, size, size, 0, 0, size, size);
          return { filenameSuffix: "circle", summary: `Cropped ${size}×${size} circular PNG.` };
        }
        const r = (Math.min(w, h) * getNumberVal(v, "radiusPct", 18)) / 100;
        ctx.clearRect(0, 0, w, h);
        ctx.beginPath();
        ctx.roundRect(0, 0, w, h, r);
        ctx.clip();
        ctx.drawImage(img, 0, 0, w, h);
        return { filenameSuffix: "rounded", summary: "Applied transparent rounded corners." };
      }),
  ),

  // 7
  imgSpec(
    "image-watermark-overlay",
    "Add Text Watermark to Image",
    "Overlay a translucent single corner stamp or tiled diagonal copyright watermark across any image.",
    ["watermark image", "copyright stamp", "protect photo"],
    [
      { key: "text", label: "Watermark Text", type: "text", defaultValue: "© IJM Preview" },
      {
        key: "opacity",
        label: "Opacity",
        type: "range",
        defaultValue: 0.35,
        min: 0.1,
        max: 1,
        step: 0.05,
      },
      {
        key: "tiled",
        label: "Tile diagonally across entire image",
        type: "checkbox",
        defaultValue: false,
      },
    ],
    (v, files) =>
      runCanvasPixelEdit(files, (ctx, w, h) => {
        const text = getStringVal(v, "text", "© Preview").trim() || "© Preview";
        const op = getNumberVal(v, "opacity", 0.35);
        const tiled = getBoolVal(v, "tiled", false);
        const size = Math.max(16, Math.round(w / 22));
        ctx.save();
        ctx.font = `bold ${size}px sans-serif`;
        ctx.fillStyle = `rgba(255,255,255,${op})`;
        ctx.strokeStyle = `rgba(0,0,0,${op * 0.6})`;
        ctx.lineWidth = 2;
        if (tiled) {
          ctx.rotate(-0.45);
          for (let y = -h; y < h * 2; y += size * 4) {
            for (let x = -w; x < w * 2; x += size * 9) {
              ctx.strokeText(text, x, y);
              ctx.fillText(text, x, y);
            }
          }
        } else {
          ctx.textAlign = "right";
          ctx.strokeText(text, w - 24, h - 24);
          ctx.fillText(text, w - 24, h - 24);
        }
        ctx.restore();
        return { filenameSuffix: "watermarked", summary: "Applied text watermark overlay." };
      }),
  ),

  // 8 (Matches Smart Image Recommender slug `svg-to-png`)
  imgSpec(
    "svg-to-png",
    "SVG to PNG / JPG Rasterizer",
    "Rasterize scalable SVG vectors into high-DPI PNG or JPG images at 1x, 2x, 3x, or custom pixel scale.",
    ["svg to png", "svg to jpg", "rasterize svg", "export svg"],
    [
      {
        key: "scale",
        label: "Scale Multiplier (1–4x)",
        type: "number",
        defaultValue: 2,
        min: 1,
        max: 4,
      },
      {
        key: "format",
        label: "Output Format",
        type: "select",
        defaultValue: "image/png",
        options: [
          { label: "PNG (transparent)", value: "image/png" },
          { label: "JPG (white background)", value: "image/jpeg" },
        ],
      },
    ],
    (v, files) =>
      runCanvasPixelEdit(files, (ctx, w, h, img, canvas) => {
        const scale = Math.max(1, Math.min(4, getNumberVal(v, "scale", 2)));
        const mime = getStringVal(v, "format", "image/png") as "image/png" | "image/jpeg";
        canvas.width = Math.round(w * scale);
        canvas.height = Math.round(h * scale);
        if (mime === "image/jpeg") {
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        return {
          mime,
          filenameSuffix: `${scale}x`,
          summary: `Rasterized vector at ${scale}× (${canvas.width}×${canvas.height} px).`,
        };
      }),
    { acceptFiles: ".svg,image/svg+xml,image/*", inputTypes: ["svg", "image"] },
  ),

  // 9
  imgSpec(
    "image-to-ico",
    "Multi-Size .ICO Favicon Packer",
    "Convert any uploaded image into a genuine multi-resolution Windows/Browser .ICO file containing 16×16, 32×32, and 48×48 icons.",
    ["png to ico", "make favicon ico", "multi size ico"],
    [],
    async (_v, files) => {
      const f = files?.[0];
      if (!f) return { ok: false, error: "Upload a PNG, JPG, WebP, or SVG logo image." };
      const { img, cleanup } = await loadImageInBrowser(f);
      try {
        const sizes = [16, 32, 48];
        const frames: { width: number; height: number; pngBytes: Uint8Array }[] = [];
        for (const sz of sizes) {
          const c = document.createElement("canvas");
          c.width = sz;
          c.height = sz;
          const ctx = c.getContext("2d")!;
          ctx.drawImage(img, 0, 0, sz, sz);
          frames.push({ width: sz, height: sz, pngBytes: await canvasToUint8(c, "image/png") });
          c.width = 0;
          c.height = 0;
        }
        const ico = packIcoFromPngBuffers(frames);
        return {
          ok: true,
          summary: `Packed 3-resolution favicon.ico (16×16, 32×32, 48×48, ${formatBytes(ico.byteLength)}).`,
          metrics: [{ label: "ICO Frames", value: "16, 32, 48 px", tone: "accent" }],
          download: { filename: "favicon.ico", mimeType: "image/x-icon", content: ico },
        };
      } finally {
        cleanup();
      }
    },
    { outputTypes: ["ico"] },
  ),

  // 10
  imgSpec(
    "image-grid-splitter",
    "Image Grid Splitter (Split into Tiles .ZIP)",
    "Slice an image into evenly sized rows × columns (e.g. 3×3 Instagram carousel/grid) and export all tiles in a .ZIP.",
    ["split image grid", "slice image", "3x3 grid maker"],
    [
      { key: "cols", label: "Columns", type: "number", defaultValue: 3, min: 1, max: 8 },
      { key: "rows", label: "Rows", type: "number", defaultValue: 3, min: 1, max: 8 },
    ],
    async (v, files) => {
      const f = files?.[0];
      if (!f) return { ok: false, error: "Upload an image to slice into grid tiles." };
      const cols = Math.max(1, Math.min(8, Math.trunc(getNumberVal(v, "cols", 3))));
      const rows = Math.max(1, Math.min(8, Math.trunc(getNumberVal(v, "rows", 3))));
      const { img, cleanup } = await loadImageInBrowser(f);
      try {
        const w = img.naturalWidth || img.width;
        const h = img.naturalHeight || img.height;
        const tw = Math.floor(w / cols);
        const th = Math.floor(h / rows);
        const entries: { filename: string; bytes: Uint8Array }[] = [];
        const c = document.createElement("canvas");
        c.width = tw;
        c.height = th;
        const ctx = c.getContext("2d")!;
        for (let r = 0; r < rows; r++) {
          for (let col = 0; col < cols; col++) {
            ctx.clearRect(0, 0, tw, th);
            ctx.drawImage(img, col * tw, r * th, tw, th, 0, 0, tw, th);
            entries.push({
              filename: `tile-r${r + 1}-c${col + 1}.png`,
              bytes: await canvasToUint8(c, "image/png"),
            });
          }
        }
        c.width = 0;
        c.height = 0;
        const zip = buildZipArchive(entries);
        return {
          ok: true,
          summary: `Sliced into ${entries.length} tiles (${tw}×${th} px each).`,
          download: { filename: "grid-tiles.zip", mimeType: "application/zip", content: zip },
        };
      } finally {
        cleanup();
      }
    },
    { outputTypes: ["zip"] },
  ),

  // 11
  imgSpec(
    "image-stitch-merge",
    "Stitch Multiple Images (Horizontal / Vertical)",
    "Combine two or more uploaded images side-by-side or stacked vertically into a single PNG collage.",
    ["stitch images", "combine photos", "merge images side by side"],
    [
      {
        key: "layout",
        label: "Direction",
        type: "select",
        defaultValue: "horizontal",
        options: [
          { label: "Side by Side (Horizontal)", value: "horizontal" },
          { label: "Stacked (Vertical)", value: "vertical" },
        ],
      },
      { key: "gap", label: "Gap Spacing (px)", type: "number", defaultValue: 16, min: 0, max: 120 },
    ],
    async (v, files) => {
      if (!files || files.length < 2)
        return { ok: false, error: "Upload at least 2 images to stitch together." };
      const horiz = getStringVal(v, "layout", "horizontal") === "horizontal";
      const gap = Math.max(0, Math.trunc(getNumberVal(v, "gap", 16)));
      const loaded = await Promise.all(files.map(loadImageInBrowser));
      try {
        const imgs = loaded.map((l) => l.img);
        const totalW = horiz
          ? imgs.reduce((a, i) => a + i.width, 0) + gap * (imgs.length - 1)
          : Math.max(...imgs.map((i) => i.width));
        const totalH = horiz
          ? Math.max(...imgs.map((i) => i.height))
          : imgs.reduce((a, i) => a + i.height, 0) + gap * (imgs.length - 1);
        const c = document.createElement("canvas");
        c.width = totalW;
        c.height = totalH;
        const ctx = c.getContext("2d")!;
        let offset = 0;
        for (const im of imgs) {
          ctx.drawImage(im, horiz ? offset : 0, horiz ? 0 : offset);
          offset += (horiz ? im.width : im.height) + gap;
        }
        const bytes = await canvasToUint8(c, "image/png");
        c.width = 0;
        c.height = 0;
        return {
          ok: true,
          summary: `Stitched ${imgs.length} images into ${totalW}×${totalH} px PNG.`,
          download: { filename: "stitched.png", mimeType: "image/png", content: bytes },
        };
      } finally {
        loaded.forEach((l) => l.cleanup());
      }
    },
    { allowMultipleFiles: true, filePrompt: "Upload 2 or more images to combine" },
  ),

  // 12 (Matches Smart Image Recommender slug `image-strip-exif`)
  imgSpec(
    "image-strip-exif",
    "Strip Image EXIF, GPS & Metadata",
    "Remove camera model, timestamps, GPS coordinates, and embedded XMP/IPTC metadata by cleanly re-encoding pixels in browser memory.",
    ["strip exif", "remove photo gps", "clean image metadata", "privacy photo"],
    [
      {
        key: "quality",
        label: "Re-encode Quality",
        type: "range",
        defaultValue: 0.92,
        min: 0.6,
        max: 1,
        step: 0.02,
      },
    ],
    (v, files) =>
      runCanvasPixelEdit(files, (_ctx, _w, _h, _img, _canvas) => {
        const q = getNumberVal(v, "quality", 0.92);
        const isJpeg =
          files?.[0]?.type === "image/jpeg" || /\.jpe?g$/i.test(files?.[0]?.name ?? "");
        return {
          mime: isJpeg ? "image/jpeg" : "image/png",
          filenameSuffix: `clean-q${Math.round(q * 100)}`,
          summary: "Re-encoded raw pixel data — all EXIF, GPS, camera, and XMP segments stripped.",
        };
      }),
    { capabilities: ["privacy", "image-edit"] },
  ),

  // 13
  imgSpec(
    "image-exif-chunk-inspector",
    "JPEG Marker & PNG Chunk Inspector",
    "Inspect embedded binary segments inside JPEG (APP0, APP1 EXIF/XMP, SOF0) and PNG (IHDR, pHYs, tEXt, IEND) headers locally.",
    ["inspect jpeg segments", "png chunks", "exif detector", "metadata audit"],
    [],
    (_v, files) => {
      const f = files?.[0];
      if (!f) return { ok: false, error: "Upload a PNG or JPEG file to inspect binary chunks." };
      const res = inspectImageChunksFromBytes(f.bytes);
      if (res.format === "Unknown" || res.chunks.length === 0) {
        return {
          ok: false,
          error: "No PNG chunk headers or JPEG marker segments found in this file.",
        };
      }
      const hasExif = res.chunks.some(
        (c) => c[0] === "0xFFE1" || c[0] === "tEXt" || c[0] === "iTXt",
      );
      return {
        ok: true,
        summary: `Parsed ${res.chunks.length} ${res.format} segments from "${f.name}".`,
        metrics: [
          { label: "Container", value: res.format, tone: "accent" },
          {
            label: "Metadata Segments",
            value: hasExif ? "Present (EXIF/Text)" : "None Found",
            tone: hasExif ? "warn" : "accent",
          },
        ],
        table: {
          title: `${res.format} Binary Segments`,
          headers: ["Marker / Chunk", "Bytes", "Details"],
          rows: res.chunks,
        },
      };
    },
    { outputTypes: ["table"] },
  ),

  // 14
  imgSpec(
    "image-color-histogram",
    "Image RGB & Luminance Histogram",
    "Sample pixel intensities locally to plot an SVG R/G/B/Luminance distribution chart and tonal key metrics.",
    ["image histogram", "rgb histogram", "exposure analysis"],
    [],
    async (_v, files) => {
      const f = files?.[0];
      if (!f)
        return { ok: false, error: "Upload an image to compute its RGB & luminance histogram." };
      const { img, cleanup } = await loadImageInBrowser(f);
      const c = document.createElement("canvas");
      try {
        const sw = Math.min(256, img.width);
        const sh = Math.min(256, img.height);
        c.width = sw;
        c.height = sh;
        const ctx = c.getContext("2d")!;
        ctx.drawImage(img, 0, 0, sw, sh);
        const d = ctx.getImageData(0, 0, sw, sh).data;
        const bins = new Array<number>(32).fill(0);
        let sumLuma = 0;
        const pxCount = sw * sh;
        for (let i = 0; i < d.length; i += 4) {
          const luma = 0.299 * d[i]! + 0.587 * d[i + 1]! + 0.114 * d[i + 2]!;
          sumLuma += luma;
          const b = Math.min(31, Math.floor(luma / 8));
          bins[b] = (bins[b] ?? 0) + 1;
        }
        const maxBin = Math.max(1, ...bins);
        const bars = bins
          .map((count, i) => {
            const h = Math.round((count / maxBin) * 90);
            return `<rect x="${i * 10 + 4}" y="${100 - h}" width="8" height="${h}" rx="2" fill="#141418" />`;
          })
          .join("");
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 328 110" width="100%" height="120">${bars}</svg>`;
        return {
          ok: true,
          previewSvg: svg,
          metrics: [
            {
              label: "Mean Luminance",
              value: `${Math.round(sumLuma / pxCount)} / 255`,
              tone: "accent",
            },
            { label: "Dimensions", value: `${img.width} × ${img.height}` },
          ],
        };
      } finally {
        cleanup();
        c.width = 0;
        c.height = 0;
      }
    },
    { outputTypes: ["svg", "metrics"] },
  ),

  // 15
  imgSpec(
    "image-invert-negative",
    "Invert Image Colors (Negative Filter)",
    "Invert RGB pixel channels (255 - channel) while preserving alpha transparency.",
    ["invert image", "negative filter", "invert colors"],
    [],
    (_v, files) =>
      runCanvasPixelEdit(files, (ctx, w, h) => {
        const imgData = ctx.getImageData(0, 0, w, h);
        const d = imgData.data;
        for (let i = 0; i < d.length; i += 4) {
          d[i] = 255 - d[i]!;
          d[i + 1] = 255 - d[i + 1]!;
          d[i + 2] = 255 - d[i + 2]!;
        }
        ctx.putImageData(imgData, 0, 0);
        return {
          filenameSuffix: "inverted",
          summary: "Inverted RGB channels while preserving transparency.",
        };
      }),
  ),

  // 16
  imgSpec(
    "image-sepia-duotone",
    "Sepia & Duotone Film Tone Converter",
    "Apply classic warm Sepia toning or modern two-color Duotone shadows/highlights mapping to any photo.",
    ["sepia filter", "duotone image", "vintage film tone"],
    [
      {
        key: "style",
        label: "Tone Preset",
        type: "select",
        defaultValue: "sepia",
        options: [
          { label: "Warm Classic Sepia", value: "sepia" },
          { label: "Duotone (Custom Shadow + Highlight)", value: "duotone" },
        ],
      },
      { key: "shadowHex", label: "Duotone Shadow Color", type: "color", defaultValue: "#141418" },
      {
        key: "highlightHex",
        label: "Duotone Highlight Color",
        type: "color",
        defaultValue: "#d6f538",
      },
    ],
    (v, files) =>
      runCanvasPixelEdit(files, (ctx, w, h) => {
        const style = getStringVal(v, "style", "sepia");
        const imgData = ctx.getImageData(0, 0, w, h);
        const d = imgData.data;
        if (style === "sepia") {
          for (let i = 0; i < d.length; i += 4) {
            const r = d[i]!;
            const g = d[i + 1]!;
            const b = d[i + 2]!;
            d[i] = Math.min(255, Math.round(r * 0.393 + g * 0.769 + b * 0.189));
            d[i + 1] = Math.min(255, Math.round(r * 0.349 + g * 0.686 + b * 0.168));
            d[i + 2] = Math.min(255, Math.round(r * 0.272 + g * 0.534 + b * 0.131));
          }
        } else {
          const [sr, sg, sb] = hexToRgbTuple(getStringVal(v, "shadowHex", "#141418"));
          const [hr, hg, hb] = hexToRgbTuple(getStringVal(v, "highlightHex", "#d6f538"));
          for (let i = 0; i < d.length; i += 4) {
            const t = (0.299 * d[i]! + 0.587 * d[i + 1]! + 0.114 * d[i + 2]!) / 255;
            d[i] = Math.round(sr + (hr - sr) * t);
            d[i + 1] = Math.round(sg + (hg - sg) * t);
            d[i + 2] = Math.round(sb + (hb - sb) * t);
          }
        }
        ctx.putImageData(imgData, 0, 0);
        return { filenameSuffix: style, summary: `Applied ${style} toning.` };
      }),
  ),

  // 17
  imgSpec(
    "image-posterize-quantize",
    "Posterize & Color-Level Reducer",
    "Reduce continuous tonal gradients down to N crisp color levels per RGB channel for screen-print and pop-art effects.",
    ["posterize image", "reduce colors", "pop art filter"],
    [
      {
        key: "levels",
        label: "Levels per Channel (2–16)",
        type: "range",
        defaultValue: 4,
        min: 2,
        max: 16,
      },
    ],
    (v, files) =>
      runCanvasPixelEdit(files, (ctx, w, h) => {
        const levels = Math.max(2, Math.min(16, Math.trunc(getNumberVal(v, "levels", 4))));
        const step = 255 / (levels - 1);
        const imgData = ctx.getImageData(0, 0, w, h);
        const d = imgData.data;
        for (let i = 0; i < d.length; i += 4) {
          d[i] = Math.round(Math.round(d[i]! / step) * step);
          d[i + 1] = Math.round(Math.round(d[i + 1]! / step) * step);
          d[i + 2] = Math.round(Math.round(d[i + 2]! / step) * step);
        }
        ctx.putImageData(imgData, 0, 0);
        return {
          filenameSuffix: `poster${levels}`,
          summary: `Posterized to ${levels} tonal levels per channel.`,
        };
      }),
  ),

  // 18
  imgSpec(
    "image-meme-banner-maker",
    "Caption & Meme Banner Maker",
    "Overlay bold outlined top and bottom caption bars onto any uploaded image locally.",
    ["meme maker", "add caption to image", "social banner text"],
    [
      { key: "topText", label: "Top Caption", type: "text", defaultValue: "100% LOCAL" },
      {
        key: "bottomText",
        label: "Bottom Caption",
        type: "text",
        defaultValue: "ZERO SERVER UPLOADS",
      },
    ],
    (v, files) =>
      runCanvasPixelEdit(files, (ctx, w, h) => {
        const top = getStringVal(v, "topText").trim();
        const bot = getStringVal(v, "bottomText").trim();
        const fs = Math.max(20, Math.round(w / 12));
        ctx.font = `900 ${fs}px Impact, Arial Black, sans-serif`;
        ctx.textAlign = "center";
        ctx.fillStyle = "#ffffff";
        ctx.strokeStyle = "#000000";
        ctx.lineWidth = Math.max(3, Math.round(fs / 8));
        if (top) {
          ctx.strokeText(top, w / 2, fs + 12);
          ctx.fillText(top, w / 2, fs + 12);
        }
        if (bot) {
          ctx.strokeText(bot, w / 2, h - 18);
          ctx.fillText(bot, w / 2, h - 18);
        }
        return { filenameSuffix: "captioned", summary: "Added outlined top/bottom captions." };
      }),
  ),

  // 19
  imgSpec(
    "image-social-media-sizer",
    "Social Media Preset Cover Sizer (OG / IG / YT)",
    "Center-crop and scale any image cleanly to OpenGraph (1200×630), Instagram Square (1080×1080), Story (1080×1920), or YouTube Thumbnail (1280×720).",
    ["social media image size", "og image resizer", "youtube thumbnail crop", "instagram square"],
    [
      {
        key: "preset",
        label: "Target Preset",
        type: "select",
        defaultValue: "og",
        options: [
          { label: "OpenGraph / X Share (1200×630)", value: "og" },
          { label: "Instagram Square (1080×1080)", value: "ig-sq" },
          { label: "Instagram Story / Reels (1080×1920)", value: "ig-story" },
          { label: "YouTube Thumbnail (1280×720)", value: "yt" },
          { label: "LinkedIn Banner (1584×396)", value: "li" },
        ],
      },
    ],
    (v, files) =>
      runCanvasPixelEdit(files, (ctx, w, h, img, canvas) => {
        const dims: Record<string, [number, number]> = {
          og: [1200, 630],
          "ig-sq": [1080, 1080],
          "ig-story": [1080, 1920],
          yt: [1280, 720],
          li: [1584, 396],
        };
        const preset = getStringVal(v, "preset", "og");
        const [tw, th] = dims[preset] ?? [1200, 630];
        canvas.width = tw;
        canvas.height = th;
        const scale = Math.max(tw / w, th / h);
        const dw = w * scale;
        const dh = h * scale;
        ctx.drawImage(img, (tw - dw) / 2, (th - dh) / 2, dw, dh);
        return { filenameSuffix: preset, summary: `Fitted to ${tw}×${th} px (${preset}).` };
      }),
  ),

  // 20
  imgSpec(
    "image-aspect-padder",
    "Aspect Ratio Letterbox Padder (No Cropping)",
    "Pad an image with solid background bars into a 1:1, 16:9, or 4:5 frame without cutting off any edges.",
    ["pad image aspect ratio", "square without crop", "letterbox photo"],
    [
      {
        key: "ratio",
        label: "Target Aspect Ratio",
        type: "select",
        defaultValue: "1:1",
        options: [
          { label: "1:1 Square", value: "1:1" },
          { label: "16:9 Widescreen", value: "16:9" },
          { label: "4:5 Portrait", value: "4:5" },
        ],
      },
      { key: "bg", label: "Padding Background Color", type: "color", defaultValue: "#ffffff" },
    ],
    (v, files) =>
      runCanvasPixelEdit(files, (ctx, w, h, img, canvas) => {
        const rStr = getStringVal(v, "ratio", "1:1");
        const [rw, rh] = rStr.split(":").map(Number);
        const targetRatio = (rw ?? 1) / (rh ?? 1);
        let tw = w;
        let th = h;
        if (w / h > targetRatio) th = Math.round(w / targetRatio);
        else tw = Math.round(h * targetRatio);
        canvas.width = tw;
        canvas.height = th;
        ctx.fillStyle = getStringVal(v, "bg", "#ffffff");
        ctx.fillRect(0, 0, tw, th);
        ctx.drawImage(img, Math.round((tw - w) / 2), Math.round((th - h) / 2));
        return {
          filenameSuffix: "padded",
          summary: `Padded without cropping to ${tw}×${th} (${rStr}).`,
        };
      }),
  ),

  // 21
  imgSpec(
    "image-to-ascii-art",
    "Image to ASCII Art Converter",
    "Convert any uploaded PNG/JPG/WebP image into crisp monospace ASCII text art mapped by pixel brightness.",
    ["image to ascii", "ascii art generator", "photo to text art"],
    [
      {
        key: "cols",
        label: "Character Width (columns)",
        type: "number",
        defaultValue: 64,
        min: 20,
        max: 140,
      },
    ],
    async (v, files) => {
      const f = files?.[0];
      if (!f) return { ok: false, error: "Upload an image to convert into ASCII art." };
      const cols = Math.max(20, Math.min(140, Math.trunc(getNumberVal(v, "cols", 64))));
      const { img, cleanup } = await loadImageInBrowser(f);
      const c = document.createElement("canvas");
      try {
        const rows = Math.max(8, Math.round((img.height / img.width) * cols * 0.5));
        c.width = cols;
        c.height = rows;
        const ctx = c.getContext("2d")!;
        ctx.drawImage(img, 0, 0, cols, rows);
        const d = ctx.getImageData(0, 0, cols, rows).data;
        const ramp = "@%#*+=-:. ";
        const lines: string[] = [];
        for (let y = 0; y < rows; y++) {
          let line = "";
          for (let x = 0; x < cols; x++) {
            const idx = (y * cols + x) * 4;
            const luma = (0.299 * d[idx]! + 0.587 * d[idx + 1]! + 0.114 * d[idx + 2]!) / 255;
            const chIdx = Math.min(ramp.length - 1, Math.floor(luma * (ramp.length - 1)));
            line += ramp[chIdx]!;
          }
          lines.push(line);
        }
        const art = lines.join("\n");
        return {
          ok: true,
          outputText: art,
          outputLabel: `ASCII Art (${cols}×${rows})`,
          download: {
            filename: "ascii-art.txt",
            mimeType: "text/plain;charset=utf-8",
            content: art,
          },
        };
      } finally {
        cleanup();
        c.width = 0;
        c.height = 0;
      }
    },
    { outputTypes: ["text"] },
  ),

  // 22
  imgSpec(
    "image-pixel-art-mosaic",
    "Pixel Art & Retro Sprite Downscaler",
    "Downsample an image to crisp nearest-neighbor retro pixel art blocks (16px, 32px, or 64px grid) scaled back cleanly.",
    ["pixel art maker", "retro sprite", "8bit image"],
    [
      {
        key: "gridWidth",
        label: "Sprite Grid Width (px)",
        type: "number",
        defaultValue: 48,
        min: 8,
        max: 128,
      },
    ],
    (v, files) =>
      runCanvasPixelEdit(files, (ctx, w, h, img) => {
        const gw = Math.max(8, Math.min(128, Math.trunc(getNumberVal(v, "gridWidth", 48))));
        const gh = Math.max(8, Math.round((h / w) * gw));
        const tmp = document.createElement("canvas");
        tmp.width = gw;
        tmp.height = gh;
        tmp.getContext("2d")!.drawImage(img, 0, 0, gw, gh);
        ctx.clearRect(0, 0, w, h);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(tmp, 0, 0, w, h);
        tmp.width = 0;
        tmp.height = 0;
        return {
          filenameSuffix: "pixelart",
          summary: `Quantized to crisp ${gw}×${gh} pixel grid.`,
        };
      }),
  ),

  // 23
  imgSpec(
    "image-background-color-key",
    "Remove Solid Background Color (Chroma Key)",
    "Remove solid white, green, or custom background colors into PNG transparency using Euclidean RGB distance tolerance.",
    ["remove solid background", "color to transparent", "chroma key png"],
    [
      { key: "keyColor", label: "Target Background Color", type: "color", defaultValue: "#ffffff" },
      {
        key: "tolerance",
        label: "Color Tolerance (0–180)",
        type: "range",
        defaultValue: 40,
        min: 5,
        max: 180,
      },
    ],
    (v, files) =>
      runCanvasPixelEdit(files, (ctx, w, h) => {
        const [kr, kg, kb] = hexToRgbTuple(getStringVal(v, "keyColor", "#ffffff"));
        const tol = getNumberVal(v, "tolerance", 40);
        const imgData = ctx.getImageData(0, 0, w, h);
        const d = imgData.data;
        let cleared = 0;
        for (let i = 0; i < d.length; i += 4) {
          const dist = Math.hypot(d[i]! - kr, d[i + 1]! - kg, d[i + 2]! - kb);
          if (dist <= tol) {
            d[i + 3] = 0;
            cleared++;
          }
        }
        ctx.putImageData(imgData, 0, 0);
        return {
          filenameSuffix: "transparent",
          summary: `Made ${cleared.toLocaleString()} background pixels transparent.`,
        };
      }),
  ),

  // 24
  imgSpec(
    "image-color-replacer",
    "Replace Target Color in Image",
    "Swap any source hex color (within tolerance) across logos, icons, or diagrams to a new target brand color.",
    ["replace color image", "recolor logo", "swap hex color"],
    [
      {
        key: "fromColor",
        label: "Source Color to Replace",
        type: "color",
        defaultValue: "#000000",
      },
      { key: "toColor", label: "New Target Color", type: "color", defaultValue: "#1e40af" },
      { key: "tolerance", label: "Tolerance", type: "range", defaultValue: 45, min: 5, max: 160 },
    ],
    (v, files) =>
      runCanvasPixelEdit(files, (ctx, w, h) => {
        const [fr, fg, fb] = hexToRgbTuple(getStringVal(v, "fromColor", "#000000"));
        const [tr, tg, tb] = hexToRgbTuple(getStringVal(v, "toColor", "#1e40af"));
        const tol = getNumberVal(v, "tolerance", 45);
        const imgData = ctx.getImageData(0, 0, w, h);
        const d = imgData.data;
        let changed = 0;
        for (let i = 0; i < d.length; i += 4) {
          if (d[i + 3]! > 0 && Math.hypot(d[i]! - fr, d[i + 1]! - fg, d[i + 2]! - fb) <= tol) {
            d[i] = tr;
            d[i + 1] = tg;
            d[i + 2] = tb;
            changed++;
          }
        }
        ctx.putImageData(imgData, 0, 0);
        return {
          filenameSuffix: "recolored",
          summary: `Recolored ${changed.toLocaleString()} matching pixels.`,
        };
      }),
  ),

  // 25
  imgSpec(
    "base64-to-image-decoder",
    "Base64 / Data URL to Image Converter",
    "Decode an inline Base64 Data URL (data:image/png;base64,...) or raw PNG/JPEG Base64 string back into a downloadable image file.",
    ["base64 to image", "base64 to png", "decode image base64"],
    [
      {
        key: "base64",
        label: "Base64 String or Data URL",
        type: "textarea",
        defaultValue:
          "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAQAAAAECAYAAACp8Z5+AAAAEklEQVQImWP8z8Dw/z8DEwMSAACZ2wX9h6f3+gAAAABJRU5ErkJggg==",
        rows: 4,
      },
    ],
    (v) => {
      const raw = getStringVal(v, "base64").trim();
      if (!raw) return { ok: false, error: "Paste a Base64 string or Data URL." };
      const m = raw.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.*)$/s);
      const mime = m?.[1] ?? "image/png";
      const b64 = (m?.[2] ?? raw).replace(/\s+/g, "");
      try {
        const bin = atob(b64);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        const ext = mime.includes("jpeg") ? "jpg" : mime.includes("webp") ? "webp" : "png";
        return {
          ok: true,
          metrics: [
            { label: "Format", value: mime, tone: "accent" },
            { label: "Size", value: formatBytes(bytes.byteLength) },
          ],
          download: { filename: `decoded-image.${ext}`, mimeType: mime, content: bytes },
        };
      } catch {
        return { ok: false, error: "Invalid Base64 image string." };
      }
    },
    { inputTypes: ["text"], acceptFiles: undefined, filePrompt: undefined },
  ),

  // 26
  imgSpec(
    "css-sprite-sheet-generator",
    "CSS Sprite Sheet & Coordinates Generator",
    "Pack multiple icon/sprite images into a horizontal PNG sprite sheet and generate matching CSS background-position classes.",
    ["css sprite generator", "sprite sheet", "combine icons css"],
    [
      {
        key: "padding",
        label: "Icon Padding (px)",
        type: "number",
        defaultValue: 4,
        min: 0,
        max: 64,
      },
    ],
    async (v, files) => {
      if (!files || files.length < 2)
        return {
          ok: false,
          error: "Upload 2 or more icon/image files to generate a sprite sheet.",
        };
      const pad = Math.max(0, Math.trunc(getNumberVal(v, "padding", 4)));
      const loaded = await Promise.all(files.map(loadImageInBrowser));
      try {
        const imgs = loaded.map((l) => l.img);
        const totalW = imgs.reduce((a, i) => a + i.width + pad, 0);
        const maxH = Math.max(...imgs.map((i) => i.height));
        const c = document.createElement("canvas");
        c.width = totalW;
        c.height = maxH;
        const ctx = c.getContext("2d")!;
        let x = 0;
        const cssRules = [
          `.sprite { background-image: url('sprite.png'); background-repeat: no-repeat; display: inline-block; }`,
        ];
        imgs.forEach((im, idx) => {
          ctx.drawImage(im, x, 0);
          const cls = files[idx]!.name.replace(/\.[^.]+$/, "")
            .toLowerCase()
            .replace(/[^a-z0-9_-]/g, "-");
          cssRules.push(
            `.sprite-${cls} { width: ${im.width}px; height: ${im.height}px; background-position: -${x}px 0px; }`,
          );
          x += im.width + pad;
        });
        const png = await canvasToUint8(c, "image/png");
        c.width = 0;
        c.height = 0;
        return {
          ok: true,
          outputText: cssRules.join("\n"),
          outputLabel: "Generated CSS Sprite Classes",
          download: { filename: "sprite.png", mimeType: "image/png", content: png },
        };
      } finally {
        loaded.forEach((l) => l.cleanup());
      }
    },
    { allowMultipleFiles: true, filePrompt: "Upload 2+ icons or images to pack into sprite.png" },
  ),

  // ========================================================================
  // 16 AUDIO WAV DSP & VIDEO / SUBTITLE TOOLS
  // ========================================================================

  // 27
  avSpec(
    "audio-tone-generator",
    "Pure Tone Signal Generator (.WAV)",
    "Synthesize Sine, Square, Triangle, or Sawtooth audio test tones at exact frequency (Hz), duration, and volume as 16-bit PCM WAV.",
    ["tone generator", "sine wave wav", "frequency generator", "test tone"],
    [
      {
        key: "freq",
        label: "Frequency (Hz)",
        type: "number",
        defaultValue: 440,
        min: 20,
        max: 20000,
      },
      {
        key: "duration",
        label: "Duration (seconds)",
        type: "number",
        defaultValue: 2,
        min: 0.2,
        max: 30,
        step: 0.2,
      },
      {
        key: "wave",
        label: "Waveform",
        type: "select",
        defaultValue: "sine",
        options: [
          { label: "Sine Wave", value: "sine" },
          { label: "Square Wave", value: "square" },
          { label: "Triangle Wave", value: "triangle" },
          { label: "Sawtooth Wave", value: "sawtooth" },
        ],
      },
      {
        key: "amp",
        label: "Amplitude (0.1–0.95)",
        type: "range",
        defaultValue: 0.5,
        min: 0.1,
        max: 0.95,
        step: 0.05,
      },
    ],
    (v) => {
      const freq = Math.max(20, Math.min(20000, getNumberVal(v, "freq", 440)));
      const dur = Math.max(0.1, Math.min(30, getNumberVal(v, "duration", 2)));
      const amp = Math.max(0.05, Math.min(0.95, getNumberVal(v, "amp", 0.5)));
      const wave = getStringVal(v, "wave", "sine");
      const sr = 44100;
      const n = Math.floor(sr * dur);
      const buf = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const phase = (i * freq) / sr;
        const frac = phase - Math.floor(phase);
        let val = 0;
        if (wave === "sine") val = Math.sin(2 * Math.PI * phase);
        else if (wave === "square") val = frac < 0.5 ? 1 : -1;
        else if (wave === "triangle") val = 4 * Math.abs(frac - 0.5) - 1;
        else val = 2 * frac - 1;
        buf[i] = val * amp;
      }
      const wavBytes = encodeWavPcm16({ sampleRate: sr, channels: 1, samples: [buf] });
      return {
        ok: true,
        summary: `Synthesized ${dur}s ${freq} Hz ${wave} wave (${formatBytes(wavBytes.byteLength)}).`,
        download: {
          filename: `tone-${freq}hz-${wave}.wav`,
          mimeType: "audio/wav",
          content: wavBytes,
        },
      };
    },
    { inputTypes: ["number"] },
  ),

  // 28
  avSpec(
    "audio-trimmer-cutter",
    "WAV Audio Trimmer & Cutter",
    "Trim a 16-bit PCM .WAV audio file to exact Start and End seconds locally without re-compression loss.",
    ["trim wav", "cut audio", "clip wav"],
    [
      {
        key: "startSec",
        label: "Start Time (seconds)",
        type: "number",
        defaultValue: 0,
        min: 0,
        step: 0.1,
      },
      {
        key: "endSec",
        label: "End Time (seconds)",
        type: "number",
        defaultValue: 2,
        min: 0.1,
        step: 0.1,
      },
    ],
    (v, files) => {
      const f = files?.[0];
      if (!f) return { ok: false, error: "Upload a 16-bit PCM .wav file to trim." };
      try {
        const wav = parseWavPcm16(f.bytes);
        const totalFrames = wav.samples[0]?.length ?? 0;
        const sFrame = Math.max(
          0,
          Math.min(totalFrames, Math.floor(getNumberVal(v, "startSec", 0) * wav.sampleRate)),
        );
        const eFrame = Math.max(
          sFrame + 1,
          Math.min(totalFrames, Math.floor(getNumberVal(v, "endSec", 2) * wav.sampleRate)),
        );
        const sliced = wav.samples.map((ch) => ch.slice(sFrame, eFrame));
        const out = encodeWavPcm16({
          sampleRate: wav.sampleRate,
          channels: wav.channels,
          samples: sliced,
        });
        return {
          ok: true,
          summary: `Trimmed to ${((eFrame - sFrame) / wav.sampleRate).toFixed(2)}s.`,
          download: { filename: `trimmed-${f.name}`, mimeType: "audio/wav", content: out },
        };
      } catch (err) {
        return { ok: false, error: err instanceof Error ? err.message : "Failed to parse WAV." };
      }
    },
    { acceptFiles: ".wav,audio/wav", filePrompt: "Upload a 16-bit PCM .wav file" },
  ),

  // 29
  avSpec(
    "audio-gain-normalizer",
    "WAV Audio Peak Normalizer & Gain Boost",
    "Normalize 16-bit PCM .WAV audio to a target peak ceiling (-0.1 dBFS, -1 dBFS, -3 dBFS) without clipping.",
    ["normalize audio", "wav gain", "boost audio volume"],
    [
      {
        key: "targetDb",
        label: "Target Peak Ceiling (dBFS)",
        type: "number",
        defaultValue: -1,
        min: -24,
        max: 0,
        step: 0.5,
      },
    ],
    (v, files) => {
      const f = files?.[0];
      if (!f) return { ok: false, error: "Upload a 16-bit PCM .wav file." };
      try {
        const wav = parseWavPcm16(f.bytes);
        let peak = 0;
        for (const ch of wav.samples)
          for (let i = 0; i < ch.length; i++) peak = Math.max(peak, Math.abs(ch[i]!));
        if (peak <= 0) return { ok: false, error: "Audio is completely silent (peak = 0)." };
        const targetLin = Math.pow(10, Math.min(0, getNumberVal(v, "targetDb", -1)) / 20);
        const gain = targetLin / peak;
        const outSamples = wav.samples.map((ch) =>
          ch.map((s) => Math.max(-1, Math.min(1, s * gain))),
        );
        const bytes = encodeWavPcm16({
          sampleRate: wav.sampleRate,
          channels: wav.channels,
          samples: outSamples,
        });
        return {
          ok: true,
          summary: `Applied ${(20 * Math.log10(gain)).toFixed(2)} dB normalization gain.`,
          download: { filename: `normalized-${f.name}`, mimeType: "audio/wav", content: bytes },
        };
      } catch (err) {
        return { ok: false, error: err instanceof Error ? err.message : "Invalid WAV." };
      }
    },
    { acceptFiles: ".wav,audio/wav" },
  ),

  // 30
  avSpec(
    "audio-fade-editor",
    "WAV Audio Fade-In & Fade-Out Editor",
    "Apply smooth fade-in and fade-out ramps in seconds to the start and end of any PCM .WAV clip.",
    ["audio fade in", "fade out wav", "smooth audio edges"],
    [
      {
        key: "fadeIn",
        label: "Fade-In Duration (s)",
        type: "number",
        defaultValue: 0.5,
        min: 0,
        max: 30,
        step: 0.1,
      },
      {
        key: "fadeOut",
        label: "Fade-Out Duration (s)",
        type: "number",
        defaultValue: 0.5,
        min: 0,
        max: 30,
        step: 0.1,
      },
    ],
    (v, files) => {
      const f = files?.[0];
      if (!f) return { ok: false, error: "Upload a 16-bit PCM .wav file." };
      try {
        const wav = parseWavPcm16(f.bytes);
        const inFrames = Math.floor(Math.max(0, getNumberVal(v, "fadeIn", 0.5)) * wav.sampleRate);
        const outFrames = Math.floor(Math.max(0, getNumberVal(v, "fadeOut", 0.5)) * wav.sampleRate);
        const n = wav.samples[0]?.length ?? 0;
        const faded = wav.samples.map((ch) => {
          const copy = new Float32Array(ch);
          for (let i = 0; i < Math.min(n, inFrames); i++)
            copy[i] = copy[i]! * (i / Math.max(1, inFrames));
          for (let i = 0; i < Math.min(n, outFrames); i++)
            copy[n - 1 - i] = copy[n - 1 - i]! * (i / Math.max(1, outFrames));
          return copy;
        });
        const bytes = encodeWavPcm16({
          sampleRate: wav.sampleRate,
          channels: wav.channels,
          samples: faded,
        });
        return {
          ok: true,
          summary: `Applied ${getNumberVal(v, "fadeIn", 0.5)}s fade-in and ${getNumberVal(v, "fadeOut", 0.5)}s fade-out.`,
          download: { filename: `faded-${f.name}`, mimeType: "audio/wav", content: bytes },
        };
      } catch (err) {
        return { ok: false, error: err instanceof Error ? err.message : "Invalid WAV." };
      }
    },
    { acceptFiles: ".wav,audio/wav" },
  ),

  // 31
  avSpec(
    "audio-speed-resampler",
    "WAV Audio Speed & Pitch Resampler",
    "Speed up or slow down 16-bit PCM .WAV audio (0.5× to 2.0×) via linear sample interpolation.",
    ["audio speed changer", "slow down wav", "speed up audio"],
    [
      {
        key: "speed",
        label: "Speed Factor (0.5–2.0×)",
        type: "number",
        defaultValue: 1.25,
        min: 0.5,
        max: 2.0,
        step: 0.05,
      },
    ],
    (v, files) => {
      const f = files?.[0];
      if (!f) return { ok: false, error: "Upload a 16-bit PCM .wav file." };
      try {
        const wav = parseWavPcm16(f.bytes);
        const speed = Math.max(0.25, Math.min(4, getNumberVal(v, "speed", 1.25)));
        const inLen = wav.samples[0]?.length ?? 0;
        const outLen = Math.max(1, Math.floor(inLen / speed));
        const resampled = wav.samples.map((ch) => {
          const out = new Float32Array(outLen);
          for (let i = 0; i < outLen; i++) {
            const pos = i * speed;
            const i0 = Math.floor(pos);
            const frac = pos - i0;
            const s0 = ch[Math.min(inLen - 1, i0)] ?? 0;
            const s1 = ch[Math.min(inLen - 1, i0 + 1)] ?? s0;
            out[i] = s0 + (s1 - s0) * frac;
          }
          return out;
        });
        const bytes = encodeWavPcm16({
          sampleRate: wav.sampleRate,
          channels: wav.channels,
          samples: resampled,
        });
        return {
          ok: true,
          summary: `Resampled at ${speed}× (${(outLen / wav.sampleRate).toFixed(2)}s).`,
          download: { filename: `${speed}x-${f.name}`, mimeType: "audio/wav", content: bytes },
        };
      } catch (err) {
        return { ok: false, error: err instanceof Error ? err.message : "Invalid WAV." };
      }
    },
    { acceptFiles: ".wav,audio/wav" },
  ),

  // 32
  avSpec(
    "audio-stereo-mono-converter",
    "WAV Stereo ⇄ Mono Channel Converter",
    "Downmix 2-channel stereo PCM WAV recordings to mono (50% L + 50% R) to halve size or duplicate mono to stereo.",
    ["stereo to mono", "mono to stereo wav", "downmix wav"],
    [],
    (_v, files) => {
      const f = files?.[0];
      if (!f) return { ok: false, error: "Upload a 16-bit PCM .wav file." };
      try {
        const wav = parseWavPcm16(f.bytes);
        if (wav.channels >= 2) {
          const l = wav.samples[0]!;
          const r = wav.samples[1]!;
          const mono = new Float32Array(l.length);
          for (let i = 0; i < l.length; i++) mono[i] = (l[i]! + r[i]!) * 0.5;
          const bytes = encodeWavPcm16({
            sampleRate: wav.sampleRate,
            channels: 1,
            samples: [mono],
          });
          return {
            ok: true,
            summary: "Downmixed Stereo → Mono (1 channel).",
            download: { filename: `mono-${f.name}`, mimeType: "audio/wav", content: bytes },
          };
        }
        const bytes = encodeWavPcm16({
          sampleRate: wav.sampleRate,
          channels: 2,
          samples: [wav.samples[0]!, new Float32Array(wav.samples[0]!)],
        });
        return {
          ok: true,
          summary: "Converted Mono → Dual-Channel Stereo.",
          download: { filename: `stereo-${f.name}`, mimeType: "audio/wav", content: bytes },
        };
      } catch (err) {
        return { ok: false, error: err instanceof Error ? err.message : "Invalid WAV." };
      }
    },
    { acceptFiles: ".wav,audio/wav" },
  ),

  // 33
  avSpec(
    "audio-reverse",
    "Reverse WAV Audio Track",
    "Reverse PCM audio frames cleanly backwards for sound effects, backmasking checks, or audio loops.",
    ["reverse audio", "backwards wav"],
    [],
    (_v, files) => {
      const f = files?.[0];
      if (!f) return { ok: false, error: "Upload a 16-bit PCM .wav file." };
      try {
        const wav = parseWavPcm16(f.bytes);
        const rev = wav.samples.map((ch) => new Float32Array(ch).reverse());
        const bytes = encodeWavPcm16({
          sampleRate: wav.sampleRate,
          channels: wav.channels,
          samples: rev,
        });
        return {
          ok: true,
          summary: "Reversed all PCM audio frames.",
          download: { filename: `reversed-${f.name}`, mimeType: "audio/wav", content: bytes },
        };
      } catch (err) {
        return { ok: false, error: err instanceof Error ? err.message : "Invalid WAV." };
      }
    },
    { acceptFiles: ".wav,audio/wav" },
  ),

  // 34
  avSpec(
    "audio-merge-concat",
    "Merge / Concatenate WAV Audio Clips",
    "Join multiple matching-sample-rate PCM .WAV audio clips back-to-back into a single continuous recording.",
    ["merge wav", "join audio clips", "concatenate wav"],
    [],
    (_v, files) => {
      if (!files || files.length < 2)
        return { ok: false, error: "Upload 2 or more .wav files to join." };
      try {
        const parsed = files.map((f) => parseWavPcm16(f.bytes));
        const sr = parsed[0]!.sampleRate;
        const ch = parsed[0]!.channels;
        if (parsed.some((p) => p.sampleRate !== sr || p.channels !== ch)) {
          return {
            ok: false,
            error: "All WAV files must share the same sample rate and channel count.",
          };
        }
        const total = parsed.reduce((a, p) => a + (p.samples[0]?.length ?? 0), 0);
        const merged = Array.from({ length: ch }, () => new Float32Array(total));
        let off = 0;
        for (const p of parsed) {
          const len = p.samples[0]?.length ?? 0;
          for (let c = 0; c < ch; c++) merged[c]!.set(p.samples[c]!, off);
          off += len;
        }
        const bytes = encodeWavPcm16({ sampleRate: sr, channels: ch, samples: merged });
        return {
          ok: true,
          summary: `Joined ${files.length} clips (${(total / sr).toFixed(2)}s total).`,
          download: { filename: "merged-audio.wav", mimeType: "audio/wav", content: bytes },
        };
      } catch (err) {
        return { ok: false, error: err instanceof Error ? err.message : "Merge failed." };
      }
    },
    { allowMultipleFiles: true, acceptFiles: ".wav,audio/wav" },
  ),

  // 35
  avSpec(
    "audio-waveform-inspector",
    "WAV Waveform, Peak & RMS Level Inspector",
    "Inspect PCM .WAV sample rate, duration, Peak dBFS, RMS loudness dBFS, and render a clean SVG waveform preview.",
    ["audio waveform", "peak rms meter", "inspect wav"],
    [],
    (_v, files) => {
      const f = files?.[0];
      if (!f) return { ok: false, error: "Upload a 16-bit PCM .wav file." };
      try {
        const wav = parseWavPcm16(f.bytes);
        const mono = wav.samples[0]!;
        let peak = 0;
        let sq = 0;
        for (let i = 0; i < mono.length; i++) {
          const a = Math.abs(mono[i]!);
          if (a > peak) peak = a;
          sq += a * a;
        }
        const rms = Math.sqrt(sq / Math.max(1, mono.length));
        const peakDb = peak > 0 ? (20 * Math.log10(peak)).toFixed(2) : "-∞";
        const rmsDb = rms > 0 ? (20 * Math.log10(rms)).toFixed(2) : "-∞";
        const bars = 60;
        const step = Math.max(1, Math.floor(mono.length / bars));
        const rects = Array.from({ length: bars }, (_, b) => {
          let m = 0;
          for (let i = b * step; i < Math.min(mono.length, (b + 1) * step); i++)
            m = Math.max(m, Math.abs(mono[i]!));
          const bh = Math.max(2, Math.round(m * 88));
          return `<rect x="${b * 6 + 2}" y="${50 - bh / 2}" width="4" height="${bh}" rx="2" fill="#141418" />`;
        }).join("");
        return {
          ok: true,
          previewSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 364 100" width="100%" height="110">${rects}</svg>`,
          metrics: [
            {
              label: "Duration",
              value: `${(mono.length / wav.sampleRate).toFixed(2)}s`,
              tone: "accent",
            },
            { label: "Sample Rate", value: `${wav.sampleRate} Hz (${wav.channels}ch)` },
            { label: "Peak Level", value: `${peakDb} dBFS` },
            { label: "RMS Loudness", value: `${rmsDb} dBFS` },
          ],
        };
      } catch (err) {
        return { ok: false, error: err instanceof Error ? err.message : "Invalid WAV." };
      }
    },
    { acceptFiles: ".wav,audio/wav", outputTypes: ["svg", "metrics"] },
  ),

  // 36
  avSpec(
    "audio-silence-detector",
    "WAV Silence Detector & Auto-Trimmer",
    "Detect silence below a dBFS threshold and automatically trim dead leading and trailing silence from PCM .WAV audio.",
    ["remove silence wav", "detect silence audio", "auto trim wav"],
    [
      {
        key: "threshDb",
        label: "Silence Threshold (dBFS)",
        type: "number",
        defaultValue: -45,
        min: -80,
        max: -10,
      },
    ],
    (v, files) => {
      const f = files?.[0];
      if (!f) return { ok: false, error: "Upload a 16-bit PCM .wav file." };
      try {
        const wav = parseWavPcm16(f.bytes);
        const thresh = Math.pow(10, getNumberVal(v, "threshDb", -45) / 20);
        const n = wav.samples[0]?.length ?? 0;
        let first = 0;
        let last = n - 1;
        while (first < n && wav.samples.every((ch) => Math.abs(ch[first]!) < thresh)) first++;
        while (last > first && wav.samples.every((ch) => Math.abs(ch[last]!) < thresh)) last--;
        if (last <= first)
          return { ok: false, error: "Entire audio file is below the silence threshold." };
        const trimmed = wav.samples.map((ch) => ch.slice(first, last + 1));
        const bytes = encodeWavPcm16({
          sampleRate: wav.sampleRate,
          channels: wav.channels,
          samples: trimmed,
        });
        return {
          ok: true,
          summary: `Trimmed ${(first / wav.sampleRate).toFixed(2)}s leading and ${((n - 1 - last) / wav.sampleRate).toFixed(2)}s trailing silence.`,
          download: {
            filename: `trimmed-silence-${f.name}`,
            mimeType: "audio/wav",
            content: bytes,
          },
        };
      } catch (err) {
        return { ok: false, error: err instanceof Error ? err.message : "Invalid WAV." };
      }
    },
    { acceptFiles: ".wav,audio/wav" },
  ),

  // 37
  avSpec(
    "audio-noise-generator",
    "White, Pink & Brown Noise Generator (.WAV)",
    "Synthesize clean White, Pink (1/f), or Brownian ambient focus/calibration noise tracks as 16-bit PCM WAV.",
    ["white noise generator", "pink noise wav", "brown noise", "focus audio"],
    [
      {
        key: "color",
        label: "Noise Color",
        type: "select",
        defaultValue: "pink",
        options: [
          { label: "Pink Noise (Balanced 1/f)", value: "pink" },
          { label: "Brown Noise (Deep Rumble)", value: "brown" },
          { label: "White Noise (Flat Spectrum)", value: "white" },
        ],
      },
      {
        key: "duration",
        label: "Duration (seconds)",
        type: "number",
        defaultValue: 5,
        min: 1,
        max: 30,
      },
    ],
    (v) => {
      const color = getStringVal(v, "color", "pink");
      const dur = Math.max(1, Math.min(30, getNumberVal(v, "duration", 5)));
      const sr = 22050;
      const n = Math.floor(sr * dur);
      const out = new Float32Array(n);
      let b0 = 0,
        b1 = 0,
        b2 = 0,
        brown = 0;
      for (let i = 0; i < n; i++) {
        const w = Math.random() * 2 - 1;
        if (color === "white") out[i] = w * 0.25;
        else if (color === "brown") {
          brown = (brown + 0.03 * w) / 1.03;
          out[i] = Math.max(-0.8, Math.min(0.8, brown * 2.5));
        } else {
          b0 = 0.99765 * b0 + w * 0.099046;
          b1 = 0.963 * b1 + w * 0.2965164;
          b2 = 0.57 * b2 + w * 1.0526913;
          out[i] = Math.max(-0.8, Math.min(0.8, (b0 + b1 + b2 + w * 0.1848) * 0.12));
        }
      }
      const bytes = encodeWavPcm16({ sampleRate: sr, channels: 1, samples: [out] });
      return {
        ok: true,
        summary: `Generated ${dur}s ${color} noise track.`,
        download: { filename: `${color}-noise-${dur}s.wav`, mimeType: "audio/wav", content: bytes },
      };
    },
    { inputTypes: ["select"] },
  ),

  // 38
  avSpec(
    "bpm-metronome-click-track",
    "BPM Metronome Click Track Generator (.WAV)",
    "Generate an accented practice metronome click track WAV at exact BPM tempo and beats per bar.",
    ["click track generator", "metronome wav", "bpm practice track"],
    [
      { key: "bpm", label: "Tempo (BPM)", type: "number", defaultValue: 120, min: 40, max: 240 },
      {
        key: "beatsPerBar",
        label: "Beats Per Bar",
        type: "number",
        defaultValue: 4,
        min: 2,
        max: 12,
      },
      { key: "bars", label: "Number of Bars", type: "number", defaultValue: 4, min: 1, max: 32 },
    ],
    (v) => {
      const bpm = Math.max(40, Math.min(240, getNumberVal(v, "bpm", 120)));
      const bpb = Math.max(2, Math.min(12, Math.trunc(getNumberVal(v, "beatsPerBar", 4))));
      const bars = Math.max(1, Math.min(32, Math.trunc(getNumberVal(v, "bars", 4))));
      const sr = 22050;
      const secPerBeat = 60 / bpm;
      const totalBeats = bpb * bars;
      const totalSamples = Math.ceil(totalBeats * secPerBeat * sr);
      const out = new Float32Array(totalSamples);
      const clickSamples = Math.floor(0.03 * sr);
      for (let beat = 0; beat < totalBeats; beat++) {
        const start = Math.floor(beat * secPerBeat * sr);
        const freq = beat % bpb === 0 ? 1200 : 800;
        const amp = beat % bpb === 0 ? 0.75 : 0.45;
        for (let k = 0; k < clickSamples && start + k < totalSamples; k++) {
          const env = 1 - k / clickSamples;
          out[start + k] = Math.sin((2 * Math.PI * freq * k) / sr) * env * amp;
        }
      }
      const bytes = encodeWavPcm16({ sampleRate: sr, channels: 1, samples: [out] });
      return {
        ok: true,
        summary: `Generated ${bars}-bar click track at ${bpm} BPM (${(totalSamples / sr).toFixed(1)}s).`,
        download: { filename: `click-${bpm}bpm.wav`, mimeType: "audio/wav", content: bytes },
      };
    },
    { inputTypes: ["number"] },
  ),

  // 39
  avSpec(
    "video-frame-snapshot",
    "Video Frame Snapshot Extractor",
    "Seek to an exact timestamp (seconds) in any browser-playable MP4/WebM/MOV video and capture a high-resolution PNG frame.",
    ["video to png", "capture video frame", "video screenshot"],
    [
      {
        key: "timestamp",
        label: "Timestamp (seconds)",
        type: "number",
        defaultValue: 1,
        min: 0,
        step: 0.25,
      },
    ],
    async (v, files) => {
      const f = files?.[0];
      if (!f) return { ok: false, error: "Upload a local video file (.mp4, .webm, .mov)." };
      if (typeof document === "undefined")
        return { ok: false, error: "Requires browser video decoder." };
      const url = URL.createObjectURL(
        new Blob([new Uint8Array(f.bytes)], { type: f.type || "video/mp4" }),
      );
      const video = document.createElement("video");
      video.muted = true;
      video.playsInline = true;
      try {
        const metaReady = waitForVideoEvent(video, "loadedmetadata");
        video.src = url;
        await metaReady;
        const t = Math.min(
          Math.max(0, getNumberVal(v, "timestamp", 1)),
          Math.max(0, video.duration - 0.05),
        );
        const seekReady = waitForVideoEvent(video, "seeked");
        video.currentTime = t;
        await seekReady;
        const c = document.createElement("canvas");
        c.width = video.videoWidth || 1280;
        c.height = video.videoHeight || 720;
        c.getContext("2d")!.drawImage(video, 0, 0, c.width, c.height);
        const png = await canvasToUint8(c, "image/png");
        c.width = 0;
        c.height = 0;
        return {
          ok: true,
          summary: `Captured ${video.videoWidth}×${video.videoHeight} frame at ${t.toFixed(2)}s.`,
          download: { filename: `frame-${t.toFixed(1)}s.png`, mimeType: "image/png", content: png },
        };
      } catch (err) {
        return { ok: false, error: err instanceof Error ? err.message : "Frame capture failed." };
      } finally {
        video.pause();
        video.removeAttribute("src");
        video.load();
        URL.revokeObjectURL(url);
      }
    },
    {
      acceptFiles: "video/*",
      inputTypes: ["video"],
      outputTypes: ["image"],
      filePrompt: "Upload a local .mp4, .webm, or .mov video",
    },
  ),

  // 40
  avSpec(
    "video-metadata-inspector",
    "Video Resolution, Duration & Container Inspector",
    "Inspect local video resolution, duration, aspect ratio, file bitrate estimate, and container magic bytes.",
    ["video info", "video resolution checker", "inspect mp4"],
    [],
    async (_v, files) => {
      const f = files?.[0];
      if (!f) return { ok: false, error: "Upload a video file to inspect." };
      if (typeof document === "undefined")
        return { ok: false, error: "Requires browser video decoder." };
      const url = URL.createObjectURL(
        new Blob([new Uint8Array(f.bytes)], { type: f.type || "video/mp4" }),
      );
      const video = document.createElement("video");
      try {
        const metaReady = waitForVideoEvent(video, "loadedmetadata");
        video.src = url;
        await metaReady;
        const kbps = video.duration > 0 ? Math.round((f.size * 8) / (video.duration * 1000)) : 0;
        return {
          ok: true,
          metrics: [
            {
              label: "Resolution",
              value: `${video.videoWidth} × ${video.videoHeight}`,
              tone: "accent",
            },
            { label: "Duration", value: `${video.duration.toFixed(2)} s` },
            { label: "Avg Bitrate", value: `${kbps.toLocaleString()} kbps` },
            { label: "File Size", value: formatBytes(f.size) },
          ],
        };
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : "Metadata inspection failed.",
        };
      } finally {
        video.pause();
        video.removeAttribute("src");
        video.load();
        URL.revokeObjectURL(url);
      }
    },
    { acceptFiles: "video/*", inputTypes: ["video"], outputTypes: ["metrics"] },
  ),

  // 41
  avSpec(
    "video-contact-sheet",
    "Video Storyboard Contact Sheet Generator",
    "Capture 6 evenly spaced thumbnails from a local video and assemble them into a single 3×2 storyboard PNG sheet.",
    ["video contact sheet", "storyboard generator", "video thumbnails grid"],
    [],
    async (_v, files) => {
      const f = files?.[0];
      if (!f) return { ok: false, error: "Upload a video file to generate a 3×2 storyboard." };
      if (typeof document === "undefined")
        return { ok: false, error: "Requires browser video decoder." };
      const url = URL.createObjectURL(
        new Blob([new Uint8Array(f.bytes)], { type: f.type || "video/mp4" }),
      );
      const video = document.createElement("video");
      video.muted = true;
      try {
        const metaReady = waitForVideoEvent(video, "loadedmetadata");
        video.src = url;
        await metaReady;
        const tw = 320;
        const th = Math.max(
          120,
          Math.round((video.videoHeight / Math.max(1, video.videoWidth)) * tw),
        );
        const c = document.createElement("canvas");
        c.width = tw * 3;
        c.height = th * 2;
        const sheetWidth = c.width;
        const sheetHeight = c.height;
        const ctx = c.getContext("2d")!;
        for (let i = 0; i < 6; i++) {
          const t = ((i + 0.5) / 6) * Math.max(0.1, video.duration);
          const seekReady = waitForVideoEvent(video, "seeked");
          video.currentTime = t;
          await seekReady;
          ctx.drawImage(video, (i % 3) * tw, Math.floor(i / 3) * th, tw, th);
        }
        const png = await canvasToUint8(c, "image/png");
        c.width = 0;
        c.height = 0;
        return {
          ok: true,
          summary: `Generated 3×2 contact sheet (${sheetWidth}×${sheetHeight} px).`,
          download: { filename: "video-storyboard.png", mimeType: "image/png", content: png },
        };
      } catch (err) {
        return { ok: false, error: err instanceof Error ? err.message : "Contact sheet failed." };
      } finally {
        video.pause();
        video.removeAttribute("src");
        video.load();
        URL.revokeObjectURL(url);
      }
    },
    { acceptFiles: "video/*", inputTypes: ["video"], outputTypes: ["image"] },
  ),

  // 42
  avSpec(
    "subtitle-srt-vtt-converter",
    "Subtitle SRT ⇄ WebVTT Converter & Time Shifter",
    "Convert SubRip (.srt) subtitles to WebVTT (.vtt) or vice versa while optionally shifting all cues by ±milliseconds.",
    ["srt to vtt", "vtt to srt", "subtitle time shift", "sync subtitles"],
    [
      {
        key: "subs",
        label: "SRT or WebVTT Content",
        type: "textarea",
        defaultValue:
          "1\n00:00:01,500 --> 00:00:04,200\nHello world!\n\n2\n00:00:05,000 --> 00:00:08,500\nSubtitles synced locally.",
        rows: 5,
      },
      {
        key: "target",
        label: "Output Format",
        type: "select",
        defaultValue: "vtt",
        options: [
          { label: "WebVTT (.vtt)", value: "vtt" },
          { label: "SubRip (.srt)", value: "srt" },
        ],
      },
      {
        key: "shiftMs",
        label: "Time Shift (milliseconds, +/-)",
        type: "number",
        defaultValue: 0,
        min: -600000,
        max: 600000,
      },
    ],
    (v) => {
      const raw = getStringVal(v, "subs").trim();
      if (!raw) return { ok: false, error: "Paste SRT or WebVTT subtitle content." };
      const target = getStringVal(v, "target", "vtt") === "srt" ? "srt" : "vtt";
      const shift = Math.trunc(getNumberVal(v, "shiftMs", 0));
      const out = shiftSrtVttSubtitles(raw, target, shift);
      return {
        ok: true,
        outputText: out,
        outputLabel: `Converted ${target.toUpperCase()} (${shift >= 0 ? "+" : ""}${shift} ms)`,
        download: {
          filename: `subtitles.${target}`,
          mimeType:
            target === "vtt" ? "text/vtt;charset=utf-8" : "application/x-subrip;charset=utf-8",
          content: out,
        },
      };
    },
    { inputTypes: ["srt", "text"], outputTypes: ["vtt", "srt"] },
  ),
];
