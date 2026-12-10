import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon, ArrowUpRightIcon } from "@/components/icons";
import { SnippetDemo } from "@/components/projects/snippet-demo";
import { getCaseStudy } from "@/content/case-studies";
import { projectStories } from "@/content/projects";
import { formatMonthYear } from "@/lib/format";
import type { Project } from "@/lib/github";

const LANGUAGE_COLORS: Record<string, string> = {
  JavaScript: "#f1e05a",
  TypeScript: "#3178c6",
  HTML: "#e34c26",
  CSS: "#563d7c",
};

export function ProjectRow({
  project,
  index,
}: {
  project: Project;
  index: number;
}) {
  const color = project.language
    ? (LANGUAGE_COLORS[project.language] ?? "var(--muted)")
    : null;

  const story = projectStories[project.name];
  const caseStudy = getCaseStudy(project.name);
  const title = story?.title ?? project.name;
  const featuredDemo = story?.demo === "snippet";
  const destination = project.liveUrl ?? project.url;
  const destinationLabel = destination
    .replace(/^https?:\/\//, "")
    .replace(/\/$/, "");

  // The first row leads with text and a wide proof, the second flips the two
  // columns. On a phone the text always comes first so the row still reads in
  // order; the visual follows it.
  const flipped = index % 2 === 1;
  const textLayout = story
    ? `lg:col-span-5 lg:row-start-1 ${flipped ? "lg:col-start-8" : "lg:col-start-1"}`
    : "lg:col-span-8 lg:col-start-1 lg:row-start-1";
  // The explicit row keeps the flipped visual on the same row as the text;
  // without it, auto-placement pushes the left-hand column onto a new row.
  const visualLayout = flipped
    ? "lg:col-span-7 lg:col-start-1 lg:row-start-1"
    : "lg:col-span-7 lg:col-start-6 lg:row-start-1";

  const seen = new Set<string>();
  const chips = [project.language, ...(story?.stack ?? []), ...project.topics]
    .filter((label): label is string => Boolean(label))
    .filter((label) => {
      const key = label.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, 5);

  return (
    <article className="border-t border-line py-10 lg:py-14">
      <div className="grid gap-8 lg:grid-cols-12 lg:items-start lg:gap-10">
        <div className={`order-1 relative min-w-0 ${textLayout}`}>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-0 top-0 hidden select-none font-serif text-5xl italic leading-none text-line lg:block"
          >
            {String(index).padStart(2, "0")}
          </span>
          <span
            aria-hidden="true"
            className="mb-2 block font-mono text-[11px] leading-none text-muted lg:hidden"
          >
            {String(index).padStart(2, "0")}
          </span>

          <h3 className="relative z-10 text-[clamp(1.75rem,3.2vw,2.5rem)] font-semibold leading-[1.05] tracking-[-0.035em]">
            <a
              href={destination}
              target="_blank"
              rel="noopener noreferrer"
              className="group/title inline-flex items-baseline gap-2.5 transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
            >
              {title}
              <ArrowUpRightIcon className="h-[0.5em] w-[0.5em] shrink-0 text-muted transition-all group-hover/title:-translate-y-0.5 group-hover/title:translate-x-0.5 group-hover/title:text-accent" />
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </h3>

          <p className="relative mt-4 max-w-[52ch] text-[0.9375rem] leading-relaxed text-muted">
            {project.description}
          </p>

          {story ? (
            <p className="relative mt-3 max-w-[52ch] text-[0.9375rem] leading-relaxed text-muted">
              {story.note}
            </p>
          ) : null}

          <div className="relative mt-5 flex flex-wrap items-center gap-2">
            {chips.map((label) => (
              <span
                key={label}
                className="inline-flex items-center gap-2 rounded-[3px] border border-line px-2 py-1 font-mono text-[11px] text-muted"
              >
                {label === project.language ? (
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: color ?? undefined }}
                  />
                ) : null}
                {label}
              </span>
            ))}
          </div>

          <div className="relative mt-7 flex flex-wrap items-center gap-x-5 gap-y-2">
            {caseStudy ? (
              <Link
                href={`/work/${caseStudy.slug}`}
                className="group/link inline-flex min-h-11 items-center gap-1.5 text-sm font-medium transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                Case study
                <ArrowRightIcon className="h-3.5 w-3.5 transition-transform group-hover/link:translate-x-0.5" />
              </Link>
            ) : null}

            <a
              href={project.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Source code for ${project.name} on GitHub`}
              className="group/link inline-flex min-h-11 items-center gap-1.5 text-sm font-medium transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Source
              <ArrowUpRightIcon className="h-3.5 w-3.5 transition-transform group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5" />
            </a>

            {project.liveUrl && !featuredDemo ? (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Live preview of ${project.name}`}
                className="group/link inline-flex min-h-11 items-center gap-1.5 text-sm font-medium transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                Live
                <ArrowUpRightIcon className="h-3.5 w-3.5 transition-transform group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5" />
              </a>
            ) : null}
          </div>

          <p className="relative mt-4 font-mono text-[11px] text-muted">
            Updated {formatMonthYear(project.updatedAt)}
            {project.license ? (
              <>
                <span aria-hidden="true"> · </span>
                {project.license}
              </>
            ) : null}
          </p>
        </div>

        {story ? (
          <div className={`order-2 min-w-0 ${visualLayout}`}>
            {featuredDemo ? (
              <SnippetDemo
                image={story.image}
                imageAlt={story.imageAlt}
                title={title}
                destination={destination}
                destinationLabel={destinationLabel}
              />
            ) : (
              <a
                href={destination}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open ${title} at ${destinationLabel}`}
                className="project-shot group/shot block overflow-hidden rounded-sm border border-line bg-surface transition-colors hover:border-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <span className="flex h-9 items-center justify-between gap-3 border-b border-line px-4">
                  <span className="truncate font-mono text-[11px] text-muted">
                    {destinationLabel}
                  </span>
                  <ArrowUpRightIcon className="h-3.5 w-3.5 shrink-0 text-muted transition-colors group-hover/shot:text-accent" />
                </span>
                <span className="relative block bg-paper">
                  <Image
                    src={story.image}
                    alt={story.imageAlt}
                    width={1207}
                    height={952}
                    quality={90}
                    sizes="(min-width: 1024px) 58vw, calc(100vw - 2.5rem)"
                    className="shot-print block aspect-[4/3] w-full object-cover object-top transition-transform duration-500 group-hover/shot:scale-[1.02] lg:aspect-[16/10]"
                  />
                  <span aria-hidden="true" className="shot-veil" />
                </span>
              </a>
            )}
          </div>
        ) : null}
      </div>
    </article>
  );
}
