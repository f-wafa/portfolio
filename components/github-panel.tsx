"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { GitHubData } from "@/lib/github";
import { calendarWeeks } from "@/lib/github";
import { formatDate } from "@/lib/format";

type Props = {
  initial: GitHubData;
};

type CheckState = "idle" | "loading" | "error";

function Stat({
  label,
  value,
  accent = false,
  detail,
}: {
  label: string;
  value: string | number;
  accent?: boolean;
  detail?: string;
}) {
  return (
    <div className="border-t border-line px-4 py-4 first:border-t-0 sm:border-l sm:border-t-0 sm:first:border-l-0 sm:first:pl-0">
      <dt className="font-mono text-[11px] leading-relaxed text-muted">{label}</dt>
      <dd
        className={`mt-1 font-serif text-[clamp(2.25rem,4vw,3.5rem)] italic leading-none tracking-[-0.02em] ${
          accent ? "text-accent" : "text-ink"
        }`}
      >
        {value}
      </dd>
      {detail ? <p className="mt-2 text-xs leading-relaxed text-muted">{detail}</p> : null}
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
    async function check() {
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
    void check();
    return () => {
      cancelled = true;
    };
  }, [initial.status]);

  const weeks = useMemo(() => calendarWeeks(data.calendar.cells), [data.calendar.cells]);
  const fallbackDate = formatDate(data.fetchedAt.slice(0, 10));
  const liveDate = formatDate(data.fetchedAt.slice(0, 10));
  const statusLabel =
    check === "loading"
      ? "Checking GitHub"
      : data.status === "snapshot" || check === "error"
        ? `Showing the ${fallbackDate} snapshot`
        : `Live, updated ${liveDate}`;
  const statusTone =
    check === "loading"
      ? "bg-muted"
      : data.status === "snapshot" || check === "error"
        ? "bg-muted"
        : "bg-accent";
  const last30 = data.calendar.cells.slice(-30);

  return (
    <div className="mt-12">
      {check === "error" || data.status === "snapshot" ? (
        <div
          role="status"
          className="mb-4 flex flex-col gap-3 rounded-sm border border-line bg-surface p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="max-w-[62ch] text-sm leading-relaxed text-muted">
            {data.note ??
              "GitHub did not answer. The panel is showing the dated snapshot and will try again when you reload."}
          </p>
          <button
            type="button"
            onClick={refresh}
            disabled={check === "loading"}
            className="press inline-flex min-h-11 shrink-0 items-center justify-center rounded-sm border border-ink px-4 text-sm font-medium hover:bg-ink hover:text-paper disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            {check === "loading" ? "Checking" : "Retry"}
          </button>
        </div>
      ) : null}

      <div className="overflow-hidden rounded-sm border border-line bg-surface">
        <div className="flex flex-col gap-2 border-b border-line px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-2 font-mono text-[11px] text-muted">
            <span
              aria-hidden="true"
              className={`h-1.5 w-1.5 rounded-full ${statusTone} ${
                check === "loading" ? "animate-pulse" : ""
              }`}
            />
            {statusLabel}
          </p>
          <p className="font-mono text-[11px] text-muted">Revalidated hourly</p>
        </div>

        <dl className="grid sm:grid-cols-2 lg:grid-cols-4">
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

        <div className="grid gap-8 border-t border-line p-4 lg:grid-cols-12 lg:gap-10 lg:p-6">
          <div className="min-w-0 lg:col-span-5">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
              <h3 className="text-sm font-medium">Language composition</h3>
              <p className="font-mono text-[11px] text-muted">By bytes of code</p>
            </div>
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
            <ul className="mt-4 grid grid-cols-1 gap-y-2 sm:grid-cols-2 sm:gap-x-4">
              {data.languages.map((language) => (
                <li
                  key={language.name}
                  className="flex items-baseline justify-between gap-2 text-sm"
                >
                  <span className="flex min-w-0 items-baseline gap-2">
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

          <div className="min-w-0 lg:col-span-7">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
              <h3 className="text-sm font-medium">Contribution year</h3>
              <p className="font-mono text-[11px] text-muted">
                {formatDate(data.calendar.from)} to {formatDate(data.calendar.to)}
              </p>
            </div>
            {data.calendar.cells.length === 0 ? (
              <p className="mt-4 text-sm leading-relaxed text-muted">
                No contribution days were returned. The rest of the panel is still usable.
              </p>
            ) : (
              <>
                <div className="mt-4 overflow-x-auto pb-1">
                  <div
                    className="grid min-w-[560px] grid-flow-col grid-rows-7 gap-[3px]"
                    role="img"
                    aria-label={`Contribution calendar from ${formatDate(data.calendar.from)} to ${formatDate(
                      data.calendar.to,
                    )}. ${data.stats.contributions} contributions in the last year.`}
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
                          className={`contribution-cell block h-[8px] w-[8px] ${day ? "" : "opacity-0"}`}
                        />
                      )),
                    )}
                  </div>
                </div>
                <div className="mt-2 flex items-center justify-between gap-4">
                  <p className="font-mono text-[11px] text-muted">
                    {data.stats.contributions} contributions in the last year
                  </p>
                  <div className="flex items-center gap-1.5 font-mono text-[10px] text-muted">
                    <span>Less</span>
                    {[0, 1, 2, 3, 4].map((level) => (
                      <span
                        key={level}
                        aria-hidden="true"
                        data-level={level}
                        className="contribution-cell block h-[8px] w-[8px]"
                      />
                    ))}
                    <span>More</span>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        <div className="grid gap-8 border-t border-line p-4 lg:grid-cols-12 lg:gap-10 lg:p-6">
          <div className="lg:col-span-5">
            <h3 className="text-sm font-medium">Streak summary</h3>
            <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-5">
              <div>
                <dt className="font-mono text-[11px] text-muted">Current streak</dt>
                <dd className="mt-1 font-serif text-3xl italic leading-none">
                  {data.streak.current} {data.streak.current === 1 ? "day" : "days"}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] text-muted">Longest streak</dt>
                <dd className="mt-1 font-serif text-3xl italic leading-none">
                  {data.streak.longest} days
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
              className="mt-5 flex gap-[3px]"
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

          <div className="lg:col-span-7">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
              <h3 className="text-sm font-medium">Recent commits</h3>
              <p className="font-mono text-[11px] text-muted">Merges and version tags skipped</p>
            </div>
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
                      className="arrow-shift flex min-h-11 flex-col gap-1 border-b border-line py-3 text-sm transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:flex-row sm:items-baseline sm:justify-between sm:gap-4"
                    >
                      <span className="flex min-w-0 items-baseline gap-3">
                        <span className="shrink-0 font-mono text-[11px] text-muted">
                          {commit.displayDate}
                        </span>
                        <span className="min-w-0 leading-snug">{commit.message}</span>
                      </span>
                      <span className="flex shrink-0 items-center gap-1.5 font-mono text-[11px] text-muted">
                        {commit.repo}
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
                      </span>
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
