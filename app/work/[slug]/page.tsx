import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { CaseBlock } from "@/data/case-studies";
import { caseStudies, getCaseStudy } from "@/data/case-studies";

type PageProps = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return caseStudies.map((study) => ({ slug: study.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const study = getCaseStudy(slug);
  if (!study) return {};

  return {
    title: study.title,
    description: study.summary,
    alternates: { canonical: `/work/${study.slug}` },
    openGraph: {
      type: "article",
      title: `${study.title} case study`,
      description: study.summary,
      url: `/work/${study.slug}`,
      images: [{ url: "/og.png", width: 1200, height: 630, alt: `${study.title} case study` }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${study.title} case study`,
      description: study.summary,
      images: ["/og.png"],
    },
  };
}

function Block({ block }: { block: CaseBlock }) {
  if (block.type === "h2") {
    return (
      <h2 className="mt-12 text-[clamp(1.35rem,2.5vw,1.75rem)] font-semibold leading-snug tracking-[-0.03em]">
        {block.text}
      </h2>
    );
  }

  if (block.type === "quote") {
    return (
      <blockquote className="mt-12 border-l border-accent pl-5">
        <p className="font-serif text-[clamp(1.5rem,3vw,2rem)] italic leading-snug text-accent">
          {block.text}
        </p>
      </blockquote>
    );
  }

  if (block.type === "list") {
    return (
      <ul className="mt-5 space-y-2 border-l border-line pl-5">
        {block.items.map((item) => (
          <li key={item} className="text-[1.0625rem] leading-[1.75] text-muted">
            {item}
          </li>
        ))}
      </ul>
    );
  }

  if (block.type === "table") {
    return (
      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[620px] border-collapse text-left text-sm">
          <caption className="sr-only">Escaping rules used by the converter</caption>
          <thead>
            <tr className="border-y border-line">
              {block.head.map((heading) => (
                <th
                  key={heading}
                  scope="col"
                  className="px-3 py-2 font-mono text-[11px] font-normal text-muted"
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.rows.map((row) => (
              <tr key={row[0]} className="border-b border-line align-top">
                {row.map((cell, cellIndex) => (
                  <td
                    key={cell}
                    className={`px-3 py-3 leading-relaxed ${
                      cellIndex === 0 ? "font-mono text-[13px] text-ink" : "text-muted"
                    }`}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  return <p className="mt-5 text-[1.0625rem] leading-[1.8]">{block.text}</p>;
}

export default async function CaseStudyPage({ params }: PageProps) {
  const { slug } = await params;
  const study = getCaseStudy(slug);
  if (!study) notFound();

  return (
    <article className="shell max-w-[920px] py-16 sm:py-24">
      <nav aria-label="Breadcrumb" className="mb-10">
        <Link
          href="/#work"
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
          Back to the work
        </Link>
      </nav>

      <p className="font-mono text-[11px] text-muted">{study.kicker}</p>
      <h1 className="mt-5 max-w-[18ch] text-[clamp(2.5rem,6vw,4.6rem)] font-semibold leading-[0.98] tracking-[-0.045em]">
        {study.title}
      </h1>
      <p className="mt-6 max-w-[60ch] text-[1.125rem] leading-[1.7] text-muted">{study.summary}</p>

      <blockquote className="mt-10 border-l border-accent pl-5">
        <p className="font-serif text-[clamp(1.35rem,2.6vw,1.85rem)] italic leading-snug text-accent">
          {study.quote}
        </p>
      </blockquote>

      <dl className="mt-12 grid gap-x-8 gap-y-5 border-y border-line py-5 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <dt className="font-mono text-[11px] text-muted">Role</dt>
          <dd className="mt-1 text-sm leading-relaxed">{study.role}</dd>
        </div>
        <div>
          <dt className="font-mono text-[11px] text-muted">Year</dt>
          <dd className="mt-1 text-sm leading-relaxed">{study.year}</dd>
        </div>
        <div>
          <dt className="font-mono text-[11px] text-muted">Stack</dt>
          <dd className="mt-1 text-sm leading-relaxed">{study.stack.join(" / ")}</dd>
        </div>
        <div>
          <dt className="font-mono text-[11px] text-muted">Links</dt>
          <dd className="mt-1 flex flex-wrap gap-x-4">
            {study.links.map((link) =>
              link.external ? (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="arrow-shift arrow-shift-diagonal inline-flex min-h-11 items-center gap-1 text-sm font-medium transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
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
              ) : (
                <a
                  key={link.label}
                  href={link.href}
                  className="inline-flex min-h-11 items-center text-sm font-medium transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  {link.label}
                </a>
              ),
            )}
          </dd>
        </div>
      </dl>

      <div className="mt-2">
        {study.blocks.map((block, blockIndex) => (
          <Block key={`${block.type}-${blockIndex}`} block={block} />
        ))}
      </div>

      <p className="mt-14 border-t border-line pt-5">
        <Link
          href="/#work"
          className="arrow-shift inline-flex min-h-11 items-center gap-1.5 text-sm font-medium transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          All work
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
      </p>
    </article>
  );
}
