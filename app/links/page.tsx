import type { Metadata } from "next";
import Image from "next/image";
import { contactLinks, site } from "@/data/site";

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
    href: "/notes",
  },
  {
    label: "Contact me",
    detail: "Open the email form on the portfolio",
    href: "/#contact",
  },
];

export default function LinksPage() {
  return (
    <section className="shell py-10 sm:py-16">
      <div className="mx-auto max-w-[520px]">
        <div className="flex flex-col items-center text-center">
          <Image
            src="/icon.svg"
            alt=""
            width={80}
            height={80}
            priority
            className="h-20 w-20 rounded-[18px] border border-line"
          />
          <h1 className="mt-5 text-[1.75rem] font-semibold leading-tight tracking-[-0.04em] sm:text-[2rem]">
            {site.name}
          </h1>
          <p className="mt-2 max-w-[38ch] text-sm leading-relaxed text-muted">
            {site.role}. {site.metaLine[1]}, building in public.
          </p>
          <p className="mt-3 font-mono text-[10px] leading-relaxed text-muted">{site.now.text}</p>
        </div>

        <div className="mt-9 grid gap-2">
          {featured.map((link) =>
            link.primary ? (
              <a
                key={link.label}
                href={link.href}
                className="press flex min-h-14 items-center justify-between gap-4 rounded-sm bg-accent px-4 py-3 text-accent-contrast transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              >
                <span className="min-w-0">
                  <span className="block text-sm font-semibold">{link.label}</span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-accent-contrast">
                    {link.detail}
                  </span>
                </span>
              </a>
            ) : (
              <a
                key={link.label}
                href={link.href}
                download={link.download}
                className="press group flex min-h-14 items-center justify-between gap-4 rounded-sm border border-line bg-surface px-4 py-3 transition-colors hover:border-ink hover:bg-ink hover:text-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <span className="min-w-0">
                  <span className="block text-sm font-semibold">{link.label}</span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-muted group-hover:text-paper/70">
                    {link.detail}
                  </span>
                </span>
              </a>
            ),
          )}
        </div>

        <div className="mt-9">
          <p className="marker">Elsewhere</p>
          <ul className="mt-2 divide-y divide-line border-t border-line">
            {elsewhere.map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-12 items-center justify-between gap-4 py-3 text-sm transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <span>{link.label}</span>
                  <span className="truncate font-mono text-[10px] text-muted">{link.value}</span>
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
          <p className="font-mono text-[10px] text-muted">{site.footer.copyright}</p>
          <a
            href="https://github.com/f-wafa/portfolio"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center font-mono text-[10px] text-muted transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Source on GitHub
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>
      </div>
    </section>
  );
}
