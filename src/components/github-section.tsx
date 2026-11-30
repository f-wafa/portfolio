import Link from "next/link";
import { LanguageDonut } from "@/components/github/language-donut";
import { StreakPanel } from "@/components/github/streak-panel";
import { ArrowUpRightIcon } from "@/components/icons";
import { Reveal } from "@/components/reveal";
import { SectionLabel } from "@/components/section-label";
import { SnapshotNote } from "@/components/snapshot-note";
import { formatFullDate } from "@/lib/format";
import { getGitHubActivity, getGitHubStats } from "@/lib/github";

export async function GitHubSection() {
  const [stats, activity] = await Promise.all([
    getGitHubStats(),
    getGitHubActivity(),
  ]);

  const streak = activity.streak;
  const commits = activity.commits.slice(0, 3);
  const items = [
    { label: "Projects shipped", value: String(stats.projectRepositories) },
    { label: "Public repositories", value: String(stats.repositories) },
    { label: "Languages in use", value: String(stats.languageCount) },
    {
      label: "Contributions, last year",
      value:
        streak?.total != null ? streak.total.toLocaleString("en-GB") : "n/a",
    },
  ];

  return (
    <section
      id="github"
      tabIndex={-1}
      className="border-t border-line focus:outline-none"
    >
      <div className="mx-auto max-w-[1180px] px-5 py-16 sm:px-8 sm:py-24">
        <Reveal>
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <SectionLabel index="04">GitHub</SectionLabel>
              <div className="heading-mask">
                <h2 className="heading-rise mt-5 max-w-[14ch] text-balance text-[clamp(2rem,4.6vw,3.35rem)] font-semibold leading-[1.02] tracking-[-0.04em]">
                  {"The "}
                  <em className="font-serif font-normal italic tracking-[-0.02em] text-accent">
                    trail
                  </em>
                  {" so far."}
                </h2>
              </div>
            </div>

            <div className="lg:col-span-5 lg:pb-2">
              <p className="max-w-[46ch] text-[0.9375rem] leading-relaxed text-muted">
                Counts, commits, the language mix, and the contribution graph
                come from GitHub and refresh hourly. Version-only commit
                messages are skipped.{" "}
                <Link
                  href="/notes"
                  className="underline decoration-line underline-offset-2 transition-colors hover:text-accent hover:decoration-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  The build log has the longer story.
                </Link>
              </p>
            </div>
          </div>
        </Reveal>

        {stats.stale ? (
          <Reveal delay={0.05}>
            <div className="mt-10">
              <SnapshotNote>
                GitHub did not answer, so these numbers are from{" "}
                {formatFullDate(stats.fetchedAt)}.
              </SnapshotNote>
            </div>
          </Reveal>
        ) : null}

        <Reveal delay={0.05}>
          <dl className="mt-8 grid grid-cols-2 gap-px border-y border-line bg-line sm:grid-cols-4">
            {items.map((item) => (
              <div
                key={item.label}
                className="flex flex-col bg-paper px-5 py-6 sm:px-6"
              >
                <dt className="font-mono text-[11px] leading-relaxed text-muted">
                  {item.label}
                </dt>
                <dd className="mt-auto pt-5 text-[clamp(2rem,4vw,2.5rem)] font-semibold leading-none tracking-[-0.05em] tabular-nums">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
        </Reveal>

        <Reveal delay={0.05}>
          <div className="mt-10 border-t border-line pt-8">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
              <h3 className="text-base font-medium">
                {stats.languageBasis === "bytes"
                  ? "Languages by code volume"
                  : "Languages by repository"}
              </h3>
              <p className="font-mono text-[11px] text-muted">
                {stats.languageCount}{" "}
                {stats.languageCount === 1 ? "language" : "languages"}
                <span aria-hidden="true"> · </span>
                {stats.languageRepositories}{" "}
                {stats.languageRepositories === 1
                  ? "repository"
                  : "repositories"}
              </p>
            </div>
            <p className="mt-2 max-w-[62ch] text-sm leading-relaxed text-muted">
              The mix behind the public repositories, not only the projects on
              this page.
            </p>

            <LanguageDonut
              languages={stats.languages}
              basis={stats.languageBasis}
              repositoryCount={stats.languageRepositories}
            />
          </div>
        </Reveal>

        <Reveal delay={0.05}>
          <div className="mt-10 grid gap-12 border-t border-line pt-8 lg:grid-cols-12 lg:gap-8">
            <div className="lg:col-span-7">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="font-mono text-[11px] text-muted">
                  Recent commits
                </h3>
                <span className="font-mono text-[11px] text-muted">
                  {commits.length > 0 ? `${commits.length} shown` : ""}
                </span>
              </div>

              {commits.length > 0 ? (
                <div className="mt-4">
                  {commits.map((commit) => (
                    <a
                      key={commit.sha}
                      href={commit.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group/commit block border-t border-line py-4 first:border-t-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    >
                      <span className="flex items-baseline justify-between gap-4">
                        <span className="line-clamp-2 min-w-0 text-[0.9375rem] leading-[1.5] transition-colors group-hover/commit:text-accent">
                          {commit.message}
                        </span>
                        <span className="shrink-0 font-mono text-[11px] text-muted">
                          {formatFullDate(commit.date)}
                        </span>
                      </span>
                      <span className="mt-1.5 flex flex-wrap items-center gap-x-2 font-mono text-[11px] text-muted">
                        <span>{commit.repo}</span>
                        <span aria-hidden="true">/</span>
                        <span>{commit.shortSha}</span>
                      </span>
                    </a>
                  ))}
                </div>
              ) : (
                <p className="mt-4 max-w-[42ch] text-sm leading-relaxed text-muted">
                  No commits to show right now. The repositories on GitHub are
                  still the source of truth.
                </p>
              )}
            </div>

            <div className="lg:col-span-4 lg:col-start-9">
              <StreakPanel streak={streak} />
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-4 border-t border-line pt-8 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-[58ch] text-sm leading-relaxed text-muted">
              {stats.repositories} public repositories.{" "}
              {stats.projectRepositories} are project work shown above.
            </p>

            <a
              href="https://github.com/f-wafa"
              target="_blank"
              rel="noopener noreferrer"
              className="group/link inline-flex min-h-11 shrink-0 items-center gap-1.5 text-sm font-medium transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Open github.com/f-wafa
              <ArrowUpRightIcon className="h-3.5 w-3.5 transition-transform group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5" />
            </a>
          </div>

          <p className="mt-4 font-mono text-[11px] text-muted">
            Sources: GitHub REST API, including the language breakdown, and{" "}
            <span className="whitespace-nowrap">
              github.com/f-wafa/contributions
            </span>
            . Refreshed hourly.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
