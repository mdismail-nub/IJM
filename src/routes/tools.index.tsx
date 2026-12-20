import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, ChevronLeft, ChevronRight, Grid, Search, Star, X } from "lucide-react";
import { useEffect, useState } from "react";
import { clearFavoriteTools, getFavoriteToolSlugs, toggleFavoriteTool } from "@/lib/file-utils";
import { buildCanonicalUrl } from "@/lib/site-url";
import {
  categories,
  getCapabilityFilters,
  getImplementedTools,
  searchTools,
  type CategorySlug,
} from "@/lib/tools";

const PAGE_SIZE = 48;

export const Route = createFileRoute("/tools/")({
  head: () => {
    const total = getImplementedTools().length;
    const title = `${total} Free Online Tools — PDF, Data, Business, Developer & Student | IJM Tools`;
    const description = `Browse and search all ${total} free online tools: file, data, business, developer, and student tools that run in your browser with no uploads.`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:url", content: buildCanonicalUrl("/tools") },
      ],
      links: [{ rel: "canonical", href: buildCanonicalUrl("/tools") }],
    };
  },
  component: AllToolsPage,
});

function AllToolsPage() {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<CategorySlug | "all">("all");
  const [selectedCapability, setSelectedCapability] = useState<string>("all");
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [favoriteSlugs, setFavoriteSlugs] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    setFavoriteSlugs(getFavoriteToolSlugs());
  }, []);

  const allToolsCount = getImplementedTools().length;
  const capabilityFilters = getCapabilityFilters();

  const baseMatches = searchTools(query, selectedCategory, selectedCapability);
  const filteredTools = favoritesOnly
    ? baseMatches.filter((t) => favoriteSlugs.includes(t.slug))
    : baseMatches;

  const totalPages = Math.max(1, Math.ceil(filteredTools.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const visibleTools = showAll
    ? filteredTools
    : filteredTools.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const resetFilters = () => {
    setQuery("");
    setSelectedCategory("all");
    setSelectedCapability("all");
    setFavoritesOnly(false);
    setPage(1);
  };

  return (
    <main className="mx-auto max-w-7xl px-4 sm:px-6 md:px-10">
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-y-1 pt-6 text-sm text-muted-foreground"
      >
        <Link to="/" className="hover:text-foreground">
          Home
        </Link>
        <span className="mx-1.5">/</span>
        <span className="font-medium text-foreground">All Tools</span>
      </nav>

      <section className="mt-4 overflow-hidden rounded-[1.75rem] bg-ink p-6 text-ink-foreground shadow-card sm:rounded-[2rem] sm:p-8 md:p-14">
        <span
          className="grid h-14 w-14 place-items-center rounded-2xl bg-background/15 shadow-card sm:h-16 sm:w-16 md:h-20 md:w-20"
          aria-hidden
        >
          <Grid className="h-7 w-7 text-primary sm:h-8 sm:w-8 md:h-10 md:w-10" />
        </span>
        <h1 className="mt-4 text-[clamp(2.25rem,5.5vw,4.5rem)] font-bold leading-[1.04] tracking-tighter">
          All Tools
        </h1>
        <p className="mt-3 max-w-2xl text-base text-ink-foreground/80 sm:text-lg md:text-xl">
          Search and filter across all {allToolsCount} browser-based utilities across 5 categories.
          Everything runs locally on your device.
        </p>

        <div className="mt-6 max-w-2xl sm:mt-8">
          <div className="relative flex items-center">
            <Search
              className="pointer-events-none absolute left-4 h-5 w-5 text-muted-foreground"
              aria-hidden
            />
            <input
              type="search"
              aria-label="Search all tools"
              placeholder="Filter by tool name, format (PDF, CSV, SVG), or keyword..."
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-full border border-ink-foreground/20 bg-card py-3.5 pl-12 pr-11 text-sm text-foreground outline-none focus:border-primary sm:text-base"
            />
            {query && (
              <button
                type="button"
                aria-label="Clear filter"
                onClick={() => {
                  setQuery("");
                  setPage(1);
                }}
                className="absolute right-3.5 rounded-full p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        <div role="group" aria-label="Filter by category" className="mt-5 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("all");
              setPage(1);
            }}
            className={`rounded-full px-3.5 py-2 text-xs font-semibold transition sm:px-4 sm:text-sm ${
              selectedCategory === "all" && !favoritesOnly
                ? "bg-primary text-primary-foreground"
                : "bg-background/10 text-ink-foreground hover:bg-background/20"
            }`}
          >
            All ({allToolsCount})
          </button>
          {categories.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              onClick={() => {
                setSelectedCategory(cat.slug);
                setPage(1);
              }}
              className={`rounded-full px-3.5 py-2 text-xs font-semibold transition sm:px-4 sm:text-sm ${
                selectedCategory === cat.slug
                  ? "bg-primary text-primary-foreground"
                  : "bg-background/10 text-ink-foreground hover:bg-background/20"
              }`}
            >
              {cat.label} ({cat.tools.length})
            </button>
          ))}
          <button
            type="button"
            aria-pressed={favoritesOnly}
            onClick={() => {
              setFavoritesOnly((prev) => !prev);
              setPage(1);
            }}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition sm:px-4 sm:text-sm ${
              favoritesOnly
                ? "bg-primary text-primary-foreground"
                : "bg-background/10 text-ink-foreground hover:bg-background/20"
            }`}
          >
            <Star className={`h-3.5 w-3.5 ${favoritesOnly ? "fill-current" : ""}`} aria-hidden />
            Favorites ({favoriteSlugs.length})
          </button>
        </div>

        <div role="group" aria-label="Filter by capability" className="mt-3 flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => {
              setSelectedCapability("all");
              setPage(1);
            }}
            className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
              selectedCapability === "all"
                ? "border-primary bg-primary/20 text-primary"
                : "border-ink-foreground/15 text-ink-foreground/75 hover:border-ink-foreground/40"
            }`}
          >
            Any Capability
          </button>
          {capabilityFilters.map((cap) => (
            <button
              key={cap.id}
              type="button"
              onClick={() => {
                setSelectedCapability(cap.id);
                setPage(1);
              }}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                selectedCapability === cap.id
                  ? "border-primary bg-primary/20 text-primary"
                  : "border-ink-foreground/15 text-ink-foreground/75 hover:border-ink-foreground/40"
              }`}
            >
              {cap.label} ({cap.count})
            </button>
          ))}
        </div>
      </section>

      <section className="mt-10 sm:mt-12">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[clamp(1.375rem,3vw,1.875rem)] font-bold tracking-tight">
            Showing {visibleTools.length} of {filteredTools.length}{" "}
            {filteredTools.length === 1 ? "tool" : "tools"}
          </h2>
          <div className="flex flex-wrap items-center gap-3">
            {favoriteSlugs.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  clearFavoriteTools();
                  setFavoriteSlugs([]);
                  setFavoritesOnly(false);
                }}
                className="text-xs font-semibold text-muted-foreground underline underline-offset-4 hover:text-foreground"
              >
                Clear Favorites
              </button>
            )}
            {filteredTools.length > PAGE_SIZE && (
              <button
                type="button"
                onClick={() => setShowAll((prev) => !prev)}
                className="rounded-full border bg-card px-3.5 py-1.5 text-xs font-semibold text-foreground hover:bg-muted"
              >
                {showAll ? `Paginate (${PAGE_SIZE}/page)` : `Show all ${filteredTools.length}`}
              </button>
            )}
            {(query ||
              selectedCategory !== "all" ||
              selectedCapability !== "all" ||
              favoritesOnly) && (
              <button
                type="button"
                onClick={resetFilters}
                className="text-sm font-semibold text-foreground underline underline-offset-4"
              >
                Reset filters
              </button>
            )}
          </div>
        </div>

        {visibleTools.length > 0 ? (
          <>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {visibleTools.map((t) => {
                const ToolIcon = t.icon;
                const isFav = favoriteSlugs.includes(t.slug);
                return (
                  <div
                    key={t.slug}
                    className="group relative flex h-full min-h-48 min-w-0 flex-col rounded-3xl border bg-card p-5 transition hover:-translate-y-1 hover:shadow-card sm:p-6"
                  >
                    <button
                      type="button"
                      aria-label={isFav ? `Remove ${t.name} from favorites` : `Favorite ${t.name}`}
                      aria-pressed={isFav}
                      onClick={() => {
                        const res = toggleFavoriteTool(t.slug);
                        setFavoriteSlugs(res.favorites);
                      }}
                      className={`absolute right-4 top-4 z-10 inline-flex h-8 w-8 items-center justify-center rounded-full border transition ${
                        isFav
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-transparent bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground"
                      }`}
                    >
                      <Star className={`h-4 w-4 ${isFav ? "fill-current" : ""}`} aria-hidden />
                    </button>

                    <Link
                      to="/tools/$toolSlug"
                      params={{ toolSlug: t.slug }}
                      className="flex h-full min-w-0 flex-col pr-2"
                    >
                      <div className="flex items-start gap-2 pr-8">
                        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-muted transition group-hover:bg-primary">
                          <ToolIcon className="h-5 w-5" aria-hidden />
                        </span>
                        <span className="rounded-full bg-muted px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
                          {t.categoryLabel}
                        </span>
                      </div>
                      <h3 className="mt-4 break-words text-lg font-semibold leading-snug tracking-tight sm:mt-5 sm:text-xl">
                        {t.name}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                        {t.desc}
                      </p>
                      <span className="mt-auto flex items-center gap-1 pt-4 text-sm font-semibold text-foreground">
                        Open tool <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden />
                      </span>
                    </Link>
                  </div>
                );
              })}
            </div>

            {!showAll && totalPages > 1 && (
              <nav
                aria-label="Tools pagination"
                className="mt-8 flex flex-wrap items-center justify-center gap-3"
              >
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1.5 rounded-full border bg-card px-4 py-2 text-sm font-semibold text-foreground transition hover:bg-muted disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden /> Previous
                </button>
                <span className="text-sm font-medium text-muted-foreground">
                  Page <strong className="text-foreground">{safePage}</strong> of {totalPages}
                </span>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="inline-flex items-center gap-1.5 rounded-full border bg-card px-4 py-2 text-sm font-semibold text-foreground transition hover:bg-muted disabled:opacity-40"
                >
                  Next <ChevronRight className="h-4 w-4" aria-hidden />
                </button>
              </nav>
            )}
          </>
        ) : (
          <div className="mt-8 rounded-3xl border bg-card p-8 text-center shadow-card sm:p-12">
            <h3 className="text-xl font-bold text-foreground">No matching tools found</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              {favoritesOnly && favoriteSlugs.length === 0
                ? "You have not starred any tools yet. Click the star icon on any tool card to save it here."
                : "No utilities matched your current search or filter combination."}
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground"
            >
              Show all tools
            </button>
          </div>
        )}
      </section>

      {/* A-Z directory: every tool linked in the server-rendered HTML, so the
          full catalogue is crawlable from this page even though the card grid
          above is paginated to 48 per page. Shown only with no filters active. */}
      {query === "" &&
        selectedCategory === "all" &&
        selectedCapability === "all" &&
        !favoritesOnly && <AllToolsAzIndex />}
    </main>
  );
}

function AllToolsAzIndex() {
  const sorted = [...getImplementedTools()].sort((a, b) => a.name.localeCompare(b.name));
  const groups = new Map<string, typeof sorted>();
  for (const tool of sorted) {
    const letter = tool.name.charAt(0).toUpperCase();
    const list = groups.get(letter) ?? [];
    list.push(tool);
    groups.set(letter, list);
  }

  return (
    <section aria-label="All tools A to Z" className="mt-16 sm:mt-20">
      <h2 className="text-[clamp(1.5rem,3.5vw,2rem)] font-bold tracking-tight">All tools A–Z</h2>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
        Every {sorted.length} IJM tool, listed alphabetically. Each one runs locally in your browser
        with no file uploads.
      </p>
      <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {[...groups.entries()].map(([letter, tools]) => (
          <div key={letter}>
            <h3 className="text-lg font-bold tracking-tight">{letter}</h3>
            <ul className="mt-3 space-y-2">
              {tools.map((t) => (
                <li key={t.slug}>
                  <Link
                    to="/tools/$toolSlug"
                    params={{ toolSlug: t.slug }}
                    className="text-sm text-muted-foreground underline-offset-4 transition hover:text-foreground hover:underline"
                  >
                    {t.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
