import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeftIcon } from "@/components/icons";
import { notes } from "@/content/notes";
import { formatFullDate } from "@/lib/format";

export const metadata: Metadata = {
  title: "Notes",
  description:
    "A dated build log from Faiz Syaiful Wafa: what he tried, what broke, and what stayed.",
  alternates: {
    canonical: "/notes",
    types: {
      "application/rss+xml": "/notes/rss.xml",
    },
  },
  openGraph: {
    type: "website",
    url: "/notes",
    title: "Notes | Faiz Syaiful Wafa",
    description:
      "A dated build log: what I tried, what broke, and what stayed.",
    images: ["/og.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Notes | Faiz Syaiful Wafa",
    description:
      "A dated build log: what I tried, what broke, and what stayed.",
    images: ["/og.png"],
  },
};

export default function NotesPage() {
  return (
    <main id="main" tabIndex={-1} className="focus:outline-none">
      <div className="mx-auto max-w-[820px] px-5 py-12 sm:px-8 sm:py-20">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center gap-2 text-sm text-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <ArrowLeftIcon className="h-4 w-4" />
          Back to the portfolio
        </Link>

        <p className="mt-10 font-mono text-[11px] uppercase tracking-[0.16em] text-accent">
          Notes
        </p>

        <h1 className="mt-5 max-w-[16ch] text-balance text-[clamp(2.4rem,7vw,4.4rem)] font-semibold leading-[0.98] tracking-[-0.045em]">
          The build log.
        </h1>

        <p className="mt-6 max-w-[52ch] text-pretty text-[1.125rem] leading-[1.7] text-muted">
          Short entries from the work: what I tried, what broke, and what I
          kept. The commit feed shows that something changed. These entries show
          what changed and why.
        </p>

        <a
          href="/notes/rss.xml"
          className="mt-4 inline-flex min-h-11 items-center font-mono text-[11px] uppercase tracking-[0.16em] text-muted transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          RSS feed
        </a>

        <ol className="mt-12 border-t border-line">
          {notes.map((note) => (
            <li key={note.slug} className="border-b border-line">
              <Link
                href={`/notes/${note.slug}`}
                className="group block py-6 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <span className="flex flex-wrap items-baseline justify-between gap-2 font-mono text-[11px] text-muted">
                  <time dateTime={note.date}>{formatFullDate(note.date)}</time>
                  <span>{note.project}</span>
                </span>

                <span className="mt-3 block text-[1.5rem] font-semibold leading-tight tracking-[-0.025em] transition-colors group-hover:text-accent">
                  {note.title}
                </span>

                <span className="mt-2 block max-w-[58ch] text-[0.9375rem] leading-relaxed text-muted">
                  {note.summary}
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </main>
  );
}
