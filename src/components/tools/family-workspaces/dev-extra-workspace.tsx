import { StructuredWorkbench } from "@/components/tools/structured-workbench";
import { DESIGN_SEO_SUITE_TOOLS } from "@/lib/engines/design-seo-suite";
import { DEV_SUITE_TOOLS } from "@/lib/engines/dev-suite";

const DEV_MAP = new Map([...DEV_SUITE_TOOLS, ...DESIGN_SEO_SUITE_TOOLS].map((t) => [t.slug, t]));

export function DevExtraWorkspace({ toolSlug }: { toolSlug: string }) {
  const spec = DEV_MAP.get(toolSlug);
  if (!spec) {
    return (
      <div className="rounded-2xl border p-6 text-sm text-muted-foreground">
        Unable to resolve developer utility spec for &ldquo;{toolSlug}&rdquo;.
      </div>
    );
  }
  return <StructuredWorkbench spec={spec} />;
}

export default DevExtraWorkspace;
