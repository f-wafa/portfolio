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
  image: {
    src: string;
    alt: string;
    width: number;
    height: number;
    href: string;
    hrefLabel: string;
  };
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
    image: {
      src: "/shots/portfolio-hero.webp",
      alt: "The hero section of this portfolio in the light theme, with the headline I build web things by feel beside the wireframe lattice.",
      width: 1207,
      height: 952,
      href: "https://github.com/f-wafa/portfolio",
      hrefLabel: "Open the portfolio repository on GitHub",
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
    updated: "Oct 2026",
    license: "MIT",
    repo: "https://github.com/f-wafa/code-to-snippet",
    live: "https://f-wafa.github.io/code-to-snippet",
    liveLabel: "Live tool",
    caseStudy: "/work/code-to-snippet",
    image: {
      src: "/shots/code-to-snippet.webp",
      alt: "Code to Snippet turning a JavaScript function into a downloadable VS Code snippet file.",
      width: 1207,
      height: 952,
      href: "https://f-wafa.github.io/code-to-snippet",
      hrefLabel: "Open Code to Snippet",
    },
    demo: "code-to-snippet",
  },
];

export const projectCountLabel = `${projects.length} project repositories`;
