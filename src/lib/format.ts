export function formatMonthYear(iso: string) {
  return new Intl.DateTimeFormat("en-GB", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(iso));
}

export function formatFullDate(iso: string) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(iso));
}

// A run that is still going reads "to now" rather than an end date that would
// be wrong the next day. A run that never spanned two days collapses to a date.
// Returning null keeps both callers from printing half a range.
export function formatDateRange(
  start: string | null,
  end: string | null,
  open = false,
) {
  if (!start || !end) return null;
  if (open) return `${formatFullDate(start)} to now`;
  if (start === end) return formatFullDate(start);
  return `${formatFullDate(start)} to ${formatFullDate(end)}`;
}

// GitHub counts language bytes with base 1024. One decimal only below 10 so
// the chart's center reads as a figure, not a measurement.
export function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;

  const units = ["KB", "MB", "GB"] as const;
  let value = bytes / 1024;
  let unit = 0;

  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }

  return `${value >= 10 ? Math.round(value) : value.toFixed(1)} ${units[unit]}`;
}
