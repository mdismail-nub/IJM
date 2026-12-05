import { formatBytes, getFileExtension } from "../file-utils";

export type DetectedImageFormat = "png" | "jpeg" | "webp" | "gif" | "bmp" | "svg" | "unknown";

export interface LocalImageInspection {
  ok: boolean;
  fileName: string;
  extension: string;
  declaredMime: string;
  detectedFormat: DetectedImageFormat;
  extensionMismatch: boolean;
  sizeBytes: number;
  width: number;
  height: number;
  megapixels: number;
  aspectRatioLabel: string;
  isSquare: boolean;
  hasTransparency: boolean | null;
  error?: string;
}

export interface ImageToolRecommendation {
  slug: string;
  title: string;
  reason: string;
  priority: number;
  badge: string;
}

const MAX_IMAGE_FILE_BYTES = 50 * 1024 * 1024; // 50 MB
const MAX_DIMENSION_PX = 16000;

export function detectImageSignature(bytes: Uint8Array): DetectedImageFormat {
  if (!bytes || bytes.length < 4) return "unknown";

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
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "jpeg";
  }

  // GIF: GIF87a or GIF89a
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

  // WebP: RIFF....WEBP
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return "webp";
  }

  // BMP: BM
  if (bytes[0] === 0x42 && bytes[1] === 0x4d) {
    return "bmp";
  }

  // SVG: XML or <svg tag in first 512 bytes
  const headSlice = new TextDecoder("utf-8", { fatal: false })
    .decode(bytes.subarray(0, 512))
    .trimStart()
    .toLowerCase();
  if (
    headSlice.startsWith("<svg") ||
    (headSlice.startsWith("<?xml") && headSlice.includes("<svg"))
  ) {
    return "svg";
  }

  return "unknown";
}

function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function computeAspectRatioLabel(width: number, height: number): string {
  if (width <= 0 || height <= 0) return "Unknown";
  const divisor = gcd(width, height);
  const rw = Math.round(width / divisor);
  const rh = Math.round(height / divisor);
  if (rw <= 25 && rh <= 25) return `${rw}:${rh}`;
  const ratio = width / height;
  if (Math.abs(ratio - 16 / 9) < 0.03) return "~16:9";
  if (Math.abs(ratio - 4 / 3) < 0.03) return "~4:3";
  if (Math.abs(ratio - 3 / 2) < 0.03) return "~3:2";
  if (Math.abs(ratio - 1) < 0.02) return "~1:1";
  return `${ratio.toFixed(2)}:1`;
}

export function recommendToolsForImage(
  inspection: LocalImageInspection,
): ImageToolRecommendation[] {
  if (!inspection.ok) return [];

  const recs: ImageToolRecommendation[] = [];
  const { sizeBytes, width, height, megapixels, detectedFormat, isSquare, hasTransparency } =
    inspection;

  // 1. Large file -> Compress Images
  if (sizeBytes >= 350 * 1024) {
    recs.push({
      slug: "compress-images",
      title: "Compress Images",
      badge: "Size Optimization",
      priority: sizeBytes >= 1024 * 1024 ? 100 : 88,
      reason: `This ${detectedFormat.toUpperCase()} is ${formatBytes(sizeBytes)}. Batch compression can shrink file size substantially for web & email.`,
    });
  }

  // 2. Very large dimensions -> Resize Images
  if (width > 1920 || height > 1920 || megapixels > 3) {
    recs.push({
      slug: "resize-images",
      title: "Resize Images",
      badge: "Large Dimensions",
      priority: width > 3200 || height > 3200 ? 96 : 84,
      reason: `Dimensions are ${width}×${height} px (${megapixels.toFixed(1)} MP). Scale down to web-friendly widths like 1200px or 1920px.`,
    });
  }

  // 3. Logo / icon / transparent square -> Favicon or ICO
  if ((isSquare && width <= 1024) || (hasTransparency && width <= 1024 && height <= 1024)) {
    recs.push({
      slug: "favicon-generator",
      title: "Favicon Generator",
      badge: hasTransparency ? "Transparent Icon" : "Square Graphic",
      priority: 90,
      reason: `${isSquare ? "Square 1:1 ratio" : "Compact graphic"}${hasTransparency ? " with alpha transparency" : ""} (${width}×${height} px) — ideal for generating 16×16 to 512×512 website favicons.`,
    });
  }

  // 4. Format conversion suggestions
  if (detectedFormat === "webp" || detectedFormat === "bmp" || detectedFormat === "png") {
    recs.push({
      slug: "convert-images",
      title: "Convert WebP / JPG / PNG",
      badge: "Format",
      priority: detectedFormat === "webp" ? 92 : 76,
      reason:
        detectedFormat === "webp"
          ? "Detected WebP format — convert to universally compatible JPG or PNG in one click."
          : `Convert ${detectedFormat.toUpperCase()} to WebP for smaller web payloads or ${detectedFormat === "png" ? "JPG" : "PNG"}.`,
    });
  } else if (detectedFormat === "svg") {
    recs.push({
      slug: "svg-to-png",
      title: "SVG to PNG / JPG Rasterizer",
      badge: "Vector Export",
      priority: 95,
      reason: "Vector SVG detected — rasterize cleanly at 1x, 2x, or custom pixel resolutions.",
    });
  } else {
    recs.push({
      slug: "convert-images",
      title: "Convert WebP / JPG / PNG",
      badge: "Format",
      priority: 72,
      reason: "Switch between JPG, PNG, and WebP formats with adjustable quality.",
    });
  }

  // 5. Crop / social ratio
  if (!isSquare || width > 600) {
    recs.push({
      slug: "crop-image",
      title: "Crop Image",
      badge: `Ratio ${inspection.aspectRatioLabel}`,
      priority: 78,
      reason: `Current aspect ratio is ${inspection.aspectRatioLabel} (${width}×${height}). Crop cleanly to 1:1, 16:9, 4:3, or custom coordinates.`,
    });
  }

  // 6. Print & DPI inspection
  if (width >= 1000 || height >= 1000 || detectedFormat === "png" || detectedFormat === "jpeg") {
    recs.push({
      slug: "image-dpi-checker",
      title: "Image DPI & Dimensions Checker",
      badge: "Print & Metadata",
      priority: 70,
      reason:
        "Inspect embedded PNG pHYs or JPEG JFIF DPI headers and verify physical inches/cm print dimensions.",
    });
  }

  // 7. Color palette extraction
  recs.push({
    slug: "extract-image-colors",
    title: "Extract Colors from Image",
    badge: "Brand Palette",
    priority: 66,
    reason: "Pull dominant HEX, RGB, and HSL swatches or eyedrop exact brand colors locally.",
  });

  // 8. Privacy / EXIF stripping for JPEGs
  if (detectedFormat === "jpeg") {
    recs.push({
      slug: "image-strip-exif",
      title: "Strip Image EXIF & Metadata",
      badge: "Privacy",
      priority: 80,
      reason:
        "JPEG photos often embed camera model, timestamps, or GPS metadata. Strip metadata cleanly before sharing.",
    });
  }

  // 9. Document / PDF assembly
  recs.push({
    slug: "image-to-pdf",
    title: "Image / JPG to PDF",
    badge: "Document",
    priority: 62,
    reason: "Package this image (or a batch of photos) into a print-ready A4 or Letter PDF.",
  });

  return recs.sort((a, b) => b.priority - a.priority).slice(0, 6);
}

export async function inspectImageFileLocally(file: File): Promise<{
  inspection: LocalImageInspection;
  recommendations: ImageToolRecommendation[];
  previewUrl: string | null;
}> {
  const ext = getFileExtension(file.name);
  if (!file || file.size <= 0) {
    return {
      inspection: {
        ok: false,
        fileName: file?.name ?? "unknown",
        extension: ext,
        declaredMime: file?.type ?? "",
        detectedFormat: "unknown",
        extensionMismatch: false,
        sizeBytes: 0,
        width: 0,
        height: 0,
        megapixels: 0,
        aspectRatioLabel: "Unknown",
        isSquare: false,
        hasTransparency: null,
        error: "Selected file is empty (0 bytes).",
      },
      recommendations: [],
      previewUrl: null,
    };
  }

  if (file.size > MAX_IMAGE_FILE_BYTES) {
    return {
      inspection: {
        ok: false,
        fileName: file.name,
        extension: ext,
        declaredMime: file.type,
        detectedFormat: "unknown",
        extensionMismatch: false,
        sizeBytes: file.size,
        width: 0,
        height: 0,
        megapixels: 0,
        aspectRatioLabel: "Unknown",
        isSquare: false,
        hasTransparency: null,
        error: `File exceeds the ${formatBytes(MAX_IMAGE_FILE_BYTES)} local browser safety limit.`,
      },
      recommendations: [],
      previewUrl: null,
    };
  }

  const headSlice = new Uint8Array(await file.slice(0, 512).arrayBuffer());
  const detectedFormat = detectImageSignature(headSlice);
  if (detectedFormat === "unknown") {
    return {
      inspection: {
        ok: false,
        fileName: file.name,
        extension: ext,
        declaredMime: file.type,
        detectedFormat: "unknown",
        extensionMismatch: false,
        sizeBytes: file.size,
        width: 0,
        height: 0,
        megapixels: 0,
        aspectRatioLabel: "Unknown",
        isSquare: false,
        hasTransparency: null,
        error: `"${file.name}" does not have a valid PNG, JPEG, WebP, GIF, BMP, or SVG image signature.`,
      },
      recommendations: [],
      previewUrl: null,
    };
  }

  const expectedExts: Record<DetectedImageFormat, string[]> = {
    png: ["png"],
    jpeg: ["jpg", "jpeg"],
    webp: ["webp"],
    gif: ["gif"],
    bmp: ["bmp"],
    svg: ["svg"],
    unknown: [],
  };
  const extensionMismatch = Boolean(ext && !expectedExts[detectedFormat].includes(ext));

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Browser failed to decode this image."));
      el.src = objectUrl;
    });

    const width = img.naturalWidth || img.width;
    const height = img.naturalHeight || img.height;
    const dimCheck = validateDecodedImageDimensions(width, height, file.name);

    if (!dimCheck.valid || width > MAX_DIMENSION_PX || height > MAX_DIMENSION_PX) {
      URL.revokeObjectURL(objectUrl);
      return {
        inspection: {
          ok: false,
          fileName: file.name,
          extension: ext,
          declaredMime: file.type,
          detectedFormat,
          extensionMismatch,
          sizeBytes: file.size,
          width,
          height,
          megapixels: 0,
          aspectRatioLabel: "Unknown",
          isSquare: false,
          hasTransparency: null,
          error:
            dimCheck.error ??
            `Image dimensions (${width}×${height}) are invalid or exceed ${MAX_DIMENSION_PX}px.`,
        },
        recommendations: [],
        previewUrl: null,
      };
    }

    // Sample down to max 64x64 canvas to safely inspect alpha channel without heavy memory
    let hasTransparency: boolean | null = null;
    if (
      detectedFormat === "png" ||
      detectedFormat === "webp" ||
      detectedFormat === "gif" ||
      detectedFormat === "svg"
    ) {
      try {
        const sampleW = Math.min(64, width);
        const sampleH = Math.min(64, height);
        const canvas = document.createElement("canvas");
        canvas.width = sampleW;
        canvas.height = sampleH;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(img, 0, 0, sampleW, sampleH);
          const data = ctx.getImageData(0, 0, sampleW, sampleH).data;
          hasTransparency = false;
          for (let i = 3; i < data.length; i += 4) {
            if ((data[i] ?? 255) < 250) {
              hasTransparency = true;
              break;
            }
          }
        }
        canvas.width = 0;
        canvas.height = 0;
      } catch {
        hasTransparency = null;
      }
    } else {
      hasTransparency = false;
    }

    const inspection: LocalImageInspection = {
      ok: true,
      fileName: file.name,
      extension: ext,
      declaredMime: file.type || `image/${detectedFormat}`,
      detectedFormat,
      extensionMismatch,
      sizeBytes: file.size,
      width,
      height,
      megapixels: (width * height) / 1_000_000,
      aspectRatioLabel: computeAspectRatioLabel(width, height),
      isSquare: Math.abs(width - height) <= Math.max(2, Math.round(Math.max(width, height) * 0.03)),
      hasTransparency,
    };

    return {
      inspection,
      recommendations: recommendToolsForImage(inspection),
      previewUrl: objectUrl,
    };
  } catch (err) {
    URL.revokeObjectURL(objectUrl);
    return {
      inspection: {
        ok: false,
        fileName: file.name,
        extension: ext,
        declaredMime: file.type,
        detectedFormat,
        extensionMismatch,
        sizeBytes: file.size,
        width: 0,
        height: 0,
        megapixels: 0,
        aspectRatioLabel: "Unknown",
        isSquare: false,
        hasTransparency: null,
        error:
          err instanceof Error
            ? err.message
            : "This image could not be decoded locally by the browser.",
      },
      recommendations: [],
      previewUrl: null,
    };
  }
}
