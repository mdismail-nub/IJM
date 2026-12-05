import { StructuredWorkbench } from "@/components/tools/structured-workbench";
import { DATA_SUITE_TOOLS } from "@/lib/engines/data-suite";

const DATA_MAP = new Map(DATA_SUITE_TOOLS.map((t) => [t.slug, t]));

export function DataExtraWorkspace({ toolSlug }: { toolSlug: string }) {
  const spec = DATA_MAP.get(toolSlug);
  if (!spec) {
    return (
      <div className="rounded-2xl border p-6 text-sm text-muted-foreground">
        Unable to resolve data utility spec for &ldquo;{toolSlug}&rdquo;.
      </div>
    );
  }
  return <StructuredWorkbench spec={spec} />;
}

export default DataExtraWorkspace;
