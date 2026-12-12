import type { Metadata } from "next";
import Link from "next/link";
import { Reveal } from "@/components/reveal";
import { notes } from "@/data/notes";

export const metadata: Metadata = {
  title: "Notes",
  description: "Short build notes from the work: what I tried, what broke, and what I kept.",
  alternates: { canonical: "/notes" },
  openGraph: {
    title: "Notes | Faiz Syaiful Wafa",
    description: "Short build notes from the work: what I tried, what broke, and what I kept.",
    url: "/notes",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Faiz Syaiful Wafa notes" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Notes | Faiz Syaiful Wafa",
    description: "Short build notes from the work: what I tried, what broke, and what I kept.",
    images: ["/og.png"],
  },
};

export default function NotesPage() {
  return (
    <section className="shell py-16 sm:py-24">
      <Reveal>
        <p className="mono-label">
          Notes <span aria-hidden="true">/</span> The build log
        </p>
        <h1 className="mt-5 max-w-[14ch] text-[clamp(2.5rem,6vw,4.5rem)] font-semibold leading-[0.98] tracking-[-0.045em]">
          The build{" "}
          <em className="font-serif font-normal italic tracking-[-0.02em] text-accent">log</em>.
        </h1>
        <p className="mt-6 max-w-[54ch] text-[1.0625rem] leading-[1.7] text-muted">
          Short entries from the work: what I tried, what broke, and what I kept. The commit feed
          shows that something changed. These entries show what changed and why.
        </p>
      </Reveal>

      <ul className="mt-12 border-t border-line">
        {notes.map((note, index) => (
          <li key={note.slug}>
            <Link
              href={`/notes/${note.slug}`}
              className="group grid gap-2 border-b border-line py-6 transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:grid-cols-12 sm:items-baseline sm:gap-6"
            >
              <span className="font-mono text-[11px] text-muted sm:col-span-2">
                {note.displayDate}
              </span>
              <span className="font-mono text-[11px] text-muted sm:col-span-2">
                {note.projectLabel}
              </span>
              <span className="sm:col-span-7">
                <span className="flex items-baseline gap-3">
                  <span
                    aria-hidden="true"
                    className="font-serif text-lg italic leading-none text-line"
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="text-lg font-medium leading-snug tracking-[-0.02em]">
                    {note.title}
                  </span>
                </span>
                <span className="mt-2 block max-w-[64ch] text-sm leading-relaxed text-muted">
                  {note.summary}
                </span>
              </span>
              <span className="hidden justify-self-end text-muted sm:col-span-1 sm:block">
                <svg
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                >
                  <path d="M3 8h10" />
                  <path d="m9 4 4 4-4 4" />
                </svg>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <p className="mt-10">
        <Link
          href="/#work"
          className="arrow-shift inline-flex min-h-11 items-center gap-1.5 text-sm font-medium transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <svg
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="h-3.5 w-3.5 rotate-180"
          >
            <path d="M3 8h10" />
            <path d="m9 4 4 4-4 4" />
          </svg>
          Back to the work
        </Link>
      </p>
    </section>
  );
}
