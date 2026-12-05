import { useNavigate } from "@tanstack/react-router";
import { ArrowRight, Search, Star, Workflow, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { getFavoriteToolSlugs } from "@/lib/file-utils";
import {
  categories,
  getFeaturedTools,
  getImplementedTools,
  getToolBySlug,
  searchTools,
  type Tool,
} from "@/lib/tools";

interface PaletteItem {
  id: string;
  label: string;
  description: string;
  badge: string;
  to: string;
  params?: { toolSlug: string };
}

export function CommandPalette({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [favSlugs, setFavSlugs] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenChange(!open);
      } else if (e.key === "Escape" && open) {
        e.preventDefault();
        onOpenChange(false);
      }
    };
    window.addEventListener("keydown", onGlobalKeyDown);
    return () => window.removeEventListener("keydown", onGlobalKeyDown);
  }, [open, onOpenChange]);

  useEffect(() => {
    if (open) {
      setFavSlugs(getFavoriteToolSlugs());
      setQuery("");
      setActiveIndex(0);
      const id = window.setTimeout(() => inputRef.current?.focus(), 10);
      return () => window.clearTimeout(id);
    }
  }, [open]);

  const items: PaletteItem[] = useMemo(() => {
    const trimmed = query.trim();
    if (trimmed) {
      return searchTools(trimmed)
        .slice(0, 12)
        .map((t) => ({
          id: `tool:${t.slug}`,
          label: t.name,
          description: t.desc,
          badge: t.categoryLabel,
          to: "/tools/$toolSlug",
          params: { toolSlug: t.slug },
        }));
    }

    const list: PaletteItem[] = [
      {
        id: "route:workflows",
        label: "Multi-Step Workflows",
        description: "Chain Image Optimization, CSV Hygiene, PDF Prep, and Text Publishing locally",
        badge: "Workflows",
        to: "/workflows",
      },
      {
        id: "route:tools",
        label: `All Tools Directory (${getImplementedTools().length})`,
        description: "Browse, filter by capability, and paginate every IJM tool",
        badge: "Directory",
        to: "/tools",
      },
    ];

    const favTools = favSlugs
      .map((s) => getToolBySlug(s))
      .filter((t): t is Tool => Boolean(t))
      .slice(0, 4);
    for (const t of favTools) {
      list.push({
        id: `fav:${t.slug}`,
        label: t.name,
        description: t.desc,
        badge: "Favorite",
        to: "/tools/$toolSlug",
        params: { toolSlug: t.slug },
      });
    }

    for (const cat of categories) {
      list.push({
        id: `cat:${cat.slug}`,
        label: cat.title,
        description: `${cat.tools.length} local browser utilities`,
        badge: "Category",
        to: `/${cat.slug}`,
      });
    }

    for (const f of getFeaturedTools(6)) {
      if (!favTools.some((ft) => ft.slug === f.slug)) {
        list.push({
          id: `feat:${f.slug}`,
          label: f.name,
          description: f.desc,
          badge: f.categoryLabel,
          to: "/tools/$toolSlug",
          params: { toolSlug: f.slug },
        });
      }
    }

    return list;
  }, [query, favSlugs]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!open) return null;

  const selectItem = (item: PaletteItem) => {
    onOpenChange(false);
    if (item.params) {
      void navigate({ to: "/tools/$toolSlug", params: item.params });
    } else {
      void navigate({ to: item.to as "/" });
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-ink/60 px-4 pt-16 backdrop-blur-xs sm:pt-24"
      onClick={() => onOpenChange(false)}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Quick tool launcher"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setActiveIndex((prev) => (items.length === 0 ? 0 : (prev + 1) % items.length));
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActiveIndex((prev) =>
              items.length === 0 ? 0 : (prev - 1 + items.length) % items.length,
            );
          } else if (e.key === "Enter" && items[activeIndex]) {
            e.preventDefault();
            selectItem(items[activeIndex]);
          } else if (e.key === "Escape") {
            e.preventDefault();
            onOpenChange(false);
          }
        }}
        className="w-full max-w-2xl overflow-hidden rounded-3xl border bg-card text-foreground shadow-2xl"
      >
        <div className="flex items-center gap-3 border-b px-4 py-3.5 sm:px-5">
          <Search className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${getImplementedTools().length} tools, converters, calculators, or workflows...`}
            aria-label="Search tools inside command palette"
            className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground sm:text-base"
          />
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            aria-label="Close command palette"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-2.5 sm:p-3">
          {items.length > 0 ? (
            <ul role="listbox" aria-label="Matching tools and shortcuts" className="space-y-1">
              {items.map((item, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={isActive}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => selectItem(item)}
                      className={`flex w-full items-center justify-between gap-3 rounded-2xl px-3.5 py-2.5 text-left transition ${
                        isActive ? "bg-primary text-primary-foreground" : "hover:bg-muted/70"
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          {item.badge === "Favorite" && (
                            <Star className="h-3.5 w-3.5 shrink-0 fill-current" aria-hidden />
                          )}
                          {item.badge === "Workflows" && (
                            <Workflow className="h-3.5 w-3.5 shrink-0" aria-hidden />
                          )}
                          <span className="truncate text-sm font-semibold">{item.label}</span>
                        </div>
                        <p
                          className={`mt-0.5 truncate text-xs ${
                            isActive ? "text-primary-foreground/80" : "text-muted-foreground"
                          }`}
                        >
                          {item.description}
                        </p>
                      </div>
                      <span
                        className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                          isActive
                            ? "bg-ink/15 text-primary-foreground"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {item.badge}
                        <ArrowRight className="h-3 w-3" aria-hidden />
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="py-10 text-center text-sm text-muted-foreground">
              No tools matched "{query.trim()}". Try "bold", "molar mass", "pdf", or "wcag".
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t bg-muted/35 px-4 py-2.5 text-[11px] text-muted-foreground sm:px-5">
          <span>Use ↑ ↓ arrows to navigate · Enter to open · Esc to close</span>
          <span>Private local browser execution</span>
        </div>
      </div>
    </div>
  );
}
