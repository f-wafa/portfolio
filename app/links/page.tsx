import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { contactLinks, site } from "@/data/site";
import { formatDate } from "@/lib/format";
import { getGitHubData } from "@/lib/github";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Links",
  description: "Every public link in one place: work, notes, CV, and the places I post.",
  alternates: { canonical: "/links" },
  openGraph: {
    title: "Links | Faiz Syaiful Wafa",
    description: "Every public link in one place: work, notes, CV, and the places I post.",
    url: "/links",
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "Faiz Syaiful Wafa portfolio hero: I build web things by feel.",
      },
    ],
  },
};

const cv = contactLinks.find((link) => link.label === "CV PDF");
const elsewhere = contactLinks.filter((link) => link.external);
const nameParts = site.name.trim().split(/\s+/);
const surname = nameParts.length > 1 ? nameParts.pop() : "";
const givenName = nameParts.join(" ");

const startHere = [
  {
    label: "Read the notes",
    detail: "The build log behind the projects",
    href: "/notes",
  },
  {
    label: "Contact me",
    detail: "Open the email form on the portfolio",
    href: "/#contact",
  },
];

function twoDigits(index: number) {
  return String(index + 1).padStart(2, "0");
}

function ArrowRight({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M3 8h9" />
      <path d="m9 4.5 3.5 3.5L9 11.5" />
    </svg>
  );
}

function ArrowDiagonal({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M5 11 11 5" />
      <path d="M6 5h5v5" />
    </svg>
  );
}

export default async function LinksPage() {
  const { lastPush, status } = await getGitHubData();

  return (
    <section className="shell py-10 sm:py-16">
      <div className="mx-auto max-w-[580px]">
        <header className="hero-arrive">
          <div className="flex items-center justify-between gap-4">
            <p className="marker">Links</p>
            <p className="font-serif-italic text-[15px] leading-none text-muted">
              Every public link, one page
            </p>
          </div>

          <div className="mt-6 flex items-center gap-4">
            <Image
              src="/icon.svg"
              alt=""
              width={72}
              height={72}
              priority
              className="h-14 w-14 shrink-0 rounded-card border border-line bg-card sm:h-[68px] sm:w-[68px]"
            />
            <div className="min-w-0">
              <h1 className="font-serif text-[clamp(2.5rem,8vw,3.9rem)] font-normal leading-[0.94] tracking-[-0.025em] text-ink">
                {givenName} <em className="font-serif-italic font-normal text-accent">{surname}</em>
              </h1>
              <p className="mt-3 text-sm leading-[1.6] text-muted sm:text-[15px]">
                {site.role}. {site.metaLine[1]}, building in public.
              </p>
            </div>
          </div>

          <p className="mt-5 flex items-center gap-2 font-mono text-xs text-muted">
            <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
            {site.now.text}
          </p>
        </header>

        <div
          className="hero-arrive mt-8 grid gap-2.5"
          style={{ "--arrive-delay": "80ms" } as React.CSSProperties}
        >
          <Link
            href="/#work"
            className="arrow-shift press group flex min-h-16 items-center justify-between gap-4 rounded-control bg-accent px-5 py-3.5 text-accent-contrast hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
          >
            <span className="min-w-0">
              <span className="block text-[15px] font-semibold leading-snug sm:text-base">
                View the portfolio
              </span>
              <span className="mt-0.5 block text-xs leading-relaxed text-accent-contrast/80 sm:text-[13px]">
                Selected work, the tools, and the GitHub trail
              </span>
            </span>
            <ArrowRight className="h-4 w-4 shrink-0" />
          </Link>

          <a
            href={cv?.href ?? "/cv/faiz-syaiful-wafa-cv.pdf"}
            download
            className="press group flex min-h-14 items-center justify-between gap-4 rounded-control border border-line-strong bg-surface px-5 py-3 text-ink hover:border-ink hover:bg-ink hover:text-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <span className="flex min-w-0 flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
              <span className="text-sm font-medium sm:text-[15px]">Download the CV</span>
              <span className="text-xs text-muted group-hover:text-paper/70 sm:text-[13px]">
                One page, PDF
              </span>
            </span>
            <svg
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-y-0.5"
            >
              <path d="M8 3v10" />
              <path d="m4 9 4 4 4-4" />
            </svg>
          </a>
        </div>

        <section aria-labelledby="start-heading" className="mt-9">
          <div className="flex items-baseline justify-between gap-4">
            <h2 id="start-heading" className="marker">
              Start here
            </h2>
            <span aria-hidden="true" className="font-mono text-[11px] text-muted">
              {String(startHere.length).padStart(2, "0")}
            </span>
          </div>
          <ul className="mt-2.5 divide-y divide-line overflow-hidden rounded-card border border-line bg-surface">
            {startHere.map((link, index) => (
              <li key={link.label}>
                <Link
                  href={link.href}
                  className="arrow-shift group flex min-h-[60px] items-center gap-3 px-4 py-3 transition-colors hover:bg-card focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent sm:gap-4 sm:px-5"
                >
                  <span className="w-5 shrink-0 font-mono text-[10px] tabular-nums text-muted transition-colors group-hover:text-accent">
                    {twoDigits(index)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] font-medium leading-snug text-ink sm:text-base">
                      {link.label}
                    </span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-muted sm:text-[13px]">
                      {link.detail}
                    </span>
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-muted transition-colors group-hover:text-ink" />
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="elsewhere-heading" className="mt-8">
          <div className="flex items-baseline justify-between gap-4">
            <h2 id="elsewhere-heading" className="marker">
              Elsewhere
            </h2>
            <span aria-hidden="true" className="font-mono text-[11px] text-muted">
              {String(elsewhere.length).padStart(2, "0")}
            </span>
          </div>
          <ul className="mt-2.5 divide-y divide-line overflow-hidden rounded-card border border-line bg-surface">
            {elsewhere.map((link, index) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="arrow-shift arrow-shift-diagonal group flex min-h-14 items-center gap-3 px-4 py-3 transition-colors hover:bg-card focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent sm:gap-4 sm:px-5"
                >
                  <span className="w-5 shrink-0 font-mono text-[10px] tabular-nums text-muted transition-colors group-hover:text-accent">
                    {twoDigits(index)}
                  </span>
                  <span className="shrink-0 text-[15px] font-medium text-ink sm:text-base">
                    {link.label}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-right font-mono text-[10px] text-muted transition-colors group-hover:text-ink sm:text-[11px]">
                    {link.value}
                  </span>
                  <ArrowDiagonal className="h-3.5 w-3.5 shrink-0 text-muted transition-colors group-hover:text-ink" />
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section
          aria-labelledby="now-heading"
          className="stage-surface hero-arrive relative mt-9 overflow-hidden rounded-card px-5 py-4"
          style={{ "--arrive-delay": "120ms" } as React.CSSProperties}
        >
          <div className="flex items-center justify-between gap-4 font-mono text-[10px] uppercase tracking-[0.16em] text-stage-muted sm:text-[11px]">
            <h2 id="now-heading">Currently</h2>
            <span>{site.metaLine[2]}</span>
          </div>
          <p className="mt-3 max-w-[38ch] text-[15px] leading-relaxed text-stage-ink sm:text-base">
            {site.now.text}
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-stage-line pt-2 font-mono text-[10px] text-stage-muted sm:text-[11px]">
            <span>
              Last push {formatDate(lastPush)}
              {status === "snapshot" ? " (snapshot)" : ""}
            </span>
            <a
              href={site.now.lastPushHref}
              target="_blank"
              rel="noopener noreferrer"
              className="arrow-shift arrow-shift-diagonal inline-flex min-h-11 items-center gap-1 text-stage-ink underline decoration-stage-line underline-offset-4 transition-colors hover:text-stage-accent hover:decoration-stage-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stage-accent"
            >
              github.com/f-wafa
              <ArrowDiagonal className="h-3 w-3" />
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
        </section>

        <footer className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
          <p className="font-mono text-[10px] text-muted sm:text-[11px]">{site.footer.copyright}</p>
          <a
            href="https://github.com/f-wafa/portfolio"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center font-mono text-[10px] text-muted transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:text-[11px]"
          >
            Source on GitHub
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </footer>
      </div>
    </section>
  );
}
