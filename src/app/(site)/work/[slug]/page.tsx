import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeftIcon, ArrowUpRightIcon } from "@/components/icons";
import { ProseBlocks } from "@/components/prose-blocks";
import { caseStudies } from "@/content/case-studies";

export function generateStaticParams() {
  return caseStudies.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const study = caseStudies.find((item) => item.slug === slug);

  if (!study) return {};

  return {
    title: study.title,
    description: study.summary,
    alternates: {
      canonical: `/work/${study.slug}`,
    },
    openGraph: {
      type: "article",
      url: `/work/${study.slug}`,
      title: `${study.title} | Faiz Syaiful Wafa`,
      description: study.summary,
      images: [
        {
          url: "/og.png",
          width: 1200,
          height: 630,
          alt: study.imageAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${study.title} | Faiz Syaiful Wafa`,
      description: study.summary,
      images: ["/og.png"],
    },
  };
}

const linkClass =
  "inline-flex min-h-11 items-center gap-1.5 text-sm font-medium transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

export default async function CaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const study = caseStudies.find((item) => item.slug === slug);

  if (!study) notFound();

  return (
    <main
      id="main"
      tabIndex={-1}
      className="focus:outline-none"
    >
      <article className="mx-auto max-w-[820px] px-5 py-12 sm:px-8 sm:py-20">
        <Link href="/#work" className={linkClass}>
          <ArrowLeftIcon className="h-4 w-4" />
          Back to the work
        </Link>

        <p className="mt-10 font-mono text-[11px] uppercase tracking-[0.16em] text-accent">
          {study.kicker}
        </p>

        <h1 className="mt-5 max-w-[18ch] text-balance text-[clamp(2.4rem,7vw,4.4rem)] font-semibold leading-[0.98] tracking-[-0.045em]">
          {study.title}
        </h1>

        <p className="mt-6 max-w-[54ch] text-pretty text-[1.125rem] leading-[1.7] text-muted">
          {study.summary}
        </p>

        <dl className="mt-10 grid gap-x-8 gap-y-4 border-y border-line py-6 sm:grid-cols-[7rem_minmax(0,1fr)]">
          <dt className="font-mono text-[11px] text-muted">Role</dt>
          <dd className="text-sm">{study.role}</dd>

          <dt className="font-mono text-[11px] text-muted">Year</dt>
          <dd className="text-sm">{study.year}</dd>

          <dt className="font-mono text-[11px] text-muted">Stack</dt>
          <dd className="text-sm">{study.stack.join(" / ")}</dd>

          <dt className="font-mono text-[11px] text-muted">Links</dt>
          <dd className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
            <a
              href={study.source}
              target="_blank"
              rel="noopener noreferrer"
              className="group/link inline-flex min-h-11 items-center gap-1.5 font-medium transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Source
              <ArrowUpRightIcon className="h-3.5 w-3.5 transition-transform group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5" />
            </a>

            {study.live ? (
              <a
                href={study.live}
                target="_blank"
                rel="noopener noreferrer"
                className="group/link inline-flex min-h-11 items-center gap-1.5 font-medium transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                Live
                <ArrowUpRightIcon className="h-3.5 w-3.5 transition-transform group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5" />
              </a>
            ) : null}
          </dd>
        </dl>

        <figure className="mt-10">
          <Image
            src={study.image}
            alt={study.imageAlt}
            width={1207}
            height={952}
            sizes="(min-width: 820px) 756px, calc(100vw - 2.5rem)"
            className="block w-full rounded-sm border border-line bg-surface object-cover object-top dark:brightness-95"
          />
          <figcaption className="mt-3 font-mono text-[11px] leading-relaxed text-muted">
            {study.imageCaption}
          </figcaption>
        </figure>

        <div className="mt-14 border-t border-line pt-10">
          <ProseBlocks blocks={study.blocks} />
        </div>

        <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
          <Link href="/#work" className={linkClass}>
            <ArrowLeftIcon className="h-4 w-4" />
            All work
          </Link>

          <a
            href={study.source}
            target="_blank"
            rel="noopener noreferrer"
            className={linkClass}
          >
            Open the source
            <ArrowUpRightIcon className="h-3.5 w-3.5" />
          </a>
        </div>
      </article>
    </main>
  );
}
