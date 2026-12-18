import { githubSnapshot } from "@/data/github-snapshot";
import { addDays, daysBetween, eachDay, formatDate } from "@/lib/format";

export type ContributionDay = {
  date: string;
  count: number;
  level: number;
};

export type GitHubLanguage = {
  name: string;
  bytes: number;
  percent: number;
  colorIndex: number;
};

export type GitHubCommit = {
  sha: string;
  message: string;
  date: string;
  displayDate: string;
  repo: string;
  url: string;
};

export type GitHubStreak = {
  current: number;
  longest: number;
  longestRange: string;
  activeLast30: number;
  activeYear: number;
};

export type GitHubStats = {
  shipped: number;
  repos: number;
  languages: number;
  contributions: number;
};

export type GitHubData = {
  status: "live" | "snapshot";
  fetchedAt: string;
  note: string | null;
  lastPush: string;
  stats: GitHubStats;
  languages: GitHubLanguage[];
  commits: GitHubCommit[];
  streak: GitHubStreak;
  calendar: {
    from: string;
    to: string;
    cells: ContributionDay[];
  };
};

const LANGUAGE_COLORS: Record<string, number> = {
  TypeScript: 0,
  CSS: 1,
  JavaScript: 2,
  HTML: 3,
  Markdown: 4,
};

const SNAPSHOT_LANGUAGES: GitHubLanguage[] = [
  { name: "TypeScript", bytes: 0, percent: 75, colorIndex: 0 },
  { name: "CSS", bytes: 0, percent: 10, colorIndex: 1 },
  { name: "JavaScript", bytes: 0, percent: 7.7, colorIndex: 2 },
  { name: "HTML", bytes: 0, percent: 7.1, colorIndex: 3 },
];

const SNAPSHOT_COMMITS: GitHubCommit[] = [
  {
    sha: "snapshot-1",
    message: "Add demo GIF and screenshots, refresh README launch copy",
    date: "2026-12-18",
    displayDate: formatDate("2026-12-18"),
    repo: "taskvas",
    url: "https://github.com/f-wafa/taskvas",
  },
  {
    sha: "snapshot-2",
    message: "Fix demo GIF LZW code-size timing",
    date: "2026-12-18",
    displayDate: formatDate("2026-12-18"),
    repo: "taskvas",
    url: "https://github.com/f-wafa/taskvas",
  },
  {
    sha: "snapshot-3",
    message: "Read the hero last-push date from GitHub data",
    date: "2026-12-15",
    displayDate: formatDate("2026-12-15"),
    repo: "portfolio",
    url: "https://github.com/f-wafa/portfolio",
  },
];

type GitHubUser = {
  public_repos: number;
};

type GitHubRepo = {
  name: string;
  fork: boolean;
  language: string | null;
  pushed_at: string | null;
};

type GitHubCommitResponse = {
  sha: string;
  html_url: string;
  commit: {
    message: string;
    author: { date: string } | null;
  };
};

function snapshotCalendar() {
  const cells: ContributionDay[] = eachDay(githubSnapshot.range.from, githubSnapshot.range.to).map(
    (date) => {
      const active = githubSnapshot.activeDays[date];
      return { date, count: active?.[0] ?? 0, level: active?.[1] ?? 0 };
    },
  );
  return cells;
}

function streakFromCalendar(cells: ContributionDay[]): GitHubStreak {
  const active = cells.filter((cell) => cell.count > 0);
  let longest = 0;
  let longestStart: string | null = null;
  let longestEnd: string | null = null;
  let run = 0;
  let runStart: string | null = null;

  for (const cell of cells) {
    if (cell.count > 0) {
      if (run === 0) runStart = cell.date;
      run += 1;
      if (run > longest) {
        longest = run;
        longestStart = runStart;
        longestEnd = cell.date;
      }
    } else {
      run = 0;
    }
  }

  const today = cells[cells.length - 1]?.date ?? githubSnapshot.range.to;
  const counts = new Map(cells.map((cell) => [cell.date, cell.count]));
  let cursor = today;
  if ((counts.get(cursor) ?? 0) === 0) cursor = addDays(cursor, -1);
  let current = 0;
  while ((counts.get(cursor) ?? 0) > 0) {
    current += 1;
    cursor = addDays(cursor, -1);
  }

  const last30From = addDays(today, -29);
  const activeLast30 = cells.filter((cell) => cell.date >= last30From && cell.count > 0).length;

  const longestRange =
    longestStart && longestEnd
      ? longest === 1
        ? formatDate(longestStart)
        : `${formatDate(longestStart)} to ${formatDate(longestEnd)}`
      : "No range yet";

  return {
    current,
    longest,
    longestRange,
    activeLast30,
    activeYear: active.length,
  };
}

function lastPushFromRepos(repos: GitHubRepo[]): string | null {
  const pushes = repos
    .filter((repo) => !repo.fork && repo.pushed_at)
    .map((repo) => repo.pushed_at as string)
    .sort();
  const latest = pushes[pushes.length - 1];
  return latest ? latest.slice(0, 10) : null;
}

function toSnapshotData(note: string | null, calendar = snapshotCalendar()): GitHubData {
  const active = calendar.filter((day) => day.count > 0);
  return {
    status: "snapshot",
    fetchedAt: githubSnapshot.fetchedAt,
    note,
    lastPush: SNAPSHOT_COMMITS[0].date,
    stats: {
      shipped: 3,
      repos: 4,
      languages: 4,
      contributions: githubSnapshot.total,
    },
    languages: SNAPSHOT_LANGUAGES,
    commits: SNAPSHOT_COMMITS,
    streak: streakFromCalendar(calendar),
    calendar: {
      from: calendar[0]?.date ?? githubSnapshot.range.from,
      to: calendar[calendar.length - 1]?.date ?? githubSnapshot.range.to,
      cells: calendar,
    },
    ...(active.length === 0 ? { note: "No contribution days returned." } : null),
  };
}

function parseContributionHtml(html: string) {
  const cellTags = html.match(/<td[^>]*class="ContributionCalendar-day"[^>]*>/g) ?? [];
  const cells: ContributionDay[] = [];

  for (const tag of cellTags) {
    const date = tag.match(/data-date="([0-9-]+)"/)?.[1];
    const id = tag.match(/id="(contribution-day-component-[0-9-]+)"/)?.[1];
    const level = Number(tag.match(/data-level="([0-9])"/)?.[1] ?? 0);
    if (!date || !id) continue;
    cells.push({ date, count: 0, level });
  }

  const tooltips = new Map<string, string>();
  const tooltipPattern =
    /<tool-tip[^>]*for="(contribution-day-component-[0-9-]+)"[^>]*>([^<]*)<\/tool-tip>/g;
  for (const match of html.matchAll(tooltipPattern)) {
    tooltips.set(match[1], match[2]);
  }

  for (const cell of cells) {
    const tag = cellTags.find((value) => value.includes(cell.date)) ?? "";
    const id = tag.match(/id="(contribution-day-component-[0-9-]+)"/)?.[1];
    const tooltip = id ? (tooltips.get(id) ?? "") : "";
    const match = tooltip.match(/^(No|\d+)\s+contributions?\s+on\s+/i);
    cell.count = match ? (match[1].toLowerCase() === "no" ? 0 : Number(match[1])) : 0;
  }

  cells.sort((a, b) => a.date.localeCompare(b.date));
  const totalMatch = html.match(/([\d,]+)\s*contributions\s+in the last year/);
  const total = totalMatch ? Number(totalMatch[1].replace(/,/g, "")) : null;

  return { cells, total };
}

function languagePercentages(bytes: Record<string, number>): GitHubLanguage[] {
  const entries = Object.entries(bytes).filter(([, value]) => value > 0);
  const total = entries.reduce((sum, [, value]) => sum + value, 0);
  if (total === 0) return SNAPSHOT_LANGUAGES;

  const withPercent = entries
    .sort((a, b) => b[1] - a[1])
    .map(([name, value]) => ({
      name,
      bytes: value,
      percent: Math.round((value / total) * 1000) / 10,
    }));

  const roundedTotal = withPercent.reduce((sum, item) => sum + item.percent, 0);
  const difference = Math.round((100 - roundedTotal) * 10) / 10;
  if (withPercent.length > 0) {
    withPercent[0].percent = Math.round((withPercent[0].percent + difference) * 10) / 10;
  }

  return withPercent.map((item) => ({
    ...item,
    colorIndex: LANGUAGE_COLORS[item.name] ?? 4,
  }));
}

function isUsefulCommit(message: string) {
  const firstLine = message.split("\n")[0].trim();
  if (!firstLine) return false;
  if (/^Merge /i.test(firstLine)) return false;
  if (/^v?\d+(\.\d+)*$/.test(firstLine)) return false;
  return true;
}

async function fetchJson<T>(url: string): Promise<T> {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "f-wafa-portfolio",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  const response = await fetch(url, {
    headers,
    next: { revalidate: 3600 },
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) {
    throw new Error(`GitHub replied ${response.status} for ${url}`);
  }
  return (await response.json()) as T;
}

async function fetchContributionsHtml() {
  const response = await fetch("https://github.com/users/f-wafa/contributions", {
    headers: {
      Accept: "text/html",
      "User-Agent": "f-wafa-portfolio",
    },
    next: { revalidate: 3600 },
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) {
    throw new Error(`GitHub contributions replied ${response.status}`);
  }
  return response.text();
}

export async function getGitHubData(): Promise<GitHubData> {
  const snapshotDate = formatDate(githubSnapshot.fetchedAt.slice(0, 10));
  const fallbackCalendar = snapshotCalendar();
  const fallback = toSnapshotData(
    `GitHub did not answer. Showing the ${snapshotDate} snapshot.`,
    fallbackCalendar,
  );

  if (process.env.GITHUB_OFFLINE === "1") {
    return toSnapshotData(
      `GitHub is offline for this check. Showing the ${snapshotDate} snapshot.`,
      fallbackCalendar,
    );
  }

  try {
    const [user, repos] = await Promise.all([
      fetchJson<GitHubUser>("https://api.github.com/users/f-wafa"),
      fetchJson<GitHubRepo[]>("https://api.github.com/users/f-wafa/repos?per_page=100"),
    ]);

    const projectRepos = repos.filter((repo) => !repo.fork && repo.name !== "f-wafa");
    const [languageResults, commitResults] = await Promise.all([
      Promise.allSettled(
        projectRepos.map((repo) =>
          fetchJson<Record<string, number>>(
            `https://api.github.com/repos/f-wafa/${repo.name}/languages`,
          ),
        ),
      ),
      Promise.allSettled(
        projectRepos.map((repo) =>
          fetchJson<GitHubCommitResponse[]>(
            `https://api.github.com/repos/f-wafa/${repo.name}/commits?per_page=10`,
          ),
        ),
      ),
    ]);

    const languageBytes: Record<string, number> = {};
    for (const result of languageResults) {
      if (result.status !== "fulfilled") continue;
      for (const [name, bytes] of Object.entries(result.value)) {
        languageBytes[name] = (languageBytes[name] ?? 0) + bytes;
      }
    }

    let calendar = fallbackCalendar;
    let contributions = githubSnapshot.total;
    let note: string | null = null;

    try {
      const html = await fetchContributionsHtml();
      const parsed = parseContributionHtml(html);
      if (parsed.cells.length > 0) {
        calendar = parsed.cells;
        contributions = parsed.total ?? parsed.cells.reduce((sum, day) => sum + day.count, 0);
      } else {
        note = "The contribution graph markup changed. Streak numbers use the dated snapshot.";
      }
    } catch {
      note = "The contribution page did not answer. Streak numbers use the dated snapshot.";
    }

    const distinctLanguages = new Set(
      projectRepos.map((repo) => repo.language).filter((value): value is string => Boolean(value)),
    );

    const recentCommits = commitResults
      .flatMap((result, index) => {
        if (result.status !== "fulfilled") return [];
        const repo = projectRepos[index].name;
        return result.value
          .filter((commit) => isUsefulCommit(commit.commit.message))
          .map((commit) => {
            const rawDate = commit.commit.author?.date ?? new Date().toISOString();
            return {
              rawDate,
              sha: commit.sha.slice(0, 7),
              message: commit.commit.message.split("\n")[0].trim(),
              date: rawDate.slice(0, 10),
              displayDate: formatDate(rawDate.slice(0, 10)),
              repo,
              url: commit.html_url,
            };
          });
      })
      .sort((a, b) => b.rawDate.localeCompare(a.rawDate))
      .slice(0, 3)
      .map(({ sha, message, date, displayDate, repo, url }) => ({
        sha,
        message,
        date,
        displayDate,
        repo,
        url,
      }));

    const languageNames = Object.keys(languageBytes);

    return {
      status: "live",
      fetchedAt: new Date().toISOString(),
      note,
      lastPush: lastPushFromRepos(repos) ?? SNAPSHOT_COMMITS[0].date,
      stats: {
        shipped: projectRepos.length,
        repos: user.public_repos,
        languages: languageNames.length > 0 ? languageNames.length : distinctLanguages.size,
        contributions,
      },
      languages:
        Object.keys(languageBytes).length > 0
          ? languagePercentages(languageBytes)
          : SNAPSHOT_LANGUAGES,
      commits: recentCommits.length > 0 ? recentCommits : SNAPSHOT_COMMITS,
      streak: streakFromCalendar(calendar),
      calendar: {
        from: calendar[0]?.date ?? githubSnapshot.range.from,
        to: calendar[calendar.length - 1]?.date ?? githubSnapshot.range.to,
        cells: calendar,
      },
    };
  } catch {
    return fallback;
  }
}

export function calendarWeeks(cells: ContributionDay[]) {
  if (cells.length === 0) return [] as (ContributionDay | null)[][];
  const firstDate = cells[0].date;
  const leading = new Date(`${firstDate}T00:00:00Z`).getUTCDay();
  const padded: (ContributionDay | null)[] = [
    ...Array.from({ length: leading }, () => null),
    ...cells,
  ];
  while (padded.length % 7 !== 0) padded.push(null);

  const weeks: (ContributionDay | null)[][] = [];
  for (let index = 0; index < padded.length; index += 7) {
    weeks.push(padded.slice(index, index + 7));
  }
  return weeks;
}

export function calendarSpan(cells: ContributionDay[]) {
  if (cells.length === 0) return 0;
  return daysBetween(cells[0].date, cells[cells.length - 1].date) + 1;
}
