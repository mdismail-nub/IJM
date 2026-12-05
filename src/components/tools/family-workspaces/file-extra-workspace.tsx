import { StructuredWorkbench } from "@/components/tools/structured-workbench";
import { FILE_PDF_SUITE_TOOLS } from "@/lib/engines/file-pdf-suite";
import { IMAGE_AUDIO_SUITE_TOOLS } from "@/lib/engines/image-audio-suite";

const FILE_MAP = new Map(
  [...FILE_PDF_SUITE_TOOLS, ...IMAGE_AUDIO_SUITE_TOOLS].map((t) => [t.slug, t]),
);

export function FileExtraWorkspace({ toolSlug }: { toolSlug: string }) {
  const spec = FILE_MAP.get(toolSlug);
  if (!spec) {
    return (
      <div className="rounded-2xl border p-6 text-sm text-muted-foreground">
        Unable to resolve file utility spec for &ldquo;{toolSlug}&rdquo;.
      </div>
    );
  }
  return <StructuredWorkbench spec={spec} />;
}

export default FileExtraWorkspace;
