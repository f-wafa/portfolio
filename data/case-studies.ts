export type CaseBlock =
  | { type: "p" | "h2"; text: string }
  | { type: "quote"; text: string }
  | { type: "list"; items: string[] }
  | { type: "table"; head: string[]; rows: string[][] };

export type CaseStudy = {
  slug: string;
  kicker: string;
  title: string;
  summary: string;
  quote: string;
  role: string;
  year: string;
  stack: string[];
  links: { label: string; href: string; external: boolean }[];
  blocks: CaseBlock[];
};

export const caseStudies: CaseStudy[] = [
  {
    slug: "portfolio",
    kicker: "Case study, personal site",
    title: "This portfolio",
    summary:
      "One page, a CV, and a public trail. The design is editorial, but the engineering rule is simpler: the page should still work when GitHub, WebGL, or JavaScript does not.",
    quote:
      "The hero is decoration. It loads after the text and leaves when the browser cannot carry it.",
    role: "Design, front end, content",
    year: "2026",
    stack: ["Next.js", "TypeScript", "React Three Fiber", "Tailwind CSS", "GitHub API"],
    links: [
      { label: "Source", href: "https://github.com/f-wafa/portfolio", external: true },
      { label: "Live", href: "/", external: false },
    ],
    blocks: [
      {
        type: "p",
        text: "The site had to do three things: show the work, make the CV easy to download, and keep the learning trail public. It also had to stay fast on a school laptop and readable on a phone.",
      },
      { type: "h2", text: "The hero is allowed to leave" },
      {
        type: "p",
        text: "The hero is a low-poly lattice built with React Three Fiber. It loads after the text, runs only while it is on screen, and stops when the tab is hidden. The scene is decoration, so it is the first thing allowed to disappear.",
      },
      {
        type: "list",
        items: [
          "No WebGL, or reduced motion: the SVG lattice takes over.",
          "No JavaScript: the SVG is still in the HTML.",
          "Slow frame: the scene lowers its resolution instead of holding the page hostage.",
          "Off-screen or hidden tab: the render loop stops.",
        ],
      },
      {
        type: "p",
        text: "The trade-off is real. three.js is the largest dependency on the site, and it draws a shape. The SVG fallback is not a degraded version of the page. It is the same composition without the animation. If the cost ever shows up in the numbers, the scene can go and the page still stands.",
      },
      { type: "h2", text: "GitHub data with an honest failure" },
      {
        type: "p",
        text: "The project list and the numbers come from the GitHub API. The contribution graph comes from the public profile page, which is HTML, not an API. Both requests are cached for an hour, so a visit does not wait on GitHub.",
      },
      {
        type: "p",
        text: "When GitHub does not answer, the page uses a dated snapshot and says so. When the contribution markup changes, the parser returns null and the streak numbers are left out. No estimate, no invented number.",
      },
      {
        type: "p",
        text: "Commit messages that are only a version number are filtered out, and merge commits are skipped. The feed is supposed to show changes a visitor can understand, not the mechanics of publishing.",
      },
      { type: "h2", text: "The interface" },
      {
        type: "p",
        text: "The palette is paper and ink with one rust accent. The headings use a serif italic for the word that carries the sentence. Labels are small and monospaced. A grain layer sits over the whole page so the paper does not read as a flat fill. The project thumbnails are printed as a halftone until the pointer reaches them.",
      },
      {
        type: "p",
        text: "The theme switch grows the new palette from the button as a circle. Under reduced motion it changes immediately. Print styles drop the header, the footer, the grain, and the animation, so the CV page prints as a document.",
      },
      { type: "h2", text: "What I would change" },
      {
        type: "list",
        items: [
          "Add a case study for each project, starting with the escaping work in Code to Snippet.",
          "Keep a dated build log, so the trail is not only a commit feed.",
          "Move the contribution numbers to GraphQL and stop parsing HTML.",
          "Show outcomes before counts.",
        ],
      },
      {
        type: "quote",
        text: "A portfolio should be honest about what it does not know.",
      },
    ],
  },
  {
    slug: "code-to-snippet",
    kicker: "Case study, browser tool",
    title: "Code to Snippet",
    summary:
      "A browser tool that turns plain code into a VS Code snippet file. The interesting part is not the interface. It is the round trip: the code has to come out exactly as it went in.",
    quote: "The whole tool runs in one tab. Pasted code is never sent to a server.",
    role: "Design and build",
    year: "2026",
    stack: ["HTML", "CSS", "JavaScript", "Clipboard API", "File API"],
    links: [
      {
        label: "Live",
        href: "https://f-wafa.github.io/code-to-snippet",
        external: true,
      },
      { label: "Source", href: "https://github.com/f-wafa/code-to-snippet", external: true },
    ],
    blocks: [
      {
        type: "p",
        text: "VS Code stores snippets as JSON. The body is a string, and the editor reads that string with its own rules. Paste a function that contains a dollar sign, a backslash, or a tab, and a naive converter can change the code or produce a file the editor refuses to load.",
      },
      { type: "h2", text: "The brief" },
      {
        type: "p",
        text: "The tool had to run in one tab, with no build step, no server, and no dependency. Paste code, choose whether placeholders are allowed, see the result, then copy or download the snippet file. The pasted code never leaves the browser.",
      },
      { type: "h2", text: "Three characters, three rules" },
      {
        type: "table",
        head: ["Character", "What breaks", "What the tool does"],
        rows: [
          [
            "$",
            "VS Code reads it as a tab stop, so a jQuery selector or a template literal becomes a placeholder.",
            "Escape literal dollars, but keep the placeholders the user typed.",
          ],
          [
            "\\",
            "JSON starts an escape, so a regex or a path can lose a backslash or break the string.",
            "Encode it so one backslash survives the round trip.",
          ],
          [
            "Tab",
            "A raw tab is a control character in JSON.",
            "Write it as an escaped tab so the file stays valid.",
          ],
        ],
      },
      { type: "h2", text: "Placeholders are a mode, not a default" },
      {
        type: "p",
        text: "A snippet can contain tab stops: $1, ${1:name}, and ${1|a,b|}. They are useful when the code is a template. They are wrong when the code is a finished function. The tool therefore treats placeholders as an option. With the option off, every dollar is literal. With it on, the syntax the user typed is preserved.",
      },
      {
        type: "p",
        text: "The same logic applies to indentation. A tab that the user typed as indentation should stay a tab. A tab that is part of the snippet body has to be encoded, or the JSON is invalid. The converter has to know the difference, which is why a single global replace is not enough.",
      },
      { type: "h2", text: "What I would test next" },
      {
        type: "list",
        items: [
          "A jQuery block with dollars in selectors and in strings.",
          "A PHP file with variables and backslashes in namespaces.",
          "A JavaScript template literal with ${} and a regex with \\d.",
          "A file indented with tabs, pasted into a snippet that must keep the same indentation.",
        ],
      },
      {
        type: "p",
        text: "The interface is small on purpose: one input, one output, one switch, and two actions. The escaping layer is where the work is, and it is the part that decides whether the tool is useful or just a formatter with a download button.",
      },
      {
        type: "quote",
        text: "A converter is only correct if the code that comes out is the code that went in.",
      },
    ],
  },
  {
    slug: "taskvas",
    kicker: "Case study, local dev tool",
    title: "Taskvas",
    summary:
      "A local task board and prototype canvas for AI-assisted UI work. The agent writes tasks and plain HTML/CSS prototypes; I review them in the browser on 127.0.0.1.",
    quote: "A prototype is a folder. The review surface is a canvas, not a chat reply.",
    role: "Design and build",
    year: "2026",
    stack: ["Node.js", "Vanilla JavaScript", "HTML", "CSS", "npm"],
    links: [
      { label: "Source", href: "https://github.com/f-wafa/taskvas", external: true },
      { label: "npm", href: "https://www.npmjs.com/package/taskvas", external: true },
    ],
    blocks: [
      {
        type: "p",
        text: "AI agents can write a web page quickly, but reviewing the result inside a chat log is awkward. The task list, the prototype, and the decision all scroll away. Taskvas keeps those pieces in one hub on the machine: tasks on a board, prototypes as folders, and the canvas layout beside them.",
      },
      { type: "h2", text: "One skill, five agents" },
      {
        type: "p",
        text: "The workflow lives in a manual-only @taskvas skill. During a global npm install the CLI asks which agents to set up: Codex, Claude Code, Antigravity, Hermes, or OpenCode. Each one gets the same instructions for driving the CLI, and none of them edit tasks or canvas JSON by hand.",
      },
      { type: "h2", text: "The canvas is live pages at real sizes" },
      {
        type: "p",
        text: "Each prototype is a folder with index.html and, when it needs one, mobile.html. The canvas renders it live at Desktop 1440, Tablet 768, and Mobile 390, then lets the same frame be dragged, nudged, zoomed, reloaded, or opened in a tab. Positions are saved back to the hub, so a refresh returns the layout as it was left.",
      },
      {
        type: "list",
        items: [
          "Board: Todo, Doing, Done, and Blocked, with priority, tags, and prototype thumbnails.",
          "Canvas: pan, zoom, drag frames, keyboard nudges, and Interact for a live prototype.",
          "Archive: a verified zip per finished project, plus download and restore.",
          "Privacy: the server binds to 127.0.0.1 and prototypes make no external requests.",
        ],
      },
      { type: "h2", text: "What I would change" },
      {
        type: "list",
        items: [
          "Add a diff view, so a prototype change reads like a review instead of a reload.",
          "Let two prototypes be compared side by side on the canvas.",
          "Keep the hub portable enough to move between machines without setup steps.",
        ],
      },
      {
        type: "quote",
        text: "The agent does the typing. The human still decides what is done.",
      },
    ],
  },
  {
    slug: "recall",
    kicker: "Case study, offline study tool",
    title: "Recall",
    summary:
      "A static study tool that turns teacher spreadsheets, handouts, slides, and PDFs into one checkable study list. Every file is parsed on the device, with an Indonesian interface from the first screen.",
    quote: "The file never leaves the tab, and the list still has to be worth studying.",
    role: "Design and build",
    year: "2026",
    stack: ["HTML", "CSS", "JavaScript", "SheetJS", "PDF.js"],
    links: [
      { label: "Live", href: "https://f-wafa.github.io/recall/", external: true },
      { label: "Source", href: "https://github.com/f-wafa/recall", external: true },
    ],
    blocks: [
      {
        type: "p",
        text: "Exam material arrives in whatever format a teacher happened to use: an .xlsx kisi-kisi, a .docx handout, a .pptx deck, a .pdf module. Recall reads all four and normalizes them into one item model with materi, deskripsi, level, bentuk, nomor, sumber, and status, then walks through four steps: Berkas, Petakan, Belajar, and Kuis.",
      },
      { type: "h2", text: "Four formats, one checklist" },
      {
        type: "p",
        text: "Each parser follows its own rules. Spreadsheets read every sheet, guess the header row and column meanings, and let the reader remap them with a live preview. Documents turn headings and paragraphs into selectable blocks, slides use text lines and slide titles, and PDFs read numbered lines. A scanned PDF with no text layer is reported as unsupported instead of pretending to understand it.",
      },
      { type: "h2", text: "Nothing is uploaded" },
      {
        type: "p",
        text: "Recall is plain HTML, CSS, and ES modules with no build step. SheetJS, JSZip, and PDF.js are vendored, and the fonts ship with the repository, so there is no backend, account, upload, OCR, or AI call. Progress is stored in localStorage under an FNV-1a hash of the file name and size, with a restore notice and a clear warning when storage is blocked or full. Study lists export as Markdown or JSON, or print as a dedicated A4 sheet.",
      },
      {
        type: "list",
        items: [
          "Berkas: mixed-format batch import, 25 MB per file, one failed file never stops the rest.",
          "Petakan: sheet switcher, header row shift, column mapping, and topic assignment.",
          "Belajar: topic groups, search, level and source filters, progress, and a reset with confirmation.",
          "Kuis: cards reveal the description only after an answer, with Sudah paham and Ulangi nanti choices.",
        ],
      },
      { type: "h2", text: "Indonesian first" },
      {
        type: "p",
        text: "This is the first website I wrote in Indonesian first rather than translating an English draft afterwards. Labels, error messages, empty states, the quiz, and the how-it-works page share one voice, and the layout is checked against WCAG AA contrast in both light and dark themes. The interface stays out of the reader's way: warm paper tones, one accent red for action, and a checklist that looks like something worth finishing.",
      },
      {
        type: "quote",
        text: "A checklist is only useful if it leaves you with fewer things to carry, not one more place to look.",
      },
    ],
  },
];

export function getCaseStudy(slug: string) {
  return caseStudies.find((study) => study.slug === slug);
}
