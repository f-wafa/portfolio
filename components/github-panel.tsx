"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import type { ContributionDay, GitHubData } from "@/lib/github";
import { calendarWeeks } from "@/lib/github";
import { formatDate } from "@/lib/format";

type Props = {
  initial: GitHubData;
};

type CheckState = "idle" | "loading" | "error";
type Week = (ContributionDay | null)[];

function Stat({
  label,
  value,
  accent = false,
  detail,
}: {
  label: string;
  value: string | number;
  accent?: boolean;
  detail: string;
}) {
  return (
    <div className="min-w-0 bg-surface p-4 sm:p-5">
      <dt className="font-mono text-[11px] leading-relaxed text-muted">{label}</dt>
      <dd
        className={`mt-2 font-serif text-[clamp(1.9rem,3.4vw,2.75rem)] italic leading-none tracking-[-0.02em] ${
          accent ? "text-accent" : "text-ink"
        }`}
      >
        {value}
      </dd>
      <p className="mt-2 text-xs leading-relaxed text-muted">{detail}</p>
    </div>
  );
}

function SectionTitle({ title, meta }: { title: string; meta: ReactNode }) {
  return (
    <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
      <h3 className="text-sm font-medium">{title}</h3>
      <p className="font-mono text-[11px] text-muted">{meta}</p>
    </div>
  );
}

function Calendar({ weeks, label }: { weeks: Week[]; label: string }) {
  return (
    <div
      role="img"
      aria-label={label}
      className="grid grid-flow-col grid-rows-7 gap-[2px]"
      style={{ gridTemplateColumns: `repeat(${weeks.length}, minmax(0, 1fr))` }}
    >
      {weeks.flatMap((week, weekIndex) =>
        week.map((day, dayIndex) => (
          <span
            key={`${weekIndex}-${dayIndex}`}
            aria-hidden="true"
            title={
              day
                ? `${day.count} ${day.count === 1 ? "contribution" : "contributions"} on ${formatDate(day.date)}`
                : undefined
            }
            data-level={day?.level ?? 0}
            className={`contribution-cell block w-full ${day ? "" : "opacity-0"}`}
          />
        )),
      )}
    </div>
  );
}

function languageLabel(languages: GitHubData["languages"]) {
  return languages.map((language) => `${language.name} ${language.percent} percent`).join(", ");
}

export function GitHubPanel({ initial }: Props) {
  const [data, setData] = useState(initial);
  const [check, setCheck] = useState<CheckState>("idle");

  const refresh = useCallback(async () => {
    setCheck("loading");
    try {
      const response = await fetch("/api/github", { cache: "no-store" });
      if (!response.ok) throw new Error("The GitHub route did not respond.");
      const next = (await response.json()) as GitHubData;
      setData(next);
      setCheck(next.status === "live" ? "idle" : "error");
    } catch {
      setCheck("error");
    }
  }, []);

  useEffect(() => {
    if (initial.status !== "snapshot") return;
    let cancelled = false;
    async function checkSnapshot() {
      setCheck("loading");
      try {
        const response = await fetch("/api/github", { cache: "no-store" });
        if (!response.ok) throw new Error("The GitHub route did not respond.");
        const next = (await response.json()) as GitHubData;
        if (cancelled) return;
        setData(next);
        setCheck(next.status === "live" ? "idle" : "error");
      } catch {
        if (!cancelled) setCheck("error");
      }
    }
    void checkSnapshot();
    return () => {
      cancelled = true;
    };
  }, [initial.status]);

  const weeks = useMemo(() => calendarWeeks(data.calendar.cells), [data.calendar.cells]);
  const compactWeeks = useMemo(() => weeks.slice(-26), [weeks]);
  const last30 = useMemo(() => data.calendar.cells.slice(-30), [data.calendar.cells]);
  const recentActive = useMemo(
    () => data.calendar.cells.slice(-26 * 7).filter((day) => day.count > 0).length,
    [data.calendar.cells],
  );

  const updatedDate = formatDate(data.fetchedAt.slice(0, 10));
  const fallback = check === "error" || data.status === "snapshot";
  const statusLabel =
    check === "loading"
      ? "Checking GitHub"
      : fallback
        ? `Showing the ${updatedDate} snapshot`
        : `Live, updated ${updatedDate}`;
  const statusTone = check === "loading" || fallback ? "bg-muted" : "bg-accent";

  return (
    <div className="mt-10">
      <div className="overflow-hidden rounded-sm border border-line bg-surface">
        <div className="flex flex-col gap-1 border-b border-line px-4 py-2 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p className="flex items-center gap-2 font-mono text-[11px] text-muted">
            <span
              aria-hidden="true"
              className={`h-1.5 w-1.5 rounded-full ${statusTone} ${
                check === "loading" ? "animate-pulse" : ""
              }`}
            />
            {statusLabel}
          </p>
          <a
            href="https://github.com/f-wafa"
            target="_blank"
            rel="noopener noreferrer"
            className="arrow-shift arrow-shift-diagonal inline-flex min-h-11 items-center gap-1 font-mono text-[11px] text-muted transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            github.com/f-wafa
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
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>

        {fallback ? (
          <div
            role="status"
            className="flex flex-col gap-2 border-b border-line bg-paper px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6"
          >
            <p className="max-w-[70ch] text-xs leading-relaxed text-muted">
              {data.note ??
                "GitHub did not answer. The panel is showing the dated snapshot and will try again when you reload."}
            </p>
            <button
              type="button"
              onClick={refresh}
              disabled={check === "loading"}
              className="press inline-flex min-h-11 shrink-0 items-center justify-center rounded-sm border border-line px-3 font-mono text-[11px] transition-colors hover:border-ink hover:text-accent disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              {check === "loading" ? "Checking" : "Retry"}
            </button>
          </div>
        ) : null}

        <dl className="grid grid-cols-2 gap-px border-b border-line bg-line lg:grid-cols-4">
          <Stat
            label="Projects shipped"
            value={data.stats.shipped}
            detail="Repositories with a live build"
          />
          <Stat
            label="Public repositories"
            value={data.stats.repos}
            detail="On github.com/f-wafa"
          />
          <Stat
            label="Languages used"
            value={data.stats.languages}
            detail="Across the project repositories"
          />
          <Stat
            label="Contributions, one year"
            value={data.stats.contributions}
            accent
            detail="From the public contribution page"
          />
        </dl>

        <div className="grid gap-px bg-line lg:grid-cols-12">
          <div className="min-w-0 bg-surface p-4 sm:p-6 lg:col-span-7">
            <SectionTitle
              title="Contribution year"
              meta={
                <>
                  <span className="sm:hidden">Last 26 weeks</span>
                  <span className="hidden sm:inline">
                    {formatDate(data.calendar.from)} to {formatDate(data.calendar.to)}
                  </span>
                </>
              }
            />

            {data.calendar.cells.length === 0 ? (
              <p className="mt-4 text-sm leading-relaxed text-muted">
                No contribution days were returned. The rest of the panel is still usable.
              </p>
            ) : (
              <>
                <div className="mt-4 sm:hidden">
                  <Calendar
                    weeks={compactWeeks}
                    label={`Contribution calendar for the last 26 weeks. ${recentActive} active days, ${data.stats.contributions} contributions in the last year.`}
                  />
                </div>
                <div className="mt-4 hidden sm:block">
                  <Calendar
                    weeks={weeks}
                    label={`Contribution calendar from ${formatDate(data.calendar.from)} to ${formatDate(data.calendar.to)}. ${data.stats.contributions} contributions in the last year.`}
                  />
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <p className="font-mono text-[11px] text-muted">
                    <span className="sm:hidden">{recentActive} active days in 26 weeks</span>
                    <span className="hidden sm:inline">
                      {data.stats.contributions} contributions in one year
                    </span>
                  </p>
                  <div className="flex items-center gap-1.5 font-mono text-[10px] text-muted">
                    <span>Less</span>
                    {[0, 1, 2, 3, 4].map((level) => (
                      <span
                        key={level}
                        aria-hidden="true"
                        data-level={level}
                        className="contribution-cell block h-2 w-2"
                      />
                    ))}
                    <span>More</span>
                  </div>
                </div>
              </>
            )}
          </div>

          <div className="min-w-0 bg-surface p-4 sm:p-6 lg:col-span-5">
            <SectionTitle title="Streak summary" meta="Latest first" />
            <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-5">
              <div>
                <dt className="font-mono text-[11px] text-muted">Current streak</dt>
                <dd className="mt-1 font-serif text-[clamp(1.75rem,3vw,2.25rem)] italic leading-none">
                  {data.streak.current}{" "}
                  <span className="font-sans text-sm not-italic text-muted">
                    {data.streak.current === 1 ? "day" : "days"}
                  </span>
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] text-muted">Longest streak</dt>
                <dd className="mt-1 font-serif text-[clamp(1.75rem,3vw,2.25rem)] italic leading-none">
                  {data.streak.longest}{" "}
                  <span className="font-sans text-sm not-italic text-muted">days</span>
                </dd>
                <p className="mt-1 font-mono text-[10px] leading-relaxed text-muted">
                  {data.streak.longestRange}
                </p>
              </div>
              <div>
                <dt className="font-mono text-[11px] text-muted">Active, last 30 days</dt>
                <dd className="mt-1 text-lg">{data.streak.activeLast30} of 30</dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] text-muted">Active days, one year</dt>
                <dd className="mt-1 text-lg">{data.streak.activeYear}</dd>
              </div>
            </dl>

            <div
              className="mt-5 flex gap-[2px]"
              role="img"
              aria-label={`${data.streak.activeLast30} active days out of the last 30.`}
            >
              {last30.map((day) => (
                <span
                  key={day.date}
                  aria-hidden="true"
                  title={`${day.count} on ${formatDate(day.date)}`}
                  data-level={day.level}
                  className="contribution-cell block h-2 flex-1"
                />
              ))}
            </div>
            <p className="mt-2 font-mono text-[10px] text-muted">
              One square per day, most recent on the right.
            </p>
          </div>
        </div>

        <div className="grid gap-px border-t border-line bg-line lg:grid-cols-12">
          <div className="min-w-0 bg-surface p-4 sm:p-6 lg:col-span-5">
            <SectionTitle title="Language composition" meta="By bytes of code" />
            <div
              role="img"
              aria-label={`Language composition: ${languageLabel(data.languages)}.`}
              className="mt-4 flex h-2.5 w-full overflow-hidden rounded-[2px] bg-line"
            >
              {data.languages.map((language) => (
                <span
                  key={language.name}
                  aria-hidden="true"
                  style={{
                    width: `${language.percent}%`,
                    background: `var(--chart-${language.colorIndex + 1})`,
                  }}
                />
              ))}
            </div>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2">
              {data.languages.map((language) => (
                <li
                  key={language.name}
                  className="flex min-w-0 items-center justify-between gap-2 text-sm"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ background: `var(--chart-${language.colorIndex + 1})` }}
                    />
                    <span className="truncate">{language.name}</span>
                  </span>
                  <span className="shrink-0 font-mono text-[11px] tabular-nums text-muted">
                    {language.percent}%
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="min-w-0 bg-surface p-4 sm:p-6 lg:col-span-7">
            <SectionTitle title="Recent commits" meta="Merges and version tags skipped" />
            {data.commits.length === 0 ? (
              <p className="mt-4 text-sm leading-relaxed text-muted">
                No public commits were returned. Nothing is being filled in.
              </p>
            ) : (
              <ul className="mt-2 border-t border-line">
                {data.commits.map((commit) => (
                  <li key={commit.sha}>
                    <a
                      href={commit.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="arrow-shift arrow-shift-diagonal flex min-h-11 items-start justify-between gap-4 border-b border-line py-3 text-sm transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    >
                      <span className="min-w-0">
                        <span className="block leading-snug">{commit.message}</span>
                        <span className="mt-1 flex min-w-0 items-center gap-2 font-mono text-[10px] text-muted">
                          <span className="shrink-0">{commit.displayDate}</span>
                          <span aria-hidden="true">·</span>
                          <span className="truncate">{commit.repo}</span>
                        </span>
                      </span>
                      <svg
                        viewBox="0 0 16 16"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted"
                      >
                        <path d="M5 11 11 5" />
                        <path d="M6 5h5v5" />
                      </svg>
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="border-t border-line px-4 py-3 sm:px-6">
          <p className="text-xs leading-relaxed text-muted">
            Sources: GitHub REST API and the public contribution page, revalidated hourly.
            Contribution totals fall back to the dated snapshot when either source is unavailable.
          </p>
        </div>
      </div>
    </div>
  );
}
