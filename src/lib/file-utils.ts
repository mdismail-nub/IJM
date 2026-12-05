export interface FileValidationOptions {
  maxSizeBytes?: number;
  allowedExtensions?: string[];
  allowedMimePrefixes?: string[];
}

export interface FileValidationResult {
  valid: boolean;
  error?: string;
}

const DEFAULT_MAX_SIZE_BYTES = 50 * 1024 * 1024; // 50 MB default limit
export const MAX_IMAGE_DIMENSION_PX = 12000;
export const MAX_IMAGE_MEGAPIXELS = 64;
const MAX_FILENAME_LENGTH = 120;

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return "0 B";
  if (bytes === 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const k = 1024;
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(k)), units.length - 1);
  const val = bytes / Math.pow(k, i);
  const formatted = i === 0 ? Math.round(val).toString() : val.toFixed(val >= 10 ? 1 : 2);
  return `${formatted} ${units[i] ?? "B"}`;
}

export function getFileExtension(filename: string): string {
  const trimmed = filename.trim();
  const lastDot = trimmed.lastIndexOf(".");
  if (lastDot <= 0 || lastDot === trimmed.length - 1) return "";
  return trimmed.slice(lastDot + 1).toLowerCase();
}

export function sanitizeFilename(name: string, fallback = "download"): string {
  const baseOnly = name.trim().replace(/^.*[/\\]/, "");
  const cleaned = baseOnly
    .replace(/[^a-zA-Z0-9._-]+/g, "-")
    .replace(/\.{2,}/g, ".")
    .replace(/-+/g, "-")
    .replace(/^[._-]+|[._-]+$/g, "");
  if (!cleaned) return fallback;
  if (cleaned.length <= MAX_FILENAME_LENGTH) return cleaned;

  const dotIdx = cleaned.lastIndexOf(".");
  if (dotIdx > 0 && cleaned.length - dotIdx <= 12) {
    const ext = cleaned.slice(dotIdx);
    const stem = cleaned.slice(0, MAX_FILENAME_LENGTH - ext.length).replace(/[._-]+$/, "");
    return `${stem || fallback}${ext}`;
  }
  return cleaned.slice(0, MAX_FILENAME_LENGTH).replace(/[._-]+$/, "") || fallback;
}

export function parseAcceptExtensions(accept?: string): string[] {
  if (!accept) return [];
  const exts = new Set<string>();
  for (const token of accept.split(",")) {
    const t = token.trim().toLowerCase();
    if (t.startsWith(".") && /^[a-z0-9]{1,10}$/.test(t.slice(1))) {
      exts.add(t.slice(1));
    }
  }
  return Array.from(exts);
}

export type MagicFileKind =
  | "pdf"
  | "png"
  | "jpeg"
  | "webp"
  | "gif"
  | "bmp"
  | "ico"
  | "zip"
  | "wav"
  | "mp3"
  | "mp4"
  | "svg"
  | "executable"
  | "text"
  | "unknown";

export function inspectFileMagicBytes(bytes: Uint8Array): MagicFileKind {
  if (!bytes || bytes.length === 0) return "unknown";

  // Reject native executables / scripts disguised as assets
  if (
    (bytes.length >= 2 && bytes[0] === 0x4d && bytes[1] === 0x5a) || // MZ (PE/EXE/DLL)
    (bytes.length >= 4 &&
      bytes[0] === 0x7f &&
      bytes[1] === 0x45 &&
      bytes[2] === 0x4c &&
      bytes[3] === 0x46) || // ELF
    (bytes.length >= 4 &&
      ((bytes[0] === 0xfe && bytes[1] === 0xed && bytes[2] === 0xfa && bytes[3] === 0xce) ||
        (bytes[0] === 0xfe && bytes[1] === 0xed && bytes[2] === 0xfa && bytes[3] === 0xcf) ||
        (bytes[0] === 0xcf && bytes[1] === 0xfa && bytes[2] === 0xed && bytes[3] === 0xfe))) // Mach-O
  ) {
    return "executable";
  }

  // PDF: %PDF-
  if (
    bytes.length >= 5 &&
    bytes[0] === 0x25 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x44 &&
    bytes[3] === 0x46 &&
    bytes[4] === 0x2d
  ) {
    return "pdf";
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return "png";
  }

  // JPEG: FF D8 FF
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "jpeg";
  }

  // GIF: GIF87a / GIF89a
  if (
    bytes.length >= 6 &&
    bytes[0] === 0x47 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x38 &&
    (bytes[4] === 0x37 || bytes[4] === 0x39) &&
    bytes[5] === 0x61
  ) {
    return "gif";
  }

  // RIFF containers: WEBP / WAVE
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46
  ) {
    if (bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50) {
      return "webp";
    }
    if (bytes[8] === 0x57 && bytes[9] === 0x41 && bytes[10] === 0x56 && bytes[11] === 0x45) {
      return "wav";
    }
  }

  // BMP: BM
  if (bytes.length >= 2 && bytes[0] === 0x42 && bytes[1] === 0x4d) {
    return "bmp";
  }

  // ICO: 00 00 01 00
  if (
    bytes.length >= 4 &&
    bytes[0] === 0x00 &&
    bytes[1] === 0x00 &&
    bytes[2] === 0x01 &&
    bytes[3] === 0x00
  ) {
    return "ico";
  }

  // ZIP / XLSX / DOCX: PK\x03\x04 or empty PK\x05\x06
  if (
    bytes.length >= 4 &&
    bytes[0] === 0x50 &&
    bytes[1] === 0x4b &&
    ((bytes[2] === 0x03 && bytes[3] === 0x04) || (bytes[2] === 0x05 && bytes[3] === 0x06))
  ) {
    return "zip";
  }

  // MP3: ID3 or MPEG frame sync
  if (
    (bytes.length >= 3 && bytes[0] === 0x49 && bytes[1] === 0x44 && bytes[2] === 0x33) ||
    (bytes.length >= 2 && bytes[0] === 0xff && ((bytes[1] ?? 0) & 0xe0) === 0xe0)
  ) {
    return "mp3";
  }

  // ISO BMFF / MP4 / MOV: ....ftyp
  if (
    bytes.length >= 12 &&
    bytes[4] === 0x66 &&
    bytes[5] === 0x74 &&
    bytes[6] === 0x79 &&
    bytes[7] === 0x70
  ) {
    return "mp4";
  }

  // UTF-8 text / SVG inspection (no NUL bytes in leading slice)
  const hasNul = bytes.some((b) => b === 0);
  if (!hasNul) {
    const headText = new TextDecoder("utf-8", { fatal: false })
      .decode(bytes.subarray(0, 512))
      .trimStart()
      .toLowerCase();
    if (
      headText.startsWith("<svg") ||
      (headText.startsWith("<?xml") && headText.includes("<svg"))
    ) {
      return "svg";
    }
    return "text";
  }

  return "unknown";
}

const STRICT_EXT_MAGIC_MAP: Record<string, MagicFileKind[]> = {
  pdf: ["pdf"],
  png: ["png"],
  jpg: ["jpeg"],
  jpeg: ["jpeg"],
  webp: ["webp"],
  gif: ["gif"],
  bmp: ["bmp"],
  ico: ["ico"],
  svg: ["svg"],
  xlsx: ["zip"],
  zip: ["zip"],
  wav: ["wav"],
  mp3: ["mp3"],
};

const TEXT_EXTENSIONS = new Set([
  "txt",
  "csv",
  "tsv",
  "json",
  "md",
  "markdown",
  "html",
  "htm",
  "xml",
  "yaml",
  "yml",
  "toml",
  "ini",
  "env",
  "log",
  "srt",
  "vtt",
  "ics",
  "vcf",
  "har",
  "css",
  "js",
  "ts",
  "sql",
]);

async function readBlobSliceBytes(blob: Blob, maxBytes: number): Promise<Uint8Array> {
  const slice = typeof blob.slice === "function" ? blob.slice(0, maxBytes) : blob;
  if (typeof slice.arrayBuffer === "function") {
    return new Uint8Array(await slice.arrayBuffer());
  }
  if (typeof FileReader !== "undefined") {
    return await new Promise<Uint8Array>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (reader.result instanceof ArrayBuffer) {
          resolve(new Uint8Array(reader.result));
        } else {
          reject(new Error("Could not read file bytes."));
        }
      };
      reader.onerror = () => reject(new Error("Could not read file bytes."));
      reader.readAsArrayBuffer(slice);
    });
  }
  if (typeof Response !== "undefined") {
    return new Uint8Array(await new Response(slice).arrayBuffer());
  }
  return new Uint8Array(0);
}

export async function validateFileSignature(
  file: Blob & { name: string; type?: string },
): Promise<FileValidationResult> {
  if (!file || typeof file.slice !== "function") {
    return { valid: true };
  }

  const head = await readBlobSliceBytes(file, 512);
  const detected = inspectFileMagicBytes(head);

  if (detected === "executable") {
    return {
      valid: false,
      error: `"${file.name}" appears to be an executable binary and cannot be processed.`,
    };
  }

  const ext = getFileExtension(file.name);
  if (ext && STRICT_EXT_MAGIC_MAP[ext]) {
    const expected = STRICT_EXT_MAGIC_MAP[ext]!;
    if (!expected.includes(detected)) {
      return {
        valid: false,
        error: `"${file.name}" content signature does not match a valid .${ext.toUpperCase()} file.`,
      };
    }
  } else if (ext && TEXT_EXTENSIONS.has(ext) && detected !== "text" && detected !== "svg") {
    return {
      valid: false,
      error: `"${file.name}" appears to contain binary data rather than UTF-8 text (.${ext}).`,
    };
  }

  if (detected === "svg") {
    const checkLen = Math.min(file.size, 256 * 1024);
    const svgBytes = await readBlobSliceBytes(file, checkLen);
    const svgText = new TextDecoder("utf-8", { fatal: false }).decode(svgBytes);
    if (/<script\b|javascript:|on[a-z]+\s*=/i.test(svgText)) {
      return {
        valid: false,
        error: `"${file.name}" contains active script or event-handler markup inside SVG and was blocked.`,
      };
    }
  }

  return { valid: true };
}

export function validateDecodedImageDimensions(
  width: number,
  height: number,
  filename = "image",
): FileValidationResult {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    return {
      valid: false,
      error: `"${filename}" has invalid zero or corrupt pixel dimensions.`,
    };
  }
  if (width > MAX_IMAGE_DIMENSION_PX || height > MAX_IMAGE_DIMENSION_PX) {
    return {
      valid: false,
      error: `"${filename}" (${width}×${height} px) exceeds the ${MAX_IMAGE_DIMENSION_PX.toLocaleString()} px safety limit.`,
    };
  }
  const megapixels = (width * height) / 1_000_000;
  if (megapixels > MAX_IMAGE_MEGAPIXELS) {
    return {
      valid: false,
      error: `"${filename}" (${megapixels.toFixed(1)} MP) exceeds the ${MAX_IMAGE_MEGAPIXELS} MP browser memory limit.`,
    };
  }
  return { valid: true };
}

export function validateFile(
  file: { name: string; size: number; type?: string },
  options: FileValidationOptions = {},
): FileValidationResult {
  const maxBytes = options.maxSizeBytes ?? DEFAULT_MAX_SIZE_BYTES;

  if (!file || typeof file.name !== "string" || file.name.trim() === "") {
    return { valid: false, error: "Invalid file selected." };
  }

  if (file.size <= 0) {
    return { valid: false, error: `"${file.name}" is empty (0 bytes).` };
  }

  if (file.size > maxBytes) {
    return {
      valid: false,
      error: `"${file.name}" (${formatBytes(file.size)}) exceeds the maximum size limit of ${formatBytes(maxBytes)}.`,
    };
  }

  const ext = getFileExtension(file.name);
  if (options.allowedExtensions && options.allowedExtensions.length > 0) {
    const normalizedAllowed = options.allowedExtensions.map((e) =>
      e.replace(/^\./, "").toLowerCase(),
    );
    if (!ext || !normalizedAllowed.includes(ext)) {
      return {
        valid: false,
        error: `"${file.name}" has an unsupported file type. Accepted formats: ${normalizedAllowed.map((e) => `.${e}`).join(", ")}.`,
      };
    }
  }

  if (options.allowedMimePrefixes && options.allowedMimePrefixes.length > 0 && file.type) {
    const mime = file.type.toLowerCase();
    const matchesMime = options.allowedMimePrefixes.some((prefix) =>
      mime.startsWith(prefix.toLowerCase()),
    );
    if (!matchesMime) {
      return {
        valid: false,
        error: `"${file.name}" (${file.type}) is not a supported format.`,
      };
    }
  }

  return { valid: true };
}

export function downloadBlob(blob: Blob, filename: string): void {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = sanitizeFilename(filename, "download");
  anchor.style.display = "none";
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadText(
  content: string,
  filename: string,
  mimeType = "text/plain;charset=utf-8",
): void {
  const blob = new Blob([content], { type: mimeType });
  downloadBlob(blob, filename);
}

export function downloadBytes(
  bytes: Uint8Array,
  filename: string,
  mimeType = "application/octet-stream",
): void {
  const blob = new Blob([new Uint8Array(bytes)], { type: mimeType });
  downloadBlob(blob, filename);
}

const RECENT_TOOLS_KEY = "utilitydock_recent_tools_v1";
const MAX_RECENT_TOOLS = 6;

export function getRecentToolSlugs(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(RECENT_TOOLS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === "string");
  } catch {
    return [];
  }
}

export function recordRecentTool(slug: string): string[] {
  if (typeof window === "undefined" || !slug.trim()) return [];
  try {
    const existing = getRecentToolSlugs().filter((item) => item !== slug);
    const updated = [slug, ...existing].slice(0, MAX_RECENT_TOOLS);
    window.localStorage.setItem(RECENT_TOOLS_KEY, JSON.stringify(updated));
    return updated;
  } catch {
    return [];
  }
}

export function clearRecentTools(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(RECENT_TOOLS_KEY);
  } catch {
    // Ignore storage errors in restricted environments
  }
}

const FAVORITE_TOOLS_KEY = "ijm_favorite_tools_v1";
const MAX_FAVORITE_TOOLS = 48;

export function getFavoriteToolSlugs(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(FAVORITE_TOOLS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === "string");
  } catch {
    return [];
  }
}

export function isFavoriteTool(slug: string): boolean {
  return getFavoriteToolSlugs().includes(slug);
}

export function toggleFavoriteTool(slug: string): {
  favorites: string[];
  isFavorite: boolean;
} {
  if (typeof window === "undefined" || !slug.trim()) {
    return { favorites: [], isFavorite: false };
  }
  try {
    const existing = getFavoriteToolSlugs();
    const exists = existing.includes(slug);
    const updated = exists
      ? existing.filter((item) => item !== slug)
      : [slug, ...existing].slice(0, MAX_FAVORITE_TOOLS);
    window.localStorage.setItem(FAVORITE_TOOLS_KEY, JSON.stringify(updated));
    return { favorites: updated, isFavorite: !exists };
  } catch {
    return { favorites: [], isFavorite: false };
  }
}

export function clearFavoriteTools(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(FAVORITE_TOOLS_KEY);
  } catch {
    // Ignore storage errors in restricted environments
  }
}
