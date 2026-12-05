import { Link } from "@tanstack/react-router";
import type { ToolGuide } from "@/lib/guides/types";
import type { Category, Tool } from "@/lib/tools";

export function ToolGuideSection({
  tool,
  category,
  guide,
}: {
  tool: Tool;
  category: Category;
  guide: ToolGuide;
}) {
  const headingId = `guide-heading-${tool.slug}`;

  return (
    <section
      aria-labelledby={headingId}
      data-testid="tool-guide-section"
      className="mt-10 sm:mt-12"
    >
      <article className="rounded-[1.75rem] border bg-card p-6 shadow-card sm:rounded-[2rem] sm:p-8 md:p-10">
        <header className="max-w-3xl">
          <p className="text-xs font-semibold tracking-wide text-muted-foreground">
            Guide · {category.label}
            {tool.subcategory ? ` / ${tool.subcategory}` : ""}
          </p>
          <h2
            id={headingId}
            className="mt-2 text-[clamp(1.375rem,3vw,2rem)] font-bold leading-tight tracking-tight"
          >
            About {tool.name}
          </h2>
          <p className="mt-3 text-base leading-7 text-foreground/85">{guide.summary}</p>
        </header>

        <div className="mt-8 grid gap-8 border-t pt-8 lg:grid-cols-2">
          <div className="min-w-0 max-w-3xl space-y-6">
            <div>
              <h3 className="text-base font-bold tracking-tight text-foreground">
                When to use this tool
              </h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground sm:text-[15px]">
                {guide.whenToUse}
              </p>
            </div>

            <div>
              <h3 className="text-base font-bold tracking-tight text-foreground">
                How to use {tool.name}
              </h3>
              <ol className="mt-2.5 list-decimal space-y-2 pl-5 text-sm leading-6 text-foreground/85 sm:text-[15px]">
                {guide.steps.map((step, idx) => (
                  <li key={idx}>{step}</li>
                ))}
              </ol>
            </div>
          </div>

          <div className="min-w-0 max-w-3xl space-y-6">
            <div>
              <h3 className="text-base font-bold tracking-tight text-foreground">
                Supported inputs, options, and outputs
              </h3>
              <ul className="mt-2.5 list-disc space-y-2 pl-5 text-sm leading-6 text-foreground/85 sm:text-[15px]">
                {guide.inputsAndOutputs.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>

            {guide.example && (
              <div className="rounded-2xl border bg-muted/35 p-4 sm:p-5">
                <h3 className="text-sm font-bold tracking-tight text-foreground">
                  Example: {guide.example.label}
                </h3>
                <div className="mt-3 space-y-2.5 text-xs sm:text-sm">
                  <div>
                    <p className="font-semibold text-muted-foreground">Input</p>
                    <pre className="mt-1 overflow-x-auto whitespace-pre-wrap break-words rounded-xl border bg-background p-3 font-mono text-xs leading-relaxed text-foreground">
                      {guide.example.input}
                    </pre>
                  </div>
                  <div>
                    <p className="font-semibold text-muted-foreground">Output</p>
                    <pre className="mt-1 overflow-x-auto whitespace-pre-wrap break-words rounded-xl border bg-background p-3 font-mono text-xs leading-relaxed text-foreground">
                      {guide.example.output}
                    </pre>
                  </div>
                  {guide.example.note && (
                    <p className="text-xs leading-5 text-muted-foreground">{guide.example.note}</p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {guide.sections && guide.sections.length > 0 && (
          <div className="mt-8 grid gap-6 border-t pt-8 md:grid-cols-2">
            {guide.sections.map((sec) => (
              <div key={sec.heading} className="min-w-0 max-w-3xl">
                <h3 className="text-base font-bold tracking-tight text-foreground">
                  {sec.heading}
                </h3>
                {sec.paragraphs.map((p, pIdx) => (
                  <p
                    key={pIdx}
                    className="mt-2 text-sm leading-6 text-muted-foreground sm:text-[15px]"
                  >
                    {p}
                  </p>
                ))}
                {sec.bullets && sec.bullets.length > 0 && (
                  <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-sm leading-6 text-foreground/85">
                    {sec.bullets.map((b, bIdx) => (
                      <li key={bIdx}>{b}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        )}

        <div className="mt-8 grid gap-6 border-t pt-8 md:grid-cols-2">
          <div className="min-w-0 max-w-3xl">
            <h3 className="text-base font-bold tracking-tight text-foreground">
              Accuracy notes and limitations
            </h3>
            <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-sm leading-6 text-muted-foreground sm:text-[15px]">
              {guide.limitations.map((lim, idx) => (
                <li key={idx}>{lim}</li>
              ))}
            </ul>
          </div>

          <div className="min-w-0 max-w-3xl">
            <h3 className="text-base font-bold tracking-tight text-foreground">
              Privacy and browser processing
            </h3>
            <p className="mt-2 text-sm leading-6 text-muted-foreground sm:text-[15px]">
              {guide.privacyNote}
            </p>
            <p className="mt-3 text-xs leading-5 text-muted-foreground">
              Read the full{" "}
              <Link
                to="/privacy"
                className="font-semibold text-foreground underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                IJM Privacy Policy
              </Link>{" "}
              or{" "}
              <Link
                to={`/${category.slug}`}
                className="font-semibold text-foreground underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                browse all {category.label}
              </Link>
              .
            </p>
          </div>
        </div>

        {guide.faqs && guide.faqs.length > 0 && (
          <div className="mt-8 border-t pt-8">
            <h3 className="text-base font-bold tracking-tight text-foreground">
              Frequently asked questions
            </h3>
            <dl className="mt-4 grid gap-6 md:grid-cols-2">
              {guide.faqs.map((faq) => (
                <div key={faq.question} className="min-w-0 max-w-3xl">
                  <dt className="text-sm font-semibold text-foreground sm:text-[15px]">
                    {faq.question}
                  </dt>
                  <dd className="mt-1.5 text-sm leading-6 text-muted-foreground">{faq.answer}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </article>
    </section>
  );
}
