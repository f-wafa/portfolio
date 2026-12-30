import Link from "next/link";
import { ProjectShot } from "@/components/project-shot";
import { SnippetDemo } from "@/components/snippet-demo";
import type { Project } from "@/data/projects";

type ProjectRowProps = {
  project: Project;
  flipped: boolean;
};

export function ProjectRow({ project, flipped }: ProjectRowProps) {
  const liveIsExternal = project.live.startsWith("http");
  const textColumn = flipped ? "lg:col-span-5 lg:col-start-8" : "lg:col-span-5 lg:col-start-1";
  const mediaColumn = flipped ? "lg:col-span-7 lg:col-start-1" : "lg:col-span-7 lg:col-start-6";

  return (
    <article className="border-t border-line py-10 lg:py-14">
      <div className="grid gap-8 lg:grid-cols-12 lg:items-start lg:gap-10">
        <div className={`order-1 relative min-w-0 ${textColumn} lg:row-start-1`}>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-0 top-0 hidden select-none font-serif text-5xl italic leading-none text-line lg:block"
          >
            {project.index}
          </span>
          <span
            aria-hidden="true"
            className="mb-2 block font-mono text-[11px] leading-none text-muted lg:hidden"
          >
            {project.index}
          </span>

          <h3 className="relative z-10 text-[clamp(1.75rem,3.2vw,2.5rem)] font-semibold leading-[1.05] tracking-[-0.035em]">
            <a
              href={project.repo}
              target="_blank"
              rel="noopener noreferrer"
              className="arrow-shift arrow-shift-diagonal group/title inline-flex min-h-11 items-center gap-2.5 py-px transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
            >
              {project.title}
              <svg
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="h-[0.5em] w-[0.5em] shrink-0 text-muted transition-colors group-hover/title:text-accent"
              >
                <path d="M5 11 11 5" />
                <path d="M6 5h5v5" />
              </svg>
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </h3>

          <p className="relative mt-4 max-w-[52ch] text-[0.9375rem] leading-relaxed text-muted">
            {project.description}
          </p>
          <p className="relative mt-3 max-w-[52ch] text-[0.9375rem] leading-relaxed text-muted">
            {project.detail}
          </p>

          <ul className="relative mt-5 flex flex-wrap items-center gap-2">
            {project.stack.map((item) => (
              <li
                key={item}
                className="inline-flex items-center rounded-[3px] border border-line px-2 py-1 font-mono text-[11px] text-muted"
              >
                {item}
              </li>
            ))}
          </ul>

          <div className="relative mt-7 flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link
              href={project.caseStudy}
              className="arrow-shift inline-flex min-h-11 items-center gap-1.5 text-sm font-medium transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Case study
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

            {liveIsExternal ? (
              <a
                href={project.live}
                target="_blank"
                rel="noopener noreferrer"
                className="arrow-shift arrow-shift-diagonal inline-flex min-h-11 items-center gap-1.5 text-sm font-medium transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                {project.liveLabel}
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
                  <path d="M5 11 11 5" />
                  <path d="M6 5h5v5" />
                </svg>
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            ) : (
              <a
                href={project.live}
                className="arrow-shift inline-flex min-h-11 items-center gap-1.5 text-sm font-medium transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                {project.liveLabel}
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
              </a>
            )}

            <a
              href={project.repo}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Source code for ${project.title} on GitHub`}
              className="arrow-shift arrow-shift-diagonal inline-flex min-h-11 items-center gap-1.5 text-sm font-medium transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Source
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
                <path d="M5 11 11 5" />
                <path d="M6 5h5v5" />
              </svg>
            </a>
          </div>

          <p className="relative mt-4 font-mono text-[11px] text-muted">
            Updated {project.updated}
            <span aria-hidden="true"> · </span>
            {project.license}
          </p>
        </div>

        <div className={`order-2 min-w-0 ${mediaColumn} lg:row-start-1`}>
          <ProjectShot preview={project.preview} />

          {project.demo === "code-to-snippet" ? <SnippetDemo /> : null}
        </div>
      </div>
    </article>
  );
}
