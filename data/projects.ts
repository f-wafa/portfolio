export type ProjectPreviewImage = {
  src: string;
  alt: string;
  width: number;
  height: number;
};

export type ProjectPreview =
  | {
      kind: "themes";
      href: string;
      hrefLabel: string;
      light: ProjectPreviewImage;
      dark: ProjectPreviewImage;
    }
  | {
      kind: "gallery";
      href: string;
      hrefLabel: string;
      primary: ProjectPreviewImage;
      alternate: ProjectPreviewImage;
    };

export type Project = {
  slug: string;
  index: string;
  title: string;
  description: string;
  detail: string;
  stack: string[];
  updated: string;
  license: string;
  repo: string;
  live: string;
  liveLabel: string;
  caseStudy: string;
  preview: ProjectPreview;
  demo?: "code-to-snippet";
};

export const projects: Project[] = [
  {
    slug: "portfolio",
    index: "00",
    title: "This Portfolio",
    description:
      "The site you are reading: design, content, and the WebGL hero all live in one repository.",
    detail:
      "The hero is decoration, so it loads after the text, pauses off-screen, and falls back to an SVG. GitHub data is cached for an hour so the page never waits on the API.",
    stack: ["TypeScript", "Next.js", "React Three Fiber", "Tailwind CSS", "GitHub API"],
    updated: "Dec 2026",
    license: "MIT",
    repo: "https://github.com/f-wafa/portfolio",
    live: "#top",
    liveLabel: "This page",
    caseStudy: "/work/portfolio",
    preview: {
      kind: "themes",
      href: "https://github.com/f-wafa/portfolio",
      hrefLabel: "Open the portfolio repository on GitHub",
      light: {
        src: "/shots/portfolio-light.webp",
        alt: "The light-theme home page of this portfolio: the headline I build web things by feel beside a drafting-grid stage panel holding the wireframe lattice, with the Now strip below.",
        width: 1440,
        height: 900,
      },
      dark: {
        src: "/shots/portfolio-dark.webp",
        alt: "The dark-theme home page of this portfolio: the headline I build web things by feel beside a dark drafting-grid stage panel holding the glowing wireframe lattice, with the Now strip below.",
        width: 1440,
        height: 900,
      },
    },
  },
  {
    slug: "code-to-snippet",
    index: "01",
    title: "Code to Snippet",
    description:
      "A browser tool that turns plain code into ready-to-use VS Code snippets. It keeps placeholders intact, copies, and downloads the file without sending code anywhere.",
    detail:
      "The hard part is escaping: $, backslashes, and real tab stops have to survive the round trip without breaking jQuery, PHP, or template literals.",
    stack: ["JavaScript", "Clipboard API", "File API", "Zero dependencies"],
    updated: "Dec 2026",
    license: "MIT",
    repo: "https://github.com/f-wafa/code-to-snippet",
    live: "https://f-wafa.github.io/code-to-snippet",
    liveLabel: "Live tool",
    caseStudy: "/work/code-to-snippet",
    preview: {
      kind: "themes",
      href: "https://f-wafa.github.io/code-to-snippet",
      hrefLabel: "Open Code to Snippet",
      light: {
        src: "/shots/code-to-snippet-light.webp",
        alt: "Code to Snippet in its light theme: the headline Plain code in. Snippet out. beside a unit specification panel, with the snippet details form and format selector below.",
        width: 1440,
        height: 900,
      },
      dark: {
        src: "/shots/code-to-snippet-dark.webp",
        alt: "Code to Snippet in its dark Titanium Deck theme: the headline Plain code in. Snippet out. beside a unit specification panel, with the snippet details form and format selector below.",
        width: 1440,
        height: 900,
      },
    },
    demo: "code-to-snippet",
  },
  {
    slug: "taskvas",
    index: "02",
    title: "Taskvas",
    description:
      "A local task board and Figma-like canvas for AI-assisted UI work. An agent writes tasks and plain HTML/CSS prototypes; you review them live on 127.0.0.1.",
    detail:
      "One npm install ships the CLI, board, canvas, and a manual-only @taskvas skill for Codex, Claude Code, OpenCode, Hermes, and Antigravity. Finished projects archive to a verified zip.",
    stack: ["Node.js", "Vanilla JavaScript", "HTML", "CSS", "npm"],
    updated: "Dec 2026",
    license: "MIT",
    repo: "https://github.com/f-wafa/taskvas",
    live: "https://www.npmjs.com/package/taskvas",
    liveLabel: "npm package",
    caseStudy: "/work/taskvas",
    preview: {
      kind: "gallery",
      href: "https://github.com/f-wafa/taskvas",
      hrefLabel: "Open the Taskvas repository on GitHub",
      primary: {
        src: "/shots/taskvas-canvas.webp",
        alt: "Taskvas canvas with live Desktop, Tablet, and Mobile prototype frames for the Mira Ceramics demo project.",
        width: 1440,
        height: 900,
      },
      alternate: {
        src: "/shots/taskvas-board.webp",
        alt: "Taskvas board for the Mira Ceramics demo project: To do, Doing, Done, and Blocked columns with task cards and prototype thumbnails.",
        width: 1440,
        height: 900,
      },
    },
  },
  {
    slug: "recall",
    index: "03",
    title: "Recall",
    description:
      "A static study tool that turns teacher spreadsheets, handouts, slides, and PDFs into one checkable study list. Every file is parsed in the browser, with an Indonesian interface from the first screen.",
    detail:
      "SheetJS, JSZip, and PDF.js are vendored, so the app has no build step, server, account, upload, OCR, or AI call. Progress is saved in localStorage per file pair, and the checklist exports as Markdown, JSON, or an A4 print sheet.",
    stack: ["JavaScript", "ES Modules", "PDF.js", "SheetJS", "localStorage"],
    updated: "Dec 2026",
    license: "MIT",
    repo: "https://github.com/f-wafa/recall",
    live: "https://f-wafa.github.io/recall/",
    liveLabel: "Live tool",
    caseStudy: "/work/recall",
    preview: {
      kind: "themes",
      href: "https://f-wafa.github.io/recall/",
      hrefLabel: "Open Recall",
      light: {
        src: "/shots/recall-light.webp",
        alt: "Recall home page in Indonesian, light theme: the headline Dari tumpukan berkas ke satu checklist belajar beside a light checklist board, with a Bahasa Indonesia tag.",
        width: 1440,
        height: 900,
      },
      dark: {
        src: "/shots/recall-dark.webp",
        alt: "Recall home page in Indonesian, dark theme: the headline Dari tumpukan berkas ke satu checklist belajar beside a dark checklist board, with a Bahasa Indonesia tag.",
        width: 1440,
        height: 900,
      },
    },
  },
];

export const projectCountLabel = `${projects.length} project repositories`;
