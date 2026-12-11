export type NoteBlock =
  | { type: "p" | "h2" | "h3"; text: string }
  | { type: "quote"; text: string }
  | { type: "list"; items: string[] };

export type Note = {
  slug: string;
  date: string;
  displayDate: string;
  project: "portfolio" | "code-to-snippet";
  projectLabel: string;
  title: string;
  summary: string;
  blocks: NoteBlock[];
  next: string;
};

export const notes: Note[] = [
  {
    slug: "one-range-two-cards",
    date: "2026-12-08",
    displayDate: "8 Dec 2026",
    project: "portfolio",
    projectLabel: "portfolio",
    title: "One range, two cards",
    summary:
      "The streak range was written twice, in the panel and in the README card. One function writes it now, and it treats a running streak as a range with no end date.",
    blocks: [
      {
        type: "p",
        text: "The longest streak prints a date range under the number. The README card prints the same range inside its SVG. Both read the same hourly summary, but each had its own copy of the words, down to the order of the checks.",
      },
      { type: "h2", text: "A running streak has no end date" },
      {
        type: "p",
        text: 'When the run is still going, the range ends with "to now" rather than the last active day. A card can be an hour old, and a date printed for a streak that is still moving reads as a stop. The words should stay true for as long as the card is cached.',
      },
      {
        type: "p",
        text: "A run that never reached a second day collapses to one date, and a missing range returns null, so neither view prints half a sentence while the graph is unavailable.",
      },
      { type: "quote", text: "Two views of one number should not need two sentences." },
    ],
    next: "share the rest of the streak markup, not only the range, so the panel and the card cannot drift apart in layout either.",
  },
  {
    slug: "the-card-i-serve-myself",
    date: "2026-12-05",
    displayDate: "5 Dec 2026",
    project: "portfolio",
    projectLabel: "portfolio",
    title: "The card I serve myself",
    summary:
      "The stats card in the README is drawn by this site. Three SVG routes, one palette, and a cache header that fights GitHub's proxy.",
    blocks: [
      {
        type: "p",
        text: "Most README stats cards come from someone else's server. Mine comes from this one: three routes under /readme that read the same cached GitHub data as the home page and return an SVG.",
      },
      { type: "h2", text: "Three routes, one shape" },
      {
        type: "p",
        text: "Stats, languages, and streak each have a route. All three accept theme=dark and motion=off, and all three draw at 800 by 300. That is the size the card is displayed at, so the viewBox is not scaled down and the text stays readable.",
      },
      {
        type: "p",
        text: "The card cannot use the site's fonts or tokens. An SVG inside an img element cannot fetch a webfont and cannot read a CSS variable, so the palette is copied into the renderer and the text falls back to the reader's system sans and mono.",
      },
      { type: "h2", text: "The cache is two caches" },
      {
        type: "p",
        text: "GitHub calls stay behind the hourly cache, so a busy README does not spend the API limit. The response itself sets no-store and must-revalidate, because GitHub's camo proxy follows the origin headers and will happily serve a day-old copy of the card otherwise.",
      },
      {
        type: "p",
        text: "That combination is the trade-off. Every view of the README can reach this origin, but the expensive part, the GitHub request, still runs once an hour.",
      },
      { type: "quote", text: "A card you host is a card you can fix." },
    ],
    next: "share one renderer between the card and the GitHub section, so the two cannot drift apart.",
  },
  {
    slug: "the-theme-switch-is-a-circle",
    date: "2026-11-30",
    displayDate: "30 Nov 2026",
    project: "portfolio",
    projectLabel: "portfolio",
    title: "The theme switch is a circle",
    summary:
      "A view transition that grows the new palette from the button, and what happens when motion is not welcome.",
    blocks: [
      {
        type: "p",
        text: "The theme toggle writes the button's center and the distance to the farthest corner into CSS variables, then starts a view transition. The new palette is clipped to a circle that grows from the button.",
      },
      {
        type: "p",
        text: "The old page stays underneath. The new page is clipped, not faded, so the switch reads as paint spreading from the control the visitor pressed. The radius is recalculated if the viewport changes during the reveal, which matters on mobile where the URL bar moves.",
      },
      { type: "h2", text: "The reduced motion path" },
      {
        type: "p",
        text: "Under prefers-reduced-motion: reduce, the animation is removed and the clip path is cleared. The theme still changes, just without the circle. Browsers without startViewTransition take the same path.",
      },
      { type: "h2", text: "Why not a crossfade" },
      {
        type: "p",
        text: "A crossfade hides the relationship between the control and the result. The circle makes the cause visible. It also gives the switch a direction: the palette comes from where you clicked.",
      },
      {
        type: "quote",
        text: "A transition should explain what changed, not just cover the change.",
      },
    ],
    next: "test the circle on a narrow screen and on a zoomed page, where the radius calculation has more room to be wrong.",
  },
  {
    slug: "a-hero-that-knows-when-to-stop",
    date: "2026-11-14",
    displayDate: "14 Nov 2026",
    project: "portfolio",
    projectLabel: "portfolio",
    title: "A hero that knows when to stop",
    summary:
      "The WebGL lattice is decoration. It should never be the reason the page is slow, blank, or moving when someone asked it not to.",
    blocks: [
      {
        type: "p",
        text: "The hero is a small low-poly lattice with an orbit ring. It is built with React Three Fiber, loaded after the text, and never blocks the first paint.",
      },
      { type: "h2", text: "The fallback ladder" },
      {
        type: "list",
        items: [
          "WebGL and motion allowed: the scene runs.",
          "No WebGL, or prefers-reduced-motion: the SVG lattice takes over.",
          "No JavaScript: the SVG is still in the HTML.",
        ],
      },
      {
        type: "p",
        text: "The scene pauses when it is off-screen or the tab is hidden, and it lowers its resolution when frames get expensive. Pointer influence only runs on a fine pointer, so a touch screen does not get a scene that reacts to nothing.",
      },
      { type: "h2", text: "What it costs" },
      {
        type: "p",
        text: "three.js is the largest dependency on the site, and it only draws decoration. That is a real trade-off. The scene is optional, lazy, and replaceable by the SVG. If the cost ever shows up in the numbers, the SVG can stay and the scene can go.",
      },
      {
        type: "quote",
        text: "Decoration should be the first thing to go when the page is in trouble.",
      },
    ],
    next: "measure the production chunk, not the dev bundle, and keep the fallback path tested after every change to the scene.",
  },
  {
    slug: "the-three-characters-that-break-a-snippet",
    date: "2026-10-29",
    displayDate: "29 Oct 2026",
    project: "code-to-snippet",
    projectLabel: "code-to-snippet",
    title: "The three characters that break a snippet",
    summary:
      "A VS Code snippet is JSON pretending to be code. Three characters decide whether the round trip survives.",
    blocks: [
      {
        type: "p",
        text: "A snippet file stores the body as a JSON string. The editor then reads that string with its own rules. The converter sits between the two, and three characters cause most of the trouble.",
      },
      { type: "h2", text: "1. The dollar sign" },
      {
        type: "p",
        text: "A dollar sign is the placeholder syntax. In a jQuery selector or a template literal it is just part of the code. In a snippet it can become a tab stop. The tool cannot escape every dollar and also support placeholders, so placeholders are an option. With the option off, every dollar is literal. With it on, the syntax the user typed is kept.",
      },
      { type: "h2", text: "2. The backslash" },
      {
        type: "p",
        text: "JSON uses the backslash to start an escape. A regex like \\d, a PHP namespace, or a Windows path can lose that character or produce a file that will not parse. One backslash in the code has to remain one backslash in the body.",
      },
      { type: "h2", text: "3. The tab" },
      {
        type: "p",
        text: "A raw tab is a control character, and JSON strings cannot contain it. It has to be written as an escape. That is fine for a tab that is part of the body, but it is not fine for indentation the user wants to keep. The converter has to treat the two cases differently.",
      },
      {
        type: "p",
        text: "The lesson is that a snippet converter is not a text formatter. It is a small encoder with a mode, and the mode has to be visible to the person using it.",
      },
      {
        type: "quote",
        text: "The snippet is only useful if the code that comes out is the code that went in.",
      },
    ],
    next: "a corpus of real files, with a test that compares the input and the decoded output. jQuery, PHP, and template literals first.",
  },
];

export function getNote(slug: string) {
  return notes.find((note) => note.slug === slug);
}
