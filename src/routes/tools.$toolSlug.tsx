import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, Compass } from "lucide-react";
import { lazy, Suspense } from "react";
import { ToolShell } from "@/components/tool-shell";
import { getToolGuide } from "@/lib/guides";
import { buildToolSeoHead } from "@/lib/tool-seo";
import { getImplementedTools, getToolBySlug, type Tool } from "@/lib/tools";

const FileToolWorkspace = lazy(() =>
  import("@/components/tools/file-tools-workspace").then((m) => ({
    default: m.FileToolWorkspace,
  })),
);
const DataToolWorkspace = lazy(() =>
  import("@/components/tools/data-tools-workspace").then((m) => ({
    default: m.DataToolWorkspace,
  })),
);
const BusinessToolWorkspace = lazy(() =>
  import("@/components/tools/business-tools-workspace").then((m) => ({
    default: m.BusinessToolWorkspace,
  })),
);
const DeveloperToolWorkspace = lazy(() =>
  import("@/components/tools/developer-tools-workspace").then((m) => ({
    default: m.DeveloperToolWorkspace,
  })),
);
const StudentToolWorkspace = lazy(() =>
  import("@/components/tools/student-tools-workspace").then((m) => ({
    default: m.StudentToolWorkspace,
  })),
);
const Release1ToolWorkspace = lazy(() =>
  import("@/components/tools/release1-tools-workspace").then((m) => ({
    default: m.Release1ToolWorkspace,
  })),
);
const Release2ToolWorkspace = lazy(() =>
  import("@/components/tools/release2-tools-workspace").then((m) => ({
    default: m.Release2ToolWorkspace,
  })),
);
const Release3ToolWorkspace = lazy(() =>
  import("@/components/tools/release3-tools-workspace").then((m) => ({
    default: m.Release3ToolWorkspace,
  })),
);
const BoldTextWorkspace = lazy(() =>
  import("@/components/tools/bold-text-workspace").then((m) => ({
    default: m.BoldTextWorkspace,
  })),
);
const TextExtraWorkspace = lazy(() =>
  import("@/components/tools/family-workspaces/text-extra-workspace").then((m) => ({
    default: m.TextExtraWorkspace,
  })),
);
const DataExtraWorkspace = lazy(() =>
  import("@/components/tools/family-workspaces/data-extra-workspace").then((m) => ({
    default: m.DataExtraWorkspace,
  })),
);
const FileExtraWorkspace = lazy(() =>
  import("@/components/tools/family-workspaces/file-extra-workspace").then((m) => ({
    default: m.FileExtraWorkspace,
  })),
);
const BusinessExtraWorkspace = lazy(() =>
  import("@/components/tools/family-workspaces/business-extra-workspace").then((m) => ({
    default: m.BusinessExtraWorkspace,
  })),
);
const DevExtraWorkspace = lazy(() =>
  import("@/components/tools/family-workspaces/dev-extra-workspace").then((m) => ({
    default: m.DevExtraWorkspace,
  })),
);
const StudentExtraWorkspace = lazy(() =>
  import("@/components/tools/family-workspaces/student-extra-workspace").then((m) => ({
    default: m.StudentExtraWorkspace,
  })),
);

function WorkspaceLoader() {
  return (
    <div className="rounded-2xl border bg-muted/30 p-8 text-center text-sm text-muted-foreground">
      Loading tool workspace...
    </div>
  );
}

function renderToolWorkspace(tool: Tool) {
  switch (tool.family) {
    case "bold-text":
      return <BoldTextWorkspace />;
    case "release-1":
      return <Release1ToolWorkspace toolSlug={tool.slug} />;
    case "release-2":
      return <Release2ToolWorkspace toolSlug={tool.slug} />;
    case "release-3":
      return <Release3ToolWorkspace toolSlug={tool.slug} />;
    case "text-extra":
    case "unit-extra":
      return <TextExtraWorkspace toolSlug={tool.slug} />;
    case "data-extra":
      return <DataExtraWorkspace toolSlug={tool.slug} />;
    case "file-extra":
    case "image-audio-extra":
      return <FileExtraWorkspace toolSlug={tool.slug} />;
    case "business-extra":
      return <BusinessExtraWorkspace toolSlug={tool.slug} />;
    case "dev-extra":
      return <DevExtraWorkspace toolSlug={tool.slug} />;
    case "student-extra":
      return <StudentExtraWorkspace toolSlug={tool.slug} />;
    case "core-file":
      return <FileToolWorkspace toolSlug={tool.slug} />;
    case "core-data":
      return <DataToolWorkspace toolSlug={tool.slug} />;
    case "core-business":
      return <BusinessToolWorkspace toolSlug={tool.slug} />;
    case "core-dev":
      return <DeveloperToolWorkspace toolSlug={tool.slug} />;
    case "core-student":
    default:
      return <StudentToolWorkspace />;
  }
}

export const Route = createFileRoute("/tools/$toolSlug")({
  loader: ({ params }) => {
    // Unknown slugs are real 404s, not a 200 "Tool Not Found" page: a soft
    // 404 lets bad URLs linger in the index. Throwing notFound() renders
    // ToolNotFoundComponent below and answers HTTP 404 on the server.
    if (!getToolBySlug(params.toolSlug)) throw notFound();
    return {
      guide: getToolGuide(params.toolSlug) ?? null,
    };
  },
  head: ({ params }) => buildToolSeoHead(params.toolSlug),
  component: ToolDetailRoutePage,
  notFoundComponent: ToolNotFoundComponent,
});

function ToolNotFoundComponent() {
  const { toolSlug } = Route.useParams();
  const totalTools = getImplementedTools().length;

  return (
    <main className="mx-auto max-w-4xl px-5 py-16 md:px-10">
      <div className="rounded-[2rem] border bg-card p-8 text-center shadow-card sm:p-10">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          Tool Not Found
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight">
          We couldn&apos;t find a utility matching &ldquo;{toolSlug}&rdquo;
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-muted-foreground">
          Check the URL or browse all {totalTools} browser-first utilities across File, Data,
          Business, Student, and Developer categories.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            to="/tools"
            className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-sm transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Compass className="h-4 w-4" />
            Browse all tools
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-full border bg-background px-5 py-3 text-sm font-semibold text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to home
          </Link>
        </div>
      </div>
    </main>
  );
}

function ToolDetailRoutePage() {
  const { toolSlug } = Route.useParams();
  const loaderData = Route.useLoaderData();
  const tool = getToolBySlug(toolSlug);
  // The loader throws notFound() for unknown slugs, so this is unreachable in
  // practice; it only satisfies the type checker and guards direct renders.
  if (!tool) throw notFound();

  const guide = loaderData?.guide ?? getToolGuide(tool.slug) ?? null;

  return (
    <ToolShell tool={tool} guide={guide}>
      <Suspense fallback={<WorkspaceLoader />}>{renderToolWorkspace(tool)}</Suspense>
    </ToolShell>
  );
}
