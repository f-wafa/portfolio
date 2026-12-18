const USERNAME = "f-wafa";
const USER_URL = `https://api.github.com/users/${USERNAME}`;
const REPOS_URL = `https://api.github.com/users/${USERNAME}/repos?per_page=100&sort=pushed`;

export type Project = {
  name: string;
  description: string;
  url: string;
  liveUrl: string | null;
  language: string | null;
  topics: string[];
  updatedAt: string;
  license: string | null;
};

export type ProjectList = {
  projects: Project[];
  stale: boolean;
  fetchedAt: string;
};

export type LanguageSlice = {
  name: string;
  bytes: number;
  repositories: number;
  share: number;
};

export type LanguageBasis = "bytes" | "repositories";

export type GitHubStats = {
  repositories: number;
  projectRepositories: number;
  languages: LanguageSlice[];
  languageBasis: LanguageBasis;
  languageCount: number;
  languageRepositories: number;
  followers: number;
  stars: number;
  forks: number;
  daysOnGitHub: number;
  lastPush: string | null;
  memberSince: string;
  stale: boolean;
  fetchedAt: string;
};

type GitHubUser = {
  public_repos: number;
  followers: number;
  following: number;
  created_at: string;
};

type GitHubRepo = {
  name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  topics?: string[];
  pushed_at: string;
  fork: boolean;
  archived: boolean;
  has_pages: boolean;
  license: { spdx_id: string | null } | null;
  stargazers_count: number;
  forks_count: number;
};

type Snapshot = {
  projects: Project[];
  user: Pick<GitHubUser, "public_repos" | "followers" | "following" | "created_at">;
  languages: LanguageSlice[];
  languageBasis: LanguageBasis;
  languageRepositories: number;
  stars: number;
  forks: number;
  stale: boolean;
  fetchedAt: string;
};

type RepoLanguages = {
  repo: string;
  bytes: Record<string, number>;
};

// Verified copy for the published projects. Future repositories fall back
// to the description in the GitHub API, so the list keeps updating by itself.
const REPO_COPY: Record<string, string> = {
  "code-to-snippet":
    "A browser tool that turns plain code into ready-to-use VS Code snippets. It keeps placeholders intact, copies, and downloads the file without sending code anywhere.",
  portfolio:
    "The site you are reading: design, content, and the WebGL hero all live in one repository.",
  taskvas:
    "A local task board and Figma-like canvas where AI agents write tasks and plain HTML/CSS prototypes for you to review on 127.0.0.1.",
};

// Public repos that are not portfolio work: scratch builds and inside jokes.
// The list on the site is generated from GitHub, so the exclusion lives here.
const HIDDEN_REPOS = new Set(["impress-my-teacher"]);

const FALLBACK_PROJECTS: Project[] = [
  {
    name: "taskvas",
    description: REPO_COPY.taskvas,
    url: "https://github.com/f-wafa/taskvas",
    liveUrl: null,
    language: "JavaScript",
    topics: [],
    updatedAt: "2026-12-18T07:01:00Z",
    license: "MIT",
  },
  {
    name: "code-to-snippet",
    description: REPO_COPY["code-to-snippet"],
    url: "https://github.com/f-wafa/code-to-snippet",
    liveUrl: "https://f-wafa.github.io/code-to-snippet/",
    language: "JavaScript",
    topics: [],
    updatedAt: "2026-10-29T08:17:22Z",
    license: "MIT",
  },
  {
    name: "portfolio",
    description: REPO_COPY.portfolio,
    url: "https://github.com/f-wafa/portfolio",
    liveUrl: null,
    language: "TypeScript",
    topics: [],
    updatedAt: "2026-11-14T23:33:50Z",
    license: "MIT",
  },
];

const FALLBACK_USER: Snapshot["user"] = {
  public_repos: 4,
  followers: 1,
  following: 0,
  created_at: "2026-09-28T23:36:11Z",
};

const FALLBACK_AT = "2026-12-18T00:00:00.000Z";

function pagesUrl(name: string) {
  return `https://${USERNAME}.github.io/${name}/`;
}

// GitHub homepages are free text: some owners leave out the protocol, and a
// relative URL would resolve against this site instead of theirs.
function normalizeUrl(value: string | null | undefined) {
  const url = value?.trim();
  if (!url) return null;
  if (/^https?:\/\//i.test(url)) return url;
  return `https://${url.replace(/^\/+/, "")}`;
}

function toProject(repo: GitHubRepo): Project {
  // The portfolio entry is this site: a "Live" link would reload the page the
  // visitor is already on.
  const liveUrl =
    repo.name === "portfolio"
      ? null
      : (normalizeUrl(repo.homepage) ?? (repo.has_pages ? pagesUrl(repo.name) : null));

  return {
    name: repo.name,
    description: REPO_COPY[repo.name] ?? repo.description ?? "No description yet.",
    url: repo.html_url,
    liveUrl,
    language: repo.language,
    topics: repo.topics ?? [],
    updatedAt: repo.pushed_at,
    license:
      repo.license?.spdx_id && repo.license.spdx_id !== "NOASSERTION" ? repo.license.spdx_id : null,
  };
}

function sortProjects(projects: Project[]) {
  return projects.sort((a, b) => {
    const aIsPortfolio = a.name === "portfolio";
    const bIsPortfolio = b.name === "portfolio";

    if (aIsPortfolio !== bIsPortfolio) {
      return aIsPortfolio ? -1 : 1;
    }

    return b.updatedAt.localeCompare(a.updatedAt);
  });
}

// The repos endpoint gives one primary language; the languages endpoint gives
// bytes. One failed call drops the whole measure so the chart can fall back.
async function fetchRepoLanguages(
  repos: GitHubRepo[],
  headers: HeadersInit,
): Promise<RepoLanguages[] | null> {
  const results = await Promise.all(
    repos.map(async (repo): Promise<RepoLanguages | null> => {
      try {
        const response = await fetch(
          `https://api.github.com/repos/${USERNAME}/${repo.name}/languages`,
          { headers },
        );

        if (!response.ok) return null;

        return {
          repo: repo.name,
          bytes: (await response.json()) as Record<string, number>,
        };
      } catch {
        return null;
      }
    }),
  );

  if (results.some((result) => result === null)) return null;
  return results as RepoLanguages[];
}

function buildLanguages(
  repos: { name: string; language: string | null }[],
  entries: RepoLanguages[] | null,
): Pick<Snapshot, "languages" | "languageBasis" | "languageRepositories"> {
  const bytesByName = new Map<string, { bytes: number; repos: Set<string> }>();
  const reposByName = new Map<string, number>();

  for (const repo of repos) {
    if (!repo.language) continue;
    reposByName.set(repo.language, (reposByName.get(repo.language) ?? 0) + 1);
  }

  for (const entry of entries ?? []) {
    for (const [name, bytes] of Object.entries(entry.bytes)) {
      if (bytes <= 0) continue;

      const current = bytesByName.get(name) ?? {
        bytes: 0,
        repos: new Set<string>(),
      };
      current.bytes += bytes;
      current.repos.add(entry.repo);
      bytesByName.set(name, current);
    }
  }

  const byBytes = bytesByName.size > 0;
  const total = byBytes
    ? [...bytesByName.values()].reduce((sum, item) => sum + item.bytes, 0)
    : [...reposByName.values()].reduce((sum, count) => sum + count, 0);

  const languages: LanguageSlice[] = byBytes
    ? [...bytesByName.entries()]
        .map(([name, item]) => ({
          name,
          bytes: item.bytes,
          repositories: item.repos.size,
          share: total > 0 ? item.bytes / total : 0,
        }))
        .sort((a, b) => b.bytes - a.bytes || a.name.localeCompare(b.name))
    : [...reposByName.entries()]
        .map(([name, count]) => ({
          name,
          bytes: 0,
          repositories: count,
          share: total > 0 ? count / total : 0,
        }))
        .sort((a, b) => b.repositories - a.repositories || a.name.localeCompare(b.name));

  return {
    languages,
    languageBasis: byBytes ? "bytes" : "repositories",
    languageRepositories: repos.length,
  };
}

function githubHeaders(): HeadersInit {
  const headers: HeadersInit = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  };

  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  return headers;
}

async function fetchSnapshot(): Promise<Snapshot> {
  const headers = githubHeaders();

  try {
    const [userResponse, reposResponse] = await Promise.all([
      fetch(USER_URL, { headers }),
      fetch(REPOS_URL, { headers }),
    ]);

    if (!userResponse.ok || !reposResponse.ok) {
      throw new Error(`GitHub responded with ${userResponse.status}/${reposResponse.status}`);
    }

    const user = (await userResponse.json()) as GitHubUser;
    const repos = (await reposResponse.json()) as GitHubRepo[];

    const projects = sortProjects(
      repos
        .filter(
          (repo) =>
            !repo.fork && !repo.archived && repo.name !== USERNAME && !HIDDEN_REPOS.has(repo.name),
        )
        .map(toProject),
    );

    // Language share covers every public repo, including scratch ones hidden from
    // the project list, but never forks, archives, or the profile README repo.
    const languageRepos = repos.filter(
      (repo) => !repo.fork && !repo.archived && repo.name !== USERNAME,
    );
    const languageEntries = await fetchRepoLanguages(languageRepos, headers);
    const languages = buildLanguages(languageRepos, languageEntries);
    const stars = languageRepos.reduce((sum, repo) => sum + repo.stargazers_count, 0);
    const forks = languageRepos.reduce((sum, repo) => sum + repo.forks_count, 0);

    return {
      projects,
      user: {
        public_repos: user.public_repos,
        followers: user.followers,
        following: user.following,
        created_at: user.created_at,
      },
      ...languages,
      stars,
      forks,
      stale: false,
      fetchedAt: new Date().toISOString(),
    };
  } catch {
    return {
      projects: sortProjects([...FALLBACK_PROJECTS]),
      user: FALLBACK_USER,
      ...buildLanguages(FALLBACK_PROJECTS, null),
      stars: 0,
      forks: 0,
      stale: true,
      fetchedAt: FALLBACK_AT,
    };
  }
}

export async function getProjects(): Promise<ProjectList> {
  const { projects, stale, fetchedAt } = await fetchSnapshot();
  return { projects, stale, fetchedAt };
}

export async function getGitHubStats(): Promise<GitHubStats> {
  const {
    projects,
    user,
    languages,
    languageBasis,
    languageRepositories,
    stars,
    forks,
    stale,
    fetchedAt,
  } = await fetchSnapshot();

  const lastPush = projects.reduce<string | null>(
    (latest, project) => (!latest || project.updatedAt > latest ? project.updatedAt : latest),
    null,
  );

  const elapsed = Date.parse(fetchedAt) - Date.parse(user.created_at);

  return {
    repositories: user.public_repos,
    projectRepositories: projects.length,
    languages,
    languageBasis,
    languageCount: languages.length,
    languageRepositories,
    followers: user.followers,
    stars,
    forks,
    daysOnGitHub: Math.max(1, Math.floor(elapsed / 86_400_000)),
    lastPush,
    memberSince: user.created_at,
    stale,
    fetchedAt,
  };
}

export type CommitEntry = {
  sha: string;
  shortSha: string;
  message: string;
  repo: string;
  date: string;
  url: string;
};

export type ContributionDay = {
  date: string;
  level: number;
};

export type ContributionSummary = {
  current: number;
  longest: number;
  longestStart: string | null;
  longestEnd: string | null;
  longestOpen: boolean;
  total: number | null;
  activeDays: number;
  recentActiveDays: number;
  activeDays30: number;
  days: ContributionDay[];
};

export type GitHubActivity = {
  commits: CommitEntry[];
  streak: ContributionSummary | null;
  fetchedAt: string;
};

type GitHubCommit = {
  sha: string;
  html_url: string;
  parents: { sha: string }[];
  commit: {
    message: string;
    author: { date: string } | null;
  };
};

const BROWSER_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36";

// A commit called "1.3" says nothing to a visitor, so the feed skips pure
// version messages, including typos with repeated dots.
const VERSION_BUMP = /^v?\d+(?:\.+\d+)*$/i;

const RECENT_WEEKS = 14;

function utcDay(date: Date) {
  return date.toISOString().slice(0, 10);
}

function shiftDay(day: string, amount: number) {
  const date = new Date(`${day}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + amount);
  return utcDay(date);
}

function buildRecentWeeks(levels: Map<string, number>, today: string, weeks: number) {
  const current = new Date(`${today}T00:00:00.000Z`);
  const start = new Date(current);
  start.setUTCDate(start.getUTCDate() - current.getUTCDay() - (weeks - 1) * 7);

  const days: ContributionDay[] = [];

  for (let index = 0; index < weeks * 7; index += 1) {
    const date = new Date(start);
    date.setUTCDate(start.getUTCDate() + index);
    const key = utcDay(date);

    // Days after today hold their slot so the last column keeps its shape.
    days.push({
      date: key,
      level: key > today ? -1 : (levels.get(key) ?? 0),
    });
  }

  return days;
}

// The contribution graph is HTML, not API. Only the day cells and the yearly
// total are trusted; changed markup returns null so the page drops the numbers.
function parseContributions(html: string): ContributionSummary | null {
  const cells: ContributionDay[] = [];

  for (const match of html.matchAll(/<td\b[^>]*>/g)) {
    const tag = match[0];
    const date = tag.match(/data-date="(\d{4}-\d{2}-\d{2})"/);
    const level = tag.match(/data-level="([0-4])"/);

    if (date && level) {
      cells.push({ date: date[1], level: Number(level[1]) });
    }
  }

  if (cells.length < 7) return null;

  const today = utcDay(new Date());
  const levels = new Map(cells.map((cell) => [cell.date, cell.level]));
  const activeDates = cells
    .filter((cell) => cell.level > 0 && cell.date <= today)
    .map((cell) => cell.date)
    .sort();
  const active = new Set(activeDates);

  let current = 0;
  let cursor = active.has(today) ? today : shiftDay(today, -1);

  while (active.has(cursor)) {
    current += 1;
    cursor = shiftDay(cursor, -1);
  }

  let longest = 0;
  let longestStart: string | null = null;
  let longestEnd: string | null = null;
  let run = 0;
  let runStart: string | null = null;
  let previous: string | null = null;

  for (const date of activeDates) {
    if (previous && shiftDay(previous, 1) === date) {
      run += 1;
    } else {
      run = 1;
      runStart = date;
    }
    // A later run wins a tie, so the current streak is preferred when it matches.
    if (run >= longest) {
      longest = run;
      longestStart = runStart;
      longestEnd = date;
    }
    previous = date;
  }

  const longestOpen =
    longest > 0 &&
    current === longest &&
    (longestEnd === today || longestEnd === shiftDay(today, -1));

  const total = html.match(/([0-9,]+)\s+contributions?\s+in the last year/);
  const days = buildRecentWeeks(levels, today, RECENT_WEEKS);
  const thirtyDaysAgo = shiftDay(today, -29);

  return {
    current,
    longest,
    longestStart,
    longestEnd,
    longestOpen,
    total: total ? Number(total[1].replace(/,/g, "")) : null,
    activeDays: activeDates.length,
    recentActiveDays: days.filter((day) => day.level > 0).length,
    activeDays30: days.filter((day) => day.level > 0 && day.date >= thirtyDaysAgo).length,
    days,
  };
}

async function fetchActivity(): Promise<GitHubActivity> {
  const { projects } = await fetchSnapshot();
  const headers = githubHeaders();

  const groups = await Promise.all(
    projects.slice(0, 3).map(async (project) => {
      try {
        const response = await fetch(
          `https://api.github.com/repos/${USERNAME}/${project.name}/commits?per_page=10`,
          { headers },
        );

        if (!response.ok) return [];

        const commits = (await response.json()) as GitHubCommit[];

        // Merge commits repeat what the branch already shows, so the list
        // keeps only the commits that changed something.
        return commits
          .filter((commit) => commit.parents.length <= 1)
          .map((commit) => ({
            sha: commit.sha,
            shortSha: commit.sha.slice(0, 7),
            message: commit.commit.message.split("\n")[0]?.trim() || "No message",
            repo: project.name,
            date: commit.commit.author?.date ?? "",
            url: commit.html_url,
          }))
          .filter((commit) => !VERSION_BUMP.test(commit.message));
      } catch {
        return [];
      }
    }),
  );

  const commits = groups
    .flat()
    .filter((commit) => commit.date.length > 0)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 6);

  let streak: ContributionSummary | null = null;

  try {
    const response = await fetch(`https://github.com/users/${USERNAME}/contributions`, {
      headers: {
        Accept: "text/html",
        "User-Agent": BROWSER_UA,
      },
    });

    if (response.ok) {
      streak = parseContributions(await response.text());
    }
  } catch {
    streak = null;
  }

  return { commits, streak, fetchedAt: new Date().toISOString() };
}

export async function getGitHubActivity(): Promise<GitHubActivity> {
  return fetchActivity();
}
