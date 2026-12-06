import { FLAME_PATH } from "@/lib/flame";
import { formatBytes, formatFullDate, formatMonthYear } from "@/lib/format";
import type { ContributionSummary, GitHubStats } from "@/lib/github";
import { formatShare, groupLanguages } from "@/lib/language-slices";

export type SvgTheme = "light" | "dark";

// The card is drawn at its display size: README images are capped by the
// content column, so a larger viewBox would only make the text smaller.
const WIDTH = 800;
const HEIGHT = 300;

// System stacks, not the site's fonts: an SVG in an <img> cannot fetch a
// webfont, so the card borrows the reader's own sans and mono.
const SANS =
  "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif";
const MONO =
  "ui-monospace, SFMono-Regular, Menlo, Consolas, 'Liberation Mono', monospace";

type Palette = {
  background: string;
  ink: string;
  muted: string;
  line: string;
  chart: string[];
  heat: string[];
};

// Mirrors --paper, --ink, --muted, --line and --chart-* in globals.css. The
// README cannot read CSS variables, so the card carries its own copy.
const PALETTES: Record<SvgTheme, Palette> = {
  light: {
    background: "#f7f5f0",
    ink: "#171512",
    muted: "#6b675e",
    line: "#d4cec0",
    chart: ["#bc3d18", "#7a5c3e", "#4f6357", "#8a7347", "#5a5650", "#837c70"],
    heat: ["#d4cec0", "#e8c7ba", "#dca28f", "#ce7459", "#bc3d18"],
  },
  dark: {
    background: "#0b0b0a",
    ink: "#f2efe8",
    muted: "#a9a49a",
    line: "#35322c",
    chart: ["#ff7a52", "#d3a273", "#9dbfae", "#c4ae7e", "#b3ada2", "#7a746a"],
    heat: ["#35322c", "#48271c", "#793d2a", "#b6593c", "#ff7a52"],
  },
};

function escapeXml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function count(value: number, singular: string, plural = `${singular}s`) {
  return `${value} ${value === 1 ? singular : plural}`;
}

function formatUpdated(iso: string) {
  const formatted = new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "UTC",
  }).format(new Date(iso));

  return `${formatted} UTC`;
}

const DONUT_X = 164;
const DONUT_Y = 153;
const DONUT_RADIUS = 72;
const DONUT_STROKE = 22;
const DONUT_GAP = 4;
const DONUT_CIRCUMFERENCE = 2 * Math.PI * DONUT_RADIUS;
// Half the gap, so the seam sits centred on twelve o'clock instead of hanging
// to one side of it.
const DONUT_ROTATION =
  -90 + (DONUT_GAP / DONUT_CIRCUMFERENCE) * 180;

// One entrance, then still. CSS runs inside an SVG loaded through <img>, so the
// README gets motion without a script; ?motion=off serves the final frame.
const MOTION_STYLE = `  <defs>
    <style type="text/css">
      @keyframes arc { from { stroke-dasharray: 0 ${DONUT_CIRCUMFERENCE.toFixed(2)}; } }
      @keyframes fade { from { opacity: 0; } }
      @keyframes rise { from { opacity: 0; transform: translateY(6px); } }
      .arc { animation: arc 800ms cubic-bezier(0.22, 1, 0.36, 1) both; }
      .fade { animation: fade 500ms ease-out both; }
      .rise { animation: rise 550ms cubic-bezier(0.22, 1, 0.36, 1) both; }
      @media (prefers-reduced-motion: reduce) {
        .arc, .fade, .rise { animation: none; }
      }
    </style>
  </defs>`;

function openCard(
  palette: Palette,
  title: string,
  description: string,
  motion: boolean,
) {
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}" role="img" aria-labelledby="card-title card-desc">`,
    `  <title id="card-title">${escapeXml(title)}</title>`,
    `  <desc id="card-desc">${escapeXml(description)}</desc>`,
    ...(motion ? [MOTION_STYLE] : []),
    `  <rect x="0.5" y="0.5" width="${WIDTH - 1}" height="${HEIGHT - 1}" fill="${palette.background}" stroke="${palette.line}" />`,
  ].join("\n");
}

function header(palette: Palette, label: string, meta: string) {
  return [
    `  <g class="fade" style="animation-delay:0.05s">`,
    `    <text x="28" y="34" font-family="${MONO}" font-size="11" letter-spacing="1.4" fill="${palette.muted}">${escapeXml(label)}</text>`,
    `    <text x="${WIDTH - 28}" y="34" text-anchor="end" font-family="${MONO}" font-size="10.5" fill="${palette.muted}">${escapeXml(meta)}</text>`,
    `    <line x1="28" y1="48" x2="${WIDTH - 28}" y2="48" stroke="${palette.line}" />`,
    `  </g>`,
  ].join("\n");
}

function footer(palette: Palette, left: string, updated: string) {
  return [
    `  <g class="fade" style="animation-delay:1s">`,
    `    <line x1="28" y1="258" x2="${WIDTH - 28}" y2="258" stroke="${palette.line}" />`,
    `    <text x="28" y="280" font-family="${MONO}" font-size="10.5" fill="${palette.muted}">${escapeXml(left)}</text>`,
    `    <text x="${WIDTH - 28}" y="280" text-anchor="end" font-family="${MONO}" font-size="10.5" fill="${palette.muted}">${escapeXml(updated)}</text>`,
    `  </g>`,
  ].join("\n");
}

export function buildLanguagesSvg(
  stats: GitHubStats,
  theme: SvgTheme,
  motion = true,
) {
  const palette = PALETTES[theme];
  const groups = groupLanguages(stats.languages);
  const updated = `${stats.stale ? "Cached" : "Updated"} ${formatUpdated(stats.fetchedAt)}`;
  const label =
    stats.languageBasis === "bytes"
      ? "LANGUAGES BY CODE VOLUME"
      : "LANGUAGES BY REPOSITORY";
  const meta = `${count(stats.languageCount, "language")} · ${count(
    stats.languageRepositories,
    "repository",
    "repositories",
  )}`;
  const description =
    groups.length > 0
      ? `Language mix: ${groups
          .map((group) => `${group.name} ${formatShare(group.share)}`)
          .join(", ")}.`
      : "No language data yet.";

  const parts = [
    openCard(palette, "Language mix", description, motion),
    header(palette, label, meta),
  ];

  if (groups.length === 0) {
    parts.push(
      `  <g class="rise" style="animation-delay:0.2s">`,
      `    <text x="${WIDTH / 2}" y="144" text-anchor="middle" font-family="${SANS}" font-size="18" fill="${palette.ink}">No language data yet.</text>`,
      `    <text x="${WIDTH / 2}" y="170" text-anchor="middle" font-family="${MONO}" font-size="11" fill="${palette.muted}">GitHub reports a repository&apos;s languages after the first push.</text>`,
      `  </g>`,
      footer(palette, "Nothing to chart yet.", updated),
      "</svg>",
    );
    return parts.join("\n");
  }

  const total = stats.languages.reduce(
    (sum, language) =>
      sum + (stats.languageBasis === "bytes" ? language.bytes : language.repositories),
    0,
  );
  const centerLabel = stats.languageBasis === "bytes" ? "CODE" : "REPOS";
  const centerValue =
    stats.languageBasis === "bytes" ? formatBytes(total) : String(total);
  const caption =
    stats.languageBasis === "bytes"
      ? "Share of code bytes."
      : "Share of public repositories by primary language.";

  const arcs: string[] = [];
  let offset = 0;

  for (const [index, group] of groups.entries()) {
    const length = group.share * DONUT_CIRCUMFERENCE;
    const dash = Math.max(length - DONUT_GAP, 0.6);
    const color = palette.chart[group.slot] ?? palette.chart[0];
    // Rotating each circle to its own start lets the dash grow from that
    // slice's seam instead of shifting the whole ring into place.
    const startAngle =
      DONUT_ROTATION + (offset / DONUT_CIRCUMFERENCE) * 360;

    arcs.push(
      `    <circle class="arc" style="animation-delay:${(0.08 + index * 0.08).toFixed(2)}s" cx="${DONUT_X}" cy="${DONUT_Y}" r="${DONUT_RADIUS}" transform="rotate(${startAngle.toFixed(2)} ${DONUT_X} ${DONUT_Y})" fill="none" stroke="${color}" stroke-width="${DONUT_STROKE}" stroke-dasharray="${dash.toFixed(2)} ${(DONUT_CIRCUMFERENCE - dash).toFixed(2)}" />`,
    );
    offset += length;
  }

  const legendTop = 64;
  const legendBottomY = 244;
  // Fill the available height until the rows reach the site's 44px tap target.
  const rowHeight = Math.min(
    45,
    Math.floor((legendBottomY - legendTop) / groups.length),
  );
  const textOffset = rowHeight / 2 + 5;
  const squareOffset = rowHeight / 2 - 5;

  const legend = groups
    .map((group, index) => {
      const top = legendTop + index * rowHeight;
      const color = palette.chart[group.slot] ?? palette.chart[0];

      return [
        `  <g class="rise" style="animation-delay:${(0.32 + index * 0.06).toFixed(2)}s">`,
        `    <line x1="300" y1="${top}" x2="${WIDTH - 28}" y2="${top}" stroke="${palette.line}" />`,
        `    <rect x="300" y="${top + squareOffset}" width="10" height="10" fill="${color}" />`,
        `    <text x="322" y="${top + textOffset}" font-family="${SANS}" font-size="15" fill="${palette.ink}">${escapeXml(group.name)}</text>`,
        `    <text x="${WIDTH - 28}" y="${top + textOffset}" text-anchor="end" font-family="${MONO}" font-size="13" fill="${palette.muted}">${escapeXml(formatShare(group.share))}</text>`,
        `  </g>`,
      ].join("\n");
    })
    .join("\n");

  const legendBottom = legendTop + groups.length * rowHeight;
  const legendBottomDelay = 0.32 + groups.length * 0.06;

  parts.push(
    arcs.join("\n"),
    `  <g class="rise" style="animation-delay:0.44s">`,
    `    <text x="${DONUT_X}" y="130" text-anchor="middle" font-family="${MONO}" font-size="10" letter-spacing="1.3" fill="${palette.muted}">${centerLabel}</text>`,
    `    <text x="${DONUT_X}" y="162" text-anchor="middle" font-family="${SANS}" font-size="28" font-weight="600" fill="${palette.ink}">${escapeXml(centerValue)}</text>`,
    `    <text x="${DONUT_X}" y="182" text-anchor="middle" font-family="${SANS}" font-size="13" fill="${palette.muted}">${count(stats.languageCount, "language")}</text>`,
    `  </g>`,
    legend,
    `  <g class="fade" style="animation-delay:${legendBottomDelay.toFixed(2)}s">`,
    `    <line x1="300" y1="${legendBottom}" x2="${WIDTH - 28}" y2="${legendBottom}" stroke="${palette.line}" />`,
    `  </g>`,
    footer(palette, caption, updated),
    "</svg>",
  );

  return parts.join("\n");
}

const HEAT_X = 465;
const HEAT_Y = 94;
const CELL = 15;
const HEAT_GAP = 4;

export function buildStreakSvg(
  activity: { streak: ContributionSummary | null; fetchedAt: string },
  theme: SvgTheme,
  motion = true,
) {
  const palette = PALETTES[theme];
  const streak = activity.streak;
  const updated = `Updated ${formatUpdated(activity.fetchedAt)}`;
  const longestRange =
    streak && streak.longestStart && streak.longestEnd
      ? streak.longestOpen
        ? `${formatFullDate(streak.longestStart)} to now`
        : streak.longestStart === streak.longestEnd
          ? formatFullDate(streak.longestStart)
          : `${formatFullDate(streak.longestStart)} to ${formatFullDate(streak.longestEnd)}`
      : null;
  const description = streak
    ? `Current streak ${count(streak.current, "day")}, longest ${count(
        streak.longest,
        "day",
      )}${longestRange ? ` (${longestRange})` : ""}, ${count(streak.activeDays30, "active day")} in the last 30, ${count(
        streak.recentActiveDays,
        "active day",
      )} in the last 14 weeks.`
    : "The public contribution graph is unavailable, so no streak is shown.";

  const parts = [
    openCard(palette, "Contribution streak", description, motion),
    header(palette, "CONTRIBUTION STREAK", "github.com/f-wafa"),
  ];

  if (!streak) {
    parts.push(
      `  <g class="rise" style="animation-delay:0.2s">`,
      `    <text x="28" y="120" font-family="${SANS}" font-size="17" fill="${palette.ink}">Contribution graph unavailable.</text>`,
      `    <text x="28" y="148" font-family="${MONO}" font-size="11" fill="${palette.muted}">GitHub did not return the public graph, so no streak</text>`,
      `    <text x="28" y="166" font-family="${MONO}" font-size="11" fill="${palette.muted}">number is shown. An estimate would be a guess.</text>`,
      `  </g>`,
      footer(palette, "No estimate shown.", updated),
      "</svg>",
    );
    return parts.join("\n");
  }

  const weeks = new Map<number, string[]>();
  streak.days.forEach((day, index) => {
    if (day.level < 0) return;

    const week = Math.floor(index / 7);
    const x = HEAT_X + week * (CELL + HEAT_GAP);
    const y = HEAT_Y + (index % 7) * (CELL + HEAT_GAP);
    const color = palette.heat[day.level] ?? palette.heat[0];
    const rect = `      <rect x="${x}" y="${y}" width="${CELL}" height="${CELL}" rx="1" fill="${color}" />`;
    const column = weeks.get(week) ?? [];
    column.push(rect);
    weeks.set(week, column);
  });

  const cells = [...weeks.entries()]
    .map(([week, column]) =>
      [
        `  <g class="fade" style="animation-delay:${(0.3 + week * 0.025).toFixed(3)}s">`,
        ...column,
        `  </g>`,
      ].join("\n"),
    )
    .join("\n");

  const legendY = 242;
  const legendLabelWidth = 26;
  const legendGap = 4;
  const legendSquaresX = HEAT_X + legendLabelWidth + legendGap;
  const legendSquaresWidth = palette.heat.length * 12 - 4;
  const legendMoreX = legendSquaresX + legendSquaresWidth + legendGap;

  const legendSquares = palette.heat.map((color, index) => {
    const x = legendSquaresX + index * 12;
    return `    <rect x="${x}" y="${legendY}" width="8" height="8" rx="1" fill="${color}" />`;
  });

  const legend = [
    `  <g class="fade" style="animation-delay:0.72s">`,
    `    <text x="${HEAT_X}" y="${legendY + 8}" font-family="${MONO}" font-size="10.5" fill="${palette.muted}">Less</text>`,
    ...legendSquares,
    `    <text x="${legendMoreX}" y="${legendY + 8}" font-family="${MONO}" font-size="10.5" fill="${palette.muted}">More</text>`,
    `  </g>`,
  ].join("\n");

  // The label and the flame hug the number instead of sitting at a fixed
  // column, so a one-digit streak does not leave a hole in the layout.
  const current = String(streak.current);
  const numberAdvance = current.length * 42;
  const flameSize = 34;
  const showFlame = streak.current > 0;
  const flameX = 28 + numberAdvance + 8;
  const labelX = showFlame
    ? flameX + flameSize + 8
    : 28 + numberAdvance + 14;
  const flame = showFlame
    ? `  <svg x="${flameX}" y="${152 - flameSize}" width="${flameSize}" height="${flameSize}" viewBox="0 0 24 24" aria-hidden="true"><path d="${FLAME_PATH}" fill="${palette.chart[0]}" fill-rule="evenodd" /></svg>`
    : null;

  parts.push(
    `  <g class="fade" style="animation-delay:0.1s">`,
    `    <text x="28" y="78" font-family="${MONO}" font-size="10.5" letter-spacing="1.3" fill="${palette.muted}">CURRENT STREAK</text>`,
    `  </g>`,
    `  <g class="rise" style="animation-delay:0.14s">`,
    `    <text x="28" y="152" font-family="${SANS}" font-size="76" font-weight="600" fill="${palette.ink}">${streak.current}</text>`,
    ...(flame ? [flame] : []),
    `    <text x="${labelX}" y="148" font-family="${SANS}" font-size="16" fill="${palette.muted}">${streak.current === 1 ? "day" : "days"} in a row</text>`,
    `  </g>`,
    `  <g class="fade" style="animation-delay:0.26s">`,
    `    <line x1="28" y1="180" x2="400" y2="180" stroke="${palette.line}" />`,
    `    <line x1="196" y1="192" x2="196" y2="244" stroke="${palette.line}" />`,
    `  </g>`,
    `  <g class="rise" style="animation-delay:0.3s">`,
    `    <text x="28" y="204" font-family="${MONO}" font-size="10.5" fill="${palette.muted}">Longest streak</text>`,
    `    <text x="28" y="232" font-family="${SANS}" font-size="20" font-weight="600" fill="${palette.ink}">${count(streak.longest, "day")}</text>`,
    ...(longestRange
      ? [
          `    <text x="28" y="250" font-family="${MONO}" font-size="10.5" fill="${palette.muted}">${escapeXml(longestRange)}</text>`,
        ]
      : []),
    `  </g>`,
    `  <g class="rise" style="animation-delay:0.36s">`,
    `    <text x="218" y="204" font-family="${MONO}" font-size="10.5" fill="${palette.muted}">Active days, 30</text>`,
    `    <text x="218" y="232" font-family="${SANS}" font-size="20" font-weight="600" fill="${palette.ink}">${streak.activeDays30}</text>`,
    `  </g>`,
    `  <g class="fade" style="animation-delay:0.28s">`,
    `    <text x="${HEAT_X}" y="78" font-family="${MONO}" font-size="10.5" letter-spacing="1.3" fill="${palette.muted}">LAST 14 WEEKS</text>`,
    `  </g>`,
    cells,
    legend,
    footer(palette, `${count(streak.activeDays, "active day")} in the last year.`, updated),
    "</svg>",
  );

  return parts.join("\n");
}

const STATS_ROWS_X = 420;
const STATS_ROWS_TOP = 64;
const STATS_ROW_HEIGHT = 37;

export function buildStatsSvg(
  stats: GitHubStats,
  activity: { streak: ContributionSummary | null },
  theme: SvgTheme,
  motion = true,
) {
  const palette = PALETTES[theme];
  const updated = `${stats.stale ? "Cached" : "Updated"} ${formatUpdated(stats.fetchedAt)}`;
  // The yearly total can be unavailable, so the card falls back to the repository
  // count and changes the label with it instead of inventing a figure.
  const total = activity.streak?.total ?? null;
  const mainValue = total ?? stats.repositories;
  const mainLabel =
    total !== null ? "CONTRIBUTIONS, LAST YEAR" : "PUBLIC REPOSITORIES";
  const mainCaption =
    total !== null ? "in the last year" : "on github.com/f-wafa";

  const rows: [string, string][] = [
    ...(total !== null
      ? ([["Public repositories", String(stats.repositories)]] as [
          string,
          string,
        ][])
      : []),
    ["Followers", String(stats.followers)],
    ["Languages", String(stats.languageCount)],
    ["Days on GitHub", String(stats.daysOnGitHub)],
    ["Last push", stats.lastPush ? formatFullDate(stats.lastPush) : "n/a"],
  ];

  const description = `GitHub stats: ${count(mainValue, total !== null ? "contribution" : "public repository", total !== null ? "contributions" : "public repositories")} ${mainCaption}, ${count(stats.stars, "star")} earned, ${count(stats.forks, "fork")}, ${count(stats.repositories, "public repository", "public repositories")}, ${count(stats.followers, "follower")}, ${count(stats.languageCount, "language")}, ${count(stats.daysOnGitHub, "day")} on GitHub.`;

  const rowParts = rows.map(([label, value], index) => {
    const top = STATS_ROWS_TOP + index * STATS_ROW_HEIGHT;

    return [
      `  <g class="rise" style="animation-delay:${(0.32 + index * 0.06).toFixed(2)}s">`,
      `    <line x1="${STATS_ROWS_X}" y1="${top}" x2="${WIDTH - 28}" y2="${top}" stroke="${palette.line}" />`,
      `    <text x="${STATS_ROWS_X}" y="${top + 23}" font-family="${SANS}" font-size="15" fill="${palette.ink}">${escapeXml(label)}</text>`,
      `    <text x="${WIDTH - 28}" y="${top + 23}" text-anchor="end" font-family="${MONO}" font-size="12.5" fill="${palette.muted}">${escapeXml(value)}</text>`,
      `  </g>`,
    ].join("\n");
  });

  const rowsBottom = STATS_ROWS_TOP + rows.length * STATS_ROW_HEIGHT;

  return [
    openCard(palette, "GitHub stats", description, motion),
    header(palette, "GITHUB STATS", "github.com/f-wafa"),
    `  <g class="fade" style="animation-delay:0.1s">`,
    `    <text x="28" y="78" font-family="${MONO}" font-size="10.5" letter-spacing="1.3" fill="${palette.muted}">${mainLabel}</text>`,
    `  </g>`,
    `  <g class="rise" style="animation-delay:0.14s">`,
    `    <text x="28" y="152" font-family="${SANS}" font-size="76" font-weight="600" style="font-variant-numeric:tabular-nums" fill="${palette.ink}">${mainValue}</text>`,
    `    <text x="28" y="180" font-family="${SANS}" font-size="14" fill="${palette.muted}">${mainCaption}</text>`,
    `  </g>`,
    `  <g class="fade" style="animation-delay:0.26s">`,
    `    <line x1="28" y1="196" x2="392" y2="196" stroke="${palette.line}" />`,
    `  </g>`,
    `  <g class="rise" style="animation-delay:0.3s">`,
    `    <text x="28" y="218" font-family="${MONO}" font-size="10.5" fill="${palette.muted}">Stars earned</text>`,
    `    <text x="28" y="242" font-family="${SANS}" font-size="20" font-weight="600" fill="${palette.ink}">${stats.stars}</text>`,
    `  </g>`,
    `  <g class="rise" style="animation-delay:0.36s">`,
    `    <text x="210" y="218" font-family="${MONO}" font-size="10.5" fill="${palette.muted}">Forks</text>`,
    `    <text x="210" y="242" font-family="${SANS}" font-size="20" font-weight="600" fill="${palette.ink}">${stats.forks}</text>`,
    `  </g>`,
    ...rowParts,
    `  <g class="fade" style="animation-delay:${(0.32 + rows.length * 0.06).toFixed(2)}s">`,
    `    <line x1="${STATS_ROWS_X}" y1="${rowsBottom}" x2="${WIDTH - 28}" y2="${rowsBottom}" stroke="${palette.line}" />`,
    `  </g>`,
    footer(palette, `Member since ${formatMonthYear(stats.memberSince)}.`, updated),
    "</svg>",
  ].join("\n");
}
