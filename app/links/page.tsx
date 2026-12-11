import type { Metadata } from "next";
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
  },
};

const pages = [
  { label: "Work", value: "Two projects", href: "/#work" },
  { label: "Tools", value: "The kit", href: "/#tools" },
  { label: "GitHub trail", value: "The numbers", href: "/#github" },
  { label: "Notes", value: "The build log", href: "/notes" },
  { label: "CV", value: "One page PDF", href: "/cv/faiz-syaiful-wafa-cv.pdf", download: true },
];

const elsewhere = contactLinks.filter((link) => link.external);

export default function LinksPage() {
  return (
    <section className="shell max-w-[880px] py-16 sm:py-24">
      <p className="mono-label">
        Links <span aria-hidden="true">/</span> {site.metaLine[2]}
      </p>
      <h1 className="mt-5 max-w-[16ch] text-[clamp(2.5rem,6vw,4.5rem)] font-semibold leading-[0.98] tracking-[-0.045em]">
        Everything{" "}
        <em className="font-serif font-normal italic tracking-[-0.02em] text-accent">public</em>.
      </h1>
      <p className="mt-6 max-w-[52ch] text-[1.0625rem] leading-[1.7] text-muted">
        {site.name}, {site.role.toLowerCase()}. {site.metaLine[1]}, building in public.
      </p>

      <div className="mt-12 grid gap-12 sm:grid-cols-2 sm:gap-10">
        <div>
          <p className="marker">On this site</p>
          <ul className="mt-3 border-t border-line">
            {pages.map((page) => (
              <li key={page.label}>
                <Link
                  href={page.href}
                  download={page.download}
                  className="group flex min-h-11 items-baseline justify-between gap-4 border-b border-line py-3 text-sm transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <span className="flex min-w-0 items-baseline gap-2">
                    <span className="font-mono text-[11px] text-muted">{page.label}</span>
                    <span className="truncate">{page.value}</span>
                  </span>
                  <svg
                    viewBox="0 0 16 16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    className="h-3.5 w-3.5 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-accent"
                  >
                    <path d="M3 8h10" />
                    <path d="m9 4 4 4-4 4" />
                  </svg>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="marker">Elsewhere</p>
          <ul className="mt-3 border-t border-line">
            {elsewhere.map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex min-h-11 items-baseline justify-between gap-4 border-b border-line py-3 text-sm transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <span className="flex min-w-0 items-baseline gap-2">
                    <span className="font-mono text-[11px] text-muted">{link.label}</span>
                    <span className="truncate">{link.value}</span>
                  </span>
                  <svg
                    viewBox="0 0 16 16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    className="h-3.5 w-3.5 shrink-0 text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent"
                  >
                    <path d="M5 11 11 5" />
                    <path d="M6 5h5v5" />
                  </svg>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-12 border-t border-line pt-6">
        <p className="marker">Say hello</p>
        <a
          href={mailtoHref()}
          className="mt-2 inline-block break-all font-mono text-[clamp(1.125rem,3vw,1.5rem)] underline decoration-line underline-offset-[5px] transition-colors hover:text-accent hover:decoration-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
        >
          {site.email}
        </a>
        <EmailActions email={site.email} mailto={mailtoHref()} />
      </div>
    </section>
  );
}
