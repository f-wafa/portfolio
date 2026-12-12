import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { EmailActions } from "@/components/email-actions";
import { contactLinks, mailtoHref, site } from "@/data/site";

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
        alt: "Faiz Syaiful Wafa, fullstack developer in training. I build web things by feel.",
      },
    ],
  },
};

const cv = contactLinks.find((link) => link.label === "CV PDF");
const notes = contactLinks.find((link) => link.label === "Notes");
const elsewhere = contactLinks.filter((link) => link.external);

const featured: {
  label: string;
  detail: string;
  href: string;
  primary?: boolean;
  download?: boolean;
}[] = [
  {
    label: "View the portfolio",
    detail: "Selected work, the tools, and the GitHub trail",
    href: "/#work",
    primary: true,
  },
  {
    label: "Download the CV",
    detail: "One page, PDF",
    href: cv?.href ?? "/cv/faiz-syaiful-wafa-cv.pdf",
    download: true,
  },
  {
    label: "Read the notes",
    detail: "The build log behind the projects",
    href: notes?.href ?? "/notes",
  },
];

function ArrowRight() {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="h-4 w-4 shrink-0"
    >
      <path d="M3 8h10" />
      <path d="m9 4 4 4-4 4" />
    </svg>
  );
}

export default function LinksPage() {
  return (
    <section className="shell py-10 sm:py-16">
      <div className="mx-auto max-w-[560px]">
        <div className="overflow-hidden rounded-[22px] border border-line bg-surface">
          <div
            aria-hidden="true"
            className="h-28 bg-[radial-gradient(90%_140%_at_50%_0%,var(--selection),transparent_70%)]"
          />

          <div className="-mt-20 px-5 pb-6 sm:px-8 sm:pb-8">
            <div className="flex flex-col items-center text-center">
              <Image
                src="/icon.svg"
                alt=""
                width={80}
                height={80}
                priority
                className="h-20 w-20 rounded-[20px] border border-line"
              />
              <p className="mono-label mt-4">Links / one page</p>
              <h1 className="mt-2 text-[1.75rem] font-semibold leading-tight tracking-[-0.04em] sm:text-[2rem]">
                {site.name}
              </h1>
              <p className="mt-2 max-w-[38ch] text-sm leading-relaxed text-muted">
                {site.role}. {site.metaLine[1]}, building in public.
              </p>
              <p className="mt-4 inline-flex max-w-full items-center gap-2 rounded-full border border-line px-3 py-1.5 text-left font-mono text-[10px] leading-relaxed text-muted">
                <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                {site.now.text}
              </p>
            </div>

            <div className="mt-7 grid gap-2">
              {featured.map((link) =>
                link.primary ? (
                  <a
                    key={link.label}
                    href={link.href}
                    className="press group flex min-h-14 items-center justify-between gap-4 rounded-xl bg-accent px-4 py-3 text-accent-contrast transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                  >
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold">{link.label}</span>
                      <span className="mt-0.5 block text-xs leading-relaxed text-accent-contrast">
                        {link.detail}
                      </span>
                    </span>
                    <ArrowRight />
                  </a>
                ) : (
                  <a
                    key={link.label}
                    href={link.href}
                    download={link.download}
                    className="press group flex min-h-14 items-center justify-between gap-4 rounded-xl border border-line bg-paper px-4 py-3 transition-colors hover:border-ink hover:bg-ink hover:text-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold">{link.label}</span>
                      <span className="mt-0.5 block text-xs leading-relaxed text-muted group-hover:text-paper/70">
                        {link.detail}
                      </span>
                    </span>
                    <ArrowRight />
                  </a>
                ),
              )}
            </div>

            <div className="mt-8">
              <p className="marker">Elsewhere</p>
              <ul className="mt-3 grid grid-cols-2 gap-2">
                {elsewhere.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex min-h-14 flex-col justify-center gap-0.5 rounded-xl border border-line bg-paper px-3 py-2.5 transition-colors hover:border-ink hover:bg-ink hover:text-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    >
                      <span className="flex items-center justify-between gap-2 text-sm font-medium">
                        {link.label}
                        <svg
                          viewBox="0 0 16 16"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                          className="h-3 w-3 shrink-0 text-muted group-hover:text-paper/70"
                        >
                          <path d="M5 11 11 5" />
                          <path d="M6 5h5v5" />
                        </svg>
                      </span>
                      <span className="truncate font-mono text-[10px] text-muted group-hover:text-paper/70">
                        {link.value}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 rounded-xl border border-line bg-paper p-4 sm:p-5">
              <p className="marker">Say hello</p>
              <a
                href={mailtoHref()}
                className="mt-2 inline-block break-words font-mono text-[13px] underline decoration-line underline-offset-4 transition-colors hover:text-accent hover:decoration-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent sm:text-sm"
              >
                {site.email}
              </a>
              <EmailActions email={site.email} mailto={mailtoHref()} />
            </div>

            <p className="mt-6 text-center">
              <Link
                href="/"
                className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-muted transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                Back to the portfolio
                <ArrowRight />
              </Link>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
