import Link from "next/link";
import { contactLinks, site } from "@/data/site";

const external = contactLinks.filter((link) => link.external);
const internal = contactLinks.filter((link) => !link.external);

export function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <div className="shell grid gap-12 py-14 sm:py-16 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-7">
          <Link
            href="/#top"
            className="inline-flex min-h-11 items-center text-2xl font-semibold tracking-[-0.04em]"
          >
            {site.wordmark}
            <span className="text-accent">.</span>
            <span className="sr-only">, {site.name}, back to top</span>
          </Link>
          <p className="mt-5 max-w-[36ch] text-[1.125rem] leading-[1.65]">{site.footer.quote}</p>
          <p className="mono-label mt-6">
            {site.metaLine[0]} <span aria-hidden="true">/</span> {site.metaLine[1]}{" "}
            <span aria-hidden="true">/</span>{" "}
            <span className="text-accent">{site.metaLine[2]}</span>
          </p>
        </div>

        <div className="lg:col-span-4 lg:col-start-9">
          <p className="marker">Elsewhere</p>
          <ul className="mt-4 grid grid-cols-2 gap-x-5">
            {external.map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="arrow-shift arrow-shift-diagonal inline-flex min-h-11 items-center gap-1.5 text-sm text-muted transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  {link.label}
                  <svg
                    viewBox="0 0 16 16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    className="h-3 w-3"
                  >
                    <path d="M5 11 11 5" />
                    <path d="M6 5h5v5" />
                  </svg>
                </a>
              </li>
            ))}
          </ul>

          <div className="mt-6 flex flex-wrap gap-x-5 border-t border-line pt-2">
            {internal.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                download={link.download}
                className="inline-flex min-h-11 items-center text-sm text-muted transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/#contact"
              className="inline-flex min-h-11 items-center text-sm text-muted transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Contact
            </Link>
          </div>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="shell flex flex-col gap-2 py-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono text-[11px] text-muted">{site.footer.copyright}</p>
          <div className="flex flex-wrap items-center gap-x-5">
            <a
              href="https://github.com/f-wafa/portfolio"
              target="_blank"
              rel="noopener noreferrer"
              className="arrow-shift arrow-shift-diagonal inline-flex min-h-11 items-center gap-1.5 font-mono text-[11px] text-muted transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              {site.footer.source}
              <svg
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="h-3 w-3"
              >
                <path d="M5 11 11 5" />
                <path d="M6 5h5v5" />
              </svg>
            </a>
            <Link
              href="/#top"
              className="inline-flex min-h-11 items-center font-mono text-[11px] text-muted transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              {site.footer.backToTop}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
