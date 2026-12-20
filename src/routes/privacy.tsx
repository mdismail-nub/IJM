import { createFileRoute, Link } from "@tanstack/react-router";
import { ShieldCheck, Stamp } from "lucide-react";
import { buildCanonicalUrl } from "@/lib/site-url";

const TITLE = "Privacy Policy — IJM Tools";
const DESC =
  "IJM privacy policy: files and tool inputs run locally in your browser without server uploads. Learn what stays in local storage, external font requests, and lightweight route analytics.";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:url", content: buildCanonicalUrl("/privacy") },
    ],
    links: [{ rel: "canonical", href: buildCanonicalUrl("/privacy") }],
  }),
  component: PrivacyPage,
});

const sections: { title: string; body: string[] }[] = [
  {
    title: "The short version",
    body: [
      "IJM processes your files, text, spreadsheets, and calculations locally inside your browser tab. Uploaded files, pasted snippets, filenames, and tool outputs are never uploaded to our servers or sent to external AI services.",
      "We do not require accounts, show ads, set tracking cookies, or sell personal data. To monitor overall page traffic and diagnose crashes, the hosted site uses cookie-free aggregate page-view analytics (Vercel Analytics) and preview error-boundary reporting for unhandled UI exceptions.",
    ],
  },
  {
    title: "Your files never leave your device",
    body: [
      "Every utility and multi-step workflow on IJM — PDF editing, image inspection/resizing, CSV hygiene, Web Crypto hashing/password generation, audio/video inspection, and STEM calculations — executes client-side using Web APIs.",
      "Before processing files, dropzones validate file size, file extension, magic bytes, and decoded image dimensions in browser memory. Temporary object URLs and canvas buffers are revoked and cleared when cleared or on navigation.",
    ],
  },
  {
    title: "What stays in browser local storage",
    body: [
      "Without requiring user accounts, IJM stores only lightweight convenience preferences in your browser's window.localStorage: recent tool history, starred favorite tools, optional saved invoice/quotation business header details, and optional study/habit planner state.",
      "This storage stays strictly on your device and is never sent to our backend. You can clear recent history or favorites from the home and directory pages, reset saved business profiles inside the Invoice/Quotation tools, reset study/habit samples inside those tools, or clear site data in browser settings.",
    ],
  },
  {
    title: "Analytics, error handling, fonts, and external links",
    body: [
      "Hosted deployments load Vercel Web Analytics (va.vercel-scripts.com / vitals.vercel-insights.com) to measure aggregate page views without cookies or cross-site tracking. File contents, form inputs, and tool results are never attached to analytics events.",
      "If an unhandled rendering crash occurs in preview mode, the root error boundary forwards only the error message, stack trace, and route path — never user files or inputs.",
      "To render clean typography ('Inter Tight'), the browser requests CSS and font files from Google Fonts (fonts.googleapis.com and fonts.gstatic.com). Header and footer social links navigate to external Facebook and LinkedIn pages governed by their respective policies.",
    ],
  },
  {
    title: "What we don't do",
    body: [
      "We do not require accounts, passwords, or email addresses. We do not log keystrokes, upload user files, embed advertising trackers, or share user inputs with third-party AI or data brokers.",
    ],
  },
  {
    title: "Changes to this policy",
    body: [
      "If we update this policy when adding new browser capabilities or hosting integrations, the revised summary will appear directly on this page.",
    ],
  },
  {
    title: "Questions",
    body: [
      "Something unclear? Reach out via the LinkedIn or Facebook links in the footer below. Do not include confidential files when messaging on external social platforms.",
    ],
  },
];

function PrivacyPage() {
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
        <span className="font-medium text-foreground">Privacy Policy</span>
      </nav>

      <section className="mt-4 overflow-hidden rounded-[1.75rem] bg-ink p-6 text-ink-foreground shadow-card sm:rounded-[2rem] sm:p-8 md:p-14">
        <span className="inline-flex items-center gap-2 rounded-full border border-ink-foreground/20 px-4 py-1.5 text-xs font-semibold tracking-wide text-ink-foreground/80 sm:text-sm">
          <ShieldCheck className="h-4 w-4 shrink-0 text-primary" /> Accurate Privacy Disclosures
        </span>
        <h1 className="mt-5 text-[clamp(2.25rem,5.5vw,4.5rem)] font-bold leading-[1.04] tracking-tighter">
          Privacy Policy
        </h1>
        <p className="mt-4 max-w-2xl text-base font-medium text-ink-foreground/80 sm:text-xl md:text-2xl">
          Privacy at its core, in plain language. Here is exactly what happens locally in your
          browser — and what requests never occur.
        </p>
      </section>

      <section className="mx-auto mt-12 max-w-3xl sm:mt-14">
        {sections.map((s, i) => (
          <div key={s.title} className={i > 0 ? "mt-10 border-t pt-10 sm:mt-12 sm:pt-12" : ""}>
            <h2 className="text-[clamp(1.5rem,3.5vw,2.25rem)] font-bold tracking-tight">
              {s.title}
            </h2>
            {s.body.map((p) => (
              <p
                key={p.slice(0, 24)}
                className="mt-4 text-base leading-7 text-foreground/75 md:text-lg md:leading-8"
              >
                {p}
              </p>
            ))}
          </div>
        ))}

        <div className="mt-12 rounded-[1.75rem] bg-primary p-6 text-center text-primary-foreground shadow-card sm:mt-14 sm:rounded-[2rem] sm:p-8 md:p-10">
          <p className="flex items-center justify-center gap-2 text-2xl font-bold tracking-tight">
            <Stamp className="h-6 w-6" strokeWidth={2.5} /> IJM
          </p>
          <p className="mt-2 text-foreground/85">
            The tools that never ask for your data.{" "}
            <Link
              to="/"
              className="font-semibold underline underline-offset-4 hover:text-foreground"
            >
              Back to the dock →
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
