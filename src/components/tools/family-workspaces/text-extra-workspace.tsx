import { StructuredWorkbench } from "@/components/tools/structured-workbench";
import { TEXT_SUITE_TOOLS } from "@/lib/engines/text-suite";
import { UNIT_SUITE_TOOLS } from "@/lib/engines/unit-suite";

const ALL_TEXT_UNIT = new Map([...TEXT_SUITE_TOOLS, ...UNIT_SUITE_TOOLS].map((t) => [t.slug, t]));

export function TextExtraWorkspace({ toolSlug }: { toolSlug: string }) {
  const spec = ALL_TEXT_UNIT.get(toolSlug);
  if (!spec) {
    return (
      <div className="rounded-2xl border p-6 text-sm text-muted-foreground">
        Unable to resolve text utility spec for &ldquo;{toolSlug}&rdquo;.
      </div>
    );
  }
  return <StructuredWorkbench spec={spec} />;
}

export default TextExtraWorkspace;
