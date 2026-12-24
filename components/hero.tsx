import { HeroVisual } from "@/components/hero-visual";
import { Magnetic } from "@/components/magnetic";
import { site } from "@/data/site";
import { formatDate } from "@/lib/format";
import { getGitHubData } from "@/lib/github";

export async function Hero() {
  const { lastPush, status } = await getGitHubData();

  return (
    // The header is 64px tall plus its 1px border, so the wrapper subtracts both and the Now strip
    // lands exactly on the fold instead of a pixel under it.
    <div className="flex min-h-[calc(100dvh-4rem-1px)] flex-col">
      <section
        aria-labelledby="hero-title"
        className="shell flex flex-1 items-center py-[clamp(1.5rem,4.2vh,3rem)]"
      >
        <div className="grid w-full items-center gap-x-10 gap-y-8 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:gap-x-12">
          <div className="order-2 min-w-0 max-w-[680px] lg:order-1">
            <p
              className="mono-label hero-arrive flex flex-wrap items-center gap-x-2 gap-y-1"
              style={{ "--arrive-delay": "40ms" } as React.CSSProperties}
            >
              <span>{site.metaLine[0]}</span>
              <span aria-hidden="true">/</span>
              <span>{site.metaLine[1]}</span>
              <span aria-hidden="true">/</span>
              <span className="inline-flex items-center gap-2 text-accent">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent" />
                {site.metaLine[2]}
              </span>
            </p>

            <h1
              id="hero-title"
              className="hero-mask mt-5 text-[clamp(2.9rem,min(6.4vw,9.2vh),5.75rem)] font-semibold leading-[0.95] tracking-[-0.05em] sm:mt-6"
            >
              <span style={{ "--arrive-delay": "90ms" } as React.CSSProperties}>
                {site.hero.lead}
                <em className="font-serif-italic text-[1.06em] font-normal tracking-[-0.015em] text-accent">
                  {site.hero.accent}
                </em>
                {site.hero.tail}
              </span>
            </h1>

            <p
              className="hero-arrive mt-6 max-w-[46ch] text-pretty text-[1.0625rem] leading-[1.65] text-muted sm:text-lg"
              style={{ "--arrive-delay": "170ms" } as React.CSSProperties}
            >
              {site.hero.subtitle}
            </p>

            <div
              className="hero-arrive mt-8 flex flex-wrap items-center gap-3"
              style={{ "--arrive-delay": "240ms" } as React.CSSProperties}
            >
              <Magnetic>
                <a
                  href={site.hero.primary.href}
                  className="press inline-flex min-h-12 items-center justify-center gap-2 rounded-control bg-accent px-5 text-sm font-semibold text-accent-contrast hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                >
                  {site.hero.primary.label}
                  <svg
                    viewBox="0 0 16 16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    className="h-4 w-4"
                  >
                    <path d="M8 3v10" />
                    <path d="m4 9 4 4 4-4" />
                  </svg>
                </a>
              </Magnetic>

              <Magnetic>
                <a
                  href={site.hero.secondary.href}
                  download
                  className="press inline-flex min-h-12 items-center justify-center rounded-control border border-line-strong bg-surface px-5 text-sm font-medium text-ink hover:border-ink hover:bg-ink hover:text-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  {site.hero.secondary.label}
                </a>
              </Magnetic>
            </div>
          </div>

          <div
            className="hero-arrive order-1 mx-auto w-full max-w-[360px] lg:order-2 lg:mx-0 lg:max-w-[min(440px,46vh)] lg:justify-self-end"
            style={{ "--arrive-delay": "0ms" } as React.CSSProperties}
          >
            <HeroVisual />
          </div>
        </div>
      </section>

      <section aria-label="Now" className="border-y border-line">
        <div className="shell flex flex-col gap-2 py-[clamp(0.7rem,2vh,1.25rem)] sm:flex-row sm:items-baseline sm:justify-between sm:gap-8">
          <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="marker">{site.now.label}</span>
            <span className="text-[0.9375rem] leading-relaxed text-ink">{site.now.text}</span>
          </p>
          <p className="shrink-0 font-mono text-[11px] text-muted">
            {site.now.lastPushLabel} {formatDate(lastPush)}
            {status === "snapshot" ? " (snapshot)" : ""}
            <span aria-hidden="true"> · </span>
            <a
              href={site.now.lastPushHref}
              target="_blank"
              rel="noopener noreferrer"
              className="arrow-shift arrow-shift-diagonal inline-flex min-h-11 items-center gap-1 underline decoration-line underline-offset-[3px] transition-colors hover:text-accent hover:decoration-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:-my-3"
            >
              github.com/f-wafa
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
          </p>
        </div>
      </section>
    </div>
  );
}
