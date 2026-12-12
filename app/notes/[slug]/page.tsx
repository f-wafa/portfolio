import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { NoteBlock } from "@/data/notes";
import { getNote, notes } from "@/data/notes";

type PageProps = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return notes.map((note) => ({ slug: note.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const note = getNote(slug);
  if (!note) return {};

  return {
    title: note.title,
    description: note.summary,
    alternates: { canonical: `/notes/${note.slug}` },
    openGraph: {
      type: "article",
      title: `${note.title} | ${note.displayDate}`,
      description: note.summary,
      url: `/notes/${note.slug}`,
      publishedTime: note.date,
      images: [{ url: "/og.png", width: 1200, height: 630, alt: note.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: note.title,
      description: note.summary,
      images: ["/og.png"],
    },
  };
}

function Block({ block }: { block: NoteBlock }) {
  if (block.type === "h2") {
    return (
      <h2 className="mt-10 text-xl font-semibold leading-snug tracking-[-0.025em]">{block.text}</h2>
    );
  }

  if (block.type === "quote") {
    return (
      <blockquote className="mt-10 border-l border-accent pl-5">
        <p className="font-serif text-2xl italic leading-snug text-accent">{block.text}</p>
      </blockquote>
    );
  }

  if (block.type === "list") {
    return (
      <ul className="mt-6 space-y-2 border-l border-line pl-5">
        {block.items.map((item) => (
          <li key={item} className="text-[1.0625rem] leading-[1.75] text-muted">
            {item}
          </li>
        ))}
      </ul>
    );
  }

  return <p className="mt-5 text-[1.0625rem] leading-[1.8]">{block.text}</p>;
}

export default async function NotePage({ params }: PageProps) {
  const { slug } = await params;
  const note = getNote(slug);
  if (!note) notFound();

  const index = notes.findIndex((item) => item.slug === note.slug);
  const next = notes[index + 1];

  return (
    <article className="shell max-w-[820px] py-16 sm:py-24">
      <nav aria-label="Breadcrumb" className="mb-10">
        <Link
          href="/notes"
          className="arrow-shift inline-flex min-h-11 items-center gap-1.5 font-mono text-[11px] text-muted transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <svg
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="h-3 w-3 rotate-180"
          >
            <path d="M3 8h10" />
            <path d="m9 4 4 4-4 4" />
          </svg>
          All notes
        </Link>
      </nav>

      <p className="font-mono text-[11px] text-muted">
        {note.displayDate} <span aria-hidden="true">/</span> {note.projectLabel}
      </p>
      <h1 className="mt-5 max-w-[20ch] text-[clamp(2.25rem,5.4vw,4rem)] font-semibold leading-[1] tracking-[-0.045em]">
        {note.title}
      </h1>
      <p className="mt-6 max-w-[58ch] text-[1.125rem] leading-[1.7] text-muted">{note.summary}</p>

      <div className="mt-10 border-t border-line pt-2">
        {note.blocks.map((block, blockIndex) => (
          <Block key={`${block.type}-${blockIndex}`} block={block} />
        ))}
      </div>

      <div className="mt-12 flex flex-col gap-2 border-t border-line pt-5 sm:flex-row sm:items-baseline sm:gap-4">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-accent">Next</p>
        <p className="max-w-[58ch] text-sm leading-relaxed text-muted">{note.next}</p>
      </div>

      <nav
        aria-label="Note navigation"
        className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-4"
      >
        <Link
          href="/notes"
          className="inline-flex min-h-11 items-center text-sm font-medium text-muted transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          All notes
        </Link>
        {next ? (
          <Link
            href={`/notes/${next.slug}`}
            className="arrow-shift inline-flex min-h-11 items-center gap-2 text-sm font-medium transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Next: {next.title}
            <svg
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="h-3.5 w-3.5"
            >
              <path d="M3 8h10" />
              <path d="m9 4 4 4-4 4" />
            </svg>
          </Link>
        ) : (
          <Link
            href="/#work"
            className="arrow-shift inline-flex min-h-11 items-center gap-2 text-sm font-medium transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Back to the work
            <svg
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="h-3.5 w-3.5"
            >
              <path d="M3 8h10" />
              <path d="m9 4 4 4-4 4" />
            </svg>
          </Link>
        )}
      </nav>
    </article>
  );
}
