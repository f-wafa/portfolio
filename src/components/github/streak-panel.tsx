import { FLAME_PATH } from "@/lib/flame";
import { formatFullDate } from "@/lib/format";
import type { ContributionSummary } from "@/lib/github";

const LEVEL_CLASS = [
  "bg-line",
  "bg-accent/25",
  "bg-accent/45",
  "bg-accent/70",
  "bg-accent",
] as const;

function dayClass(level: number) {
  if (level < 0) return "opacity-0";
  return LEVEL_CLASS[level] ?? LEVEL_CLASS[0];
}

export function StreakPanel({ streak }: { streak: ContributionSummary | null }) {
  if (!streak) {
    return (
      <div>
        <h3 className="font-mono text-[11px] text-muted">Contribution streak</h3>
        <p className="mt-4 max-w-[34ch] text-sm leading-relaxed text-muted">
          The public contribution graph is not available right now. No streak
          number is shown rather than an estimate.
        </p>
      </div>
    );
  }

  const longestRange =
    streak.longestStart && streak.longestEnd
      ? streak.longestOpen
        ? `${formatFullDate(streak.longestStart)} to now`
        : streak.longestStart === streak.longestEnd
          ? formatFullDate(streak.longestStart)
          : `${formatFullDate(streak.longestStart)} to ${formatFullDate(streak.longestEnd)}`
      : null;

  return (
    <div>
      <h3 className="font-mono text-[11px] text-muted">Contribution streak</h3>

      <p className="mt-4 flex items-end gap-2">
        <span className="text-[clamp(2.5rem,5vw,3.5rem)] font-semibold leading-none tracking-[-0.05em] tabular-nums">
          {streak.current}
        </span>
        {streak.current > 0 ? (
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            className="mb-1 h-6 w-6 shrink-0 text-accent sm:h-7 sm:w-7"
          >
            <path d={FLAME_PATH} fill="currentColor" fillRule="evenodd" />
          </svg>
        ) : null}
        <span className="pb-1.5 text-sm leading-snug text-muted">
          {streak.current === 1 ? "day" : "days"} in a row
        </span>
      </p>

      <dl className="mt-6 grid grid-cols-2 gap-px border-y border-line bg-line">
        <div className="bg-paper py-4 pr-4">
          <dt className="font-mono text-[11px] leading-relaxed text-muted">
            Longest streak
          </dt>
          <dd className="mt-1.5 text-lg font-medium tabular-nums">
            {streak.longest} {streak.longest === 1 ? "day" : "days"}
          </dd>
          {longestRange ? (
            <p className="mt-1 font-mono text-[10.5px] leading-relaxed text-muted">
              {longestRange}
            </p>
          ) : null}
        </div>
        <div className="bg-paper py-4 pl-4">
          <dt className="font-mono text-[11px] leading-relaxed text-muted">
            Active days, 30
          </dt>
          <dd className="mt-1.5 text-lg font-medium tabular-nums">
            {streak.activeDays30}
          </dd>
        </div>
      </dl>

      <div
        role="img"
        aria-label={`Contribution activity over the last 14 weeks: ${
          streak.recentActiveDays
        } active ${streak.recentActiveDays === 1 ? "day" : "days"}.`}
        className="mt-6 grid w-max grid-flow-col grid-rows-[repeat(7,11px)] gap-[3px]"
      >
        {streak.days.map((day) => (
          <span
            key={day.date}
            aria-hidden="true"
            className={`h-[11px] w-[11px] rounded-[1px] ${dayClass(day.level)}`}
          />
        ))}
      </div>

      <div className="mt-3 flex items-center gap-1.5 font-mono text-[11px] text-muted">
        <span>Less</span>
        {LEVEL_CLASS.map((levelClass, index) => (
          <span
            key={index}
            aria-hidden="true"
            className={`h-[9px] w-[9px] rounded-[1px] ${levelClass}`}
          />
        ))}
        <span>More</span>
      </div>

      <p className="mt-4 font-mono text-[11px] leading-relaxed text-muted">
        {streak.activeDays.toLocaleString("en-GB")} active{" "}
        {streak.activeDays === 1 ? "day" : "days"} in the last year.
      </p>
    </div>
  );
}
