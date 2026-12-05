import { Link } from "@tanstack/react-router";
import { AlertTriangle, ArrowUpRight, Sparkles, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { FileDropzone } from "@/components/file-dropzone";
import {
  inspectImageFileLocally,
  type ImageToolRecommendation,
  type LocalImageInspection,
} from "@/lib/engines/image-inspector";
import { formatBytes } from "@/lib/file-utils";

export function SmartImageRecommender({ compact = false }: { compact?: boolean }) {
  const [files, setFiles] = useState<File[]>([]);
  const [inspection, setInspection] = useState<LocalImageInspection | null>(null);
  const [recommendations, setRecommendations] = useState<ImageToolRecommendation[]>([]);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const activeUrlRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (activeUrlRef.current) {
        URL.revokeObjectURL(activeUrlRef.current);
        activeUrlRef.current = null;
      }
    };
  }, []);

  const clearInspection = () => {
    if (activeUrlRef.current) {
      URL.revokeObjectURL(activeUrlRef.current);
      activeUrlRef.current = null;
    }
    setPreviewUrl(null);
    setInspection(null);
    setRecommendations([]);
    setFiles([]);
    setDismissed(false);
  };

  const handleFilesChange = async (next: File[]) => {
    if (activeUrlRef.current) {
      URL.revokeObjectURL(activeUrlRef.current);
      activeUrlRef.current = null;
    }
    setPreviewUrl(null);
    setFiles(next);
    setDismissed(false);

    const file = next[0];
    if (!file) {
      setInspection(null);
      setRecommendations([]);
      return;
    }

    setAnalyzing(true);
    try {
      const res = await inspectImageFileLocally(file);
      if (res.previewUrl) {
        activeUrlRef.current = res.previewUrl;
      }
      setPreviewUrl(res.previewUrl);
      setInspection(res.inspection);
      setRecommendations(res.recommendations);
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="space-y-4">
      <FileDropzone
        label={
          compact
            ? "Drop an image to inspect & match tools"
            : "Drop any PNG, JPG, WebP, GIF, or SVG here"
        }
        description="Inspected locally in your browser — detects true format, pixel size, transparency, and recommends matching IJM tools."
        accept="image/*,.png,.jpg,.jpeg,.webp,.gif,.bmp,.svg"
        multiple={false}
        files={files}
        onFilesChange={handleFilesChange}
      />

      {analyzing && (
        <div className="rounded-2xl border bg-card p-4 text-sm text-muted-foreground">
          Inspecting image header and dimensions locally...
        </div>
      )}

      {inspection && !inspection.ok && (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 rounded-2xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive"
        >
          <span>{inspection.error}</span>
          <button
            type="button"
            onClick={clearInspection}
            aria-label="Clear error"
            className="rounded-lg p-1 hover:bg-destructive/20"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {inspection?.ok && !dismissed && (
        <div className="rounded-3xl border bg-card p-5 shadow-card">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b pb-4">
            <div className="flex items-center gap-4">
              {previewUrl && (
                <img
                  src={previewUrl}
                  alt={`Local preview of ${inspection.fileName}`}
                  className="h-16 w-16 shrink-0 rounded-2xl border bg-muted object-cover"
                />
              )}
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-0.5 text-xs font-bold text-primary-foreground">
                    <Sparkles className="h-3 w-3" aria-hidden />
                    {inspection.detectedFormat.toUpperCase()}
                  </span>
                  <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-foreground">
                    {inspection.width}×{inspection.height} px
                  </span>
                  <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-foreground">
                    {inspection.aspectRatioLabel}
                  </span>
                  <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-foreground">
                    {formatBytes(inspection.sizeBytes)}
                  </span>
                  {inspection.hasTransparency !== null && (
                    <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-foreground">
                      {inspection.hasTransparency ? "Alpha Transparency" : "Opaque"}
                    </span>
                  )}
                </div>
                <p className="mt-1.5 truncate text-sm font-semibold text-foreground">
                  {inspection.fileName}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={clearInspection}
              aria-label="Dismiss image recommendations"
              className="inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-semibold text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" aria-hidden /> Dismiss
            </button>
          </div>

          {inspection.extensionMismatch && (
            <div className="mt-3 flex items-center gap-2 rounded-2xl border border-amber-500/40 bg-amber-500/10 px-3.5 py-2.5 text-xs font-medium text-foreground">
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" aria-hidden />
              <span>
                Extension mismatch: filename ends in .{inspection.extension}, but magic bytes
                indicate <strong>{inspection.detectedFormat.toUpperCase()}</strong>.
              </span>
            </div>
          )}

          <div className="mt-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Recommended tools for this image
            </p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {recommendations.map((rec) => (
                <Link
                  key={rec.slug}
                  to="/tools/$toolSlug"
                  params={{ toolSlug: rec.slug }}
                  className="group flex flex-col rounded-2xl border bg-background p-4 transition hover:-translate-y-0.5 hover:border-foreground/50 hover:shadow-card"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-semibold text-foreground">
                      {rec.badge}
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-muted-foreground transition group-hover:text-foreground" />
                  </div>
                  <h3 className="mt-2.5 text-sm font-bold text-foreground">{rec.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{rec.reason}</p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
