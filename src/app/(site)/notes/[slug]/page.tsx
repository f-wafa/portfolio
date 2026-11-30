import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeftIcon } from "@/components/icons";
import { ProseBlocks } from "@/components/prose-blocks";
import { notes } from "@/content/notes";
import { formatFullDate } from "@/lib/format";

export function generateStaticParams() {
  return notes.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const note = notes.find((item) => item.slug === slug);

  if (!note) return {};

  return {
    title: note.title,
    description: note.summary,
    alternates: {
      canonical: `/notes/${note.slug}`,
    },
    openGraph: {
      type: "article",
      url: `/notes/${note.slug}`,
      title: `${note.title} | Faiz Syaiful Wafa`,
      description: note.summary,
      images: ["/og.png"],
    },
    twitter: {
      card: "summary_large_image",
      title: `${note.title} | Faiz Syaiful Wafa`,
      description: note.summary,
      images: ["/og.png"],
    },
  };
}

export default async function NotePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const note = notes.find((item) => item.slug === slug);

  if (!note) notFound();

  return (
    <main id="main" tabIndex={-1} className="focus:outline-none">
      <article className="mx-auto max-w-[720px] px-5 py-12 sm:px-8 sm:py-20">
        <Link
          href="/notes"
          className="inline-flex min-h-11 items-center gap-2 text-sm text-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <ArrowLeftIcon className="h-4 w-4" />
          All notes
        </Link>

        <p className="mt-10 flex flex-wrap items-baseline gap-x-2 font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
          <time dateTime={note.date}>{formatFullDate(note.date)}</time>
          <span aria-hidden="true">/</span>
          <span className="text-accent">{note.project}</span>
        </p>

        <h1 className="mt-5 max-w-[20ch] text-balance text-[clamp(2.2rem,6.5vw,4rem)] font-semibold leading-[0.98] tracking-[-0.045em]">
          {note.title}
        </h1>

        <p className="mt-6 max-w-[52ch] text-pretty text-[1.125rem] leading-[1.7] text-muted">
          {note.summary}
        </p>

        <div className="mt-12 border-t border-line pt-10">
          <ProseBlocks blocks={note.blocks} />
        </div>

        <div className="mt-14 border-t border-line pt-6">
          <Link
            href="/notes"
            className="inline-flex min-h-11 items-center gap-2 text-sm font-medium transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <ArrowLeftIcon className="h-4 w-4" />
            Back to all notes
          </Link>
        </div>
      </article>
    </main>
  );
}
