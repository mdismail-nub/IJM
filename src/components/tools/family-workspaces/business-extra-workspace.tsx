import { StructuredWorkbench } from "@/components/tools/structured-workbench";
import { BUSINESS_SUITE_TOOLS } from "@/lib/engines/business-suite";

const BIZ_MAP = new Map(BUSINESS_SUITE_TOOLS.map((t) => [t.slug, t]));

export function BusinessExtraWorkspace({ toolSlug }: { toolSlug: string }) {
  const spec = BIZ_MAP.get(toolSlug);
  if (!spec) {
    return (
      <div className="rounded-2xl border p-6 text-sm text-muted-foreground">
        Unable to resolve business utility spec for &ldquo;{toolSlug}&rdquo;.
      </div>
    );
  }
  return <StructuredWorkbench spec={spec} />;
}

export default BusinessExtraWorkspace;
