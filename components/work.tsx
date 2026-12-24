import { ProjectRow } from "@/components/project-row";
import { SectionHeading } from "@/components/section-heading";
import { projects, projectCountLabel } from "@/data/projects";
import { site } from "@/data/site";
import { getGitHubData } from "@/lib/github";

export async function Work() {
  const { stats } = await getGitHubData();
  const moreRepos = Math.max(0, stats.repos - projects.length);
  const reposLabel =
    moreRepos > 0 ? `See ${moreRepos} more on GitHub` : "All repositories on GitHub";

  return (
    <section id="work" aria-labelledby="work-title" className="border-t border-line">
      <div className="shell py-20 sm:py-28">
        <SectionHeading id="work-title" {...site.sections.work} />

        <div className="mt-12 border-b border-line">
          {projects.map((project, index) => (
            <ProjectRow key={project.slug} project={project} flipped={index % 2 === 1} />
          ))}
        </div>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <a
            href="https://github.com/f-wafa?tab=repositories"
            target="_blank"
            rel="noopener noreferrer"
            className="arrow-shift arrow-shift-diagonal inline-flex min-h-11 items-center gap-1.5 self-start text-sm font-medium transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            {reposLabel}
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
          <p className="font-mono text-[11px] text-muted">{projectCountLabel}</p>
        </div>
      </div>
    </section>
  );
}
