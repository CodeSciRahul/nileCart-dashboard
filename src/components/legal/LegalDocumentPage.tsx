import { useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, FileText, ShieldCheck } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo.jsx";
import { Button } from "@/components/ui/button.jsx";

export interface LegalHighlight {
  label: string;
  value: string;
}

export interface LegalSubsection {
  subheading: string;
  paragraphs?: string[];
  bullets?: string[];
}

export interface LegalDetailRow {
  label: string;
  value: string;
  href?: string;
}

export interface LegalSection {
  id: string;
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
  subsections?: LegalSubsection[];
  details?: LegalDetailRow[];
}

export interface LegalDocumentPageProps {
  documentTitle: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  effectiveDate: string;
  platform?: string;
  highlights?: LegalHighlight[];
  sections: LegalSection[];
  siblingLink: {
    label: string;
    to: string;
  };
  kind: "privacy" | "terms";
}

export function LegalDocumentPage({
  documentTitle,
  eyebrow,
  title,
  subtitle,
  effectiveDate,
  platform = "NilesCart Seller & Marketplace Dashboard",
  highlights = [],
  sections,
  siblingLink,
  kind,
}: LegalDocumentPageProps) {
  const navigate = useNavigate();
  const { hash } = useLocation();

  useEffect(() => {
    document.title = `${documentTitle} | Nilescart Dashboard`;
  }, [documentTitle]);

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [hash, title]);

  const Icon = kind === "privacy" ? ShieldCheck : FileText;

  return (
    <div className="min-h-svh bg-gradient-to-b from-brand-cream/30 via-brand-white to-brand-cream/20 text-foreground">
      <header className="sticky top-0 z-20 border-b border-border bg-brand-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Link to="/" aria-label="Nilescart Dashboard Home">
              <BrandLogo variant="light" subtitle="Dashboard" />
            </Link>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => navigate(-1)}
              className="gap-1.5 text-muted-foreground hover:bg-brand-cream/60 hover:text-foreground"
            >
              <ArrowLeft className="size-4" />
              <span className="hidden sm:inline">Back</span>
            </Button>
            <Link
              to={siblingLink.to}
              className="hidden rounded-lg border border-border bg-brand-white px-3 py-1.5 text-xs font-medium text-foreground transition hover:border-brand-amber hover:bg-brand-cream/50 sm:inline-flex"
            >
              {siblingLink.label}
            </Link>
            <Link
              to="/auth"
              className="inline-flex items-center rounded-lg bg-brand-amber px-3.5 py-1.5 text-xs font-semibold text-foreground shadow-sm transition hover:brightness-95"
            >
              Dashboard Sign In
            </Link>
          </div>
        </div>
      </header>

      <section className="border-b border-border bg-gradient-to-br from-brand-cream/50 via-brand-white to-brand-cream/30 py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-brand-amber/30 bg-brand-white px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-foreground shadow-xs">
            <Icon className="size-3.5 text-brand-amber" />
            <span>{eyebrow}</span>
          </div>

          <h1 className="mt-4 text-3xl font-black tracking-tight text-foreground sm:text-4xl md:text-5xl">
            {title}
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            {subtitle}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-muted-foreground">
            <span>
              <strong className="font-semibold text-foreground">Effective Date:</strong>{" "}
              {effectiveDate}
            </span>
            <span>
              <strong className="font-semibold text-foreground">Platform:</strong>{" "}
              {platform}
            </span>
          </div>

          {highlights.length > 0 && (
            <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {highlights.map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-border bg-brand-white/90 p-4 shadow-xs"
                >
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-amber-700">
                    {item.label}
                  </p>
                  <p className="mt-1.5 text-xs font-medium leading-relaxed text-foreground sm:text-sm">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        <div className="grid gap-10 lg:grid-cols-[260px_minmax(0,1fr)]">
          <aside className="hidden lg:block">
            <div className="sticky top-24 rounded-2xl border border-border bg-brand-white p-4 shadow-xs">
              <p className="px-2 text-[11px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
                Contents
              </p>
              <nav
                aria-label="Document sections"
                className="mt-3 max-h-[calc(100vh-11rem)] space-y-1 overflow-y-auto pr-1"
              >
                {sections.map((section) => (
                  <a
                    key={section.id}
                    href={`#${section.id}`}
                    className="block rounded-lg px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition hover:bg-brand-cream/60 hover:text-foreground"
                  >
                    {section.heading}
                  </a>
                ))}
              </nav>
            </div>
          </aside>

          <div className="space-y-8">
            <div className="rounded-2xl border border-border bg-brand-white p-6 shadow-xs sm:p-8">
              <div className="space-y-10">
                {sections.map((section) => (
                  <article
                    key={section.id}
                    id={section.id}
                    className="scroll-mt-24 border-b border-border/70 pb-8 last:border-b-0 last:pb-0"
                  >
                    <h2 className="text-lg font-bold tracking-tight text-foreground sm:text-xl">
                      {section.heading}
                    </h2>

                    {section.paragraphs?.map((paragraph, index) => (
                      <p
                        key={index}
                        className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-[15px]"
                      >
                        {paragraph}
                      </p>
                    ))}

                    {section.bullets && section.bullets.length > 0 && (
                      <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
                        {section.bullets.map((bullet, index) => (
                          <li key={index}>{bullet}</li>
                        ))}
                      </ul>
                    )}

                    {section.subsections?.map((subsection) => (
                      <div key={subsection.subheading} className="mt-5">
                        <h3 className="text-sm font-semibold text-foreground sm:text-base">
                          {subsection.subheading}
                        </h3>

                        {subsection.paragraphs?.map((paragraph, index) => (
                          <p
                            key={index}
                            className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-[15px]"
                          >
                            {paragraph}
                          </p>
                        ))}

                        {subsection.bullets && subsection.bullets.length > 0 && (
                          <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
                            {subsection.bullets.map((bullet, index) => (
                              <li key={index}>{bullet}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                    ))}

                    {section.details && section.details.length > 0 && (
                      <dl className="mt-5 grid gap-3 rounded-xl border border-border bg-brand-cream/30 p-4 sm:grid-cols-2">
                        {section.details.map((detail) => (
                          <div key={detail.label}>
                            <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                              {detail.label}
                            </dt>
                            <dd className="mt-1 text-sm font-medium text-foreground">
                              {detail.href ? (
                                <a
                                  href={detail.href}
                                  target={detail.href.startsWith("http") ? "_blank" : undefined}
                                  rel={
                                    detail.href.startsWith("http")
                                      ? "noopener noreferrer"
                                      : undefined
                                  }
                                  className="underline underline-offset-4 hover:text-amber-700"
                                >
                                  {detail.value}
                                </a>
                              ) : (
                                detail.value
                              )}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    )}
                  </article>
                ))}
              </div>
            </div>

            <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-brand-amber/25 bg-brand-cream/40 p-6 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-amber-700">
                  Related Policy
                </p>
                <p className="mt-1 text-sm font-medium text-foreground">
                  Review all seller compliance &amp; marketplace policies before onboarding.
                </p>
              </div>
              <Link
                to={siblingLink.to}
                className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-foreground px-4 py-2.5 text-xs font-semibold text-brand-white transition hover:opacity-90"
              >
                <span>{siblingLink.label}</span>
                <ArrowRight className="size-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
