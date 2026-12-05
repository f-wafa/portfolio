import type { ContentBlock } from "@/content/blocks";

export type CaseStudy = {
  slug: string;
  project: string;
  kicker: string;
  title: string;
  summary: string;
  role: string;
  year: string;
  updated: string;
  stack: string[];
  source: string;
  live: string | null;
  image: string;
  imageAlt: string;
  imageCaption: string;
  blocks: ContentBlock[];
};

export const caseStudies: CaseStudy[] = [
  {
    slug: "code-to-snippet",
    project: "code-to-snippet",
    kicker: "Case study, browser tool",
    title: "Code to Snippet",
    summary:
      "A browser tool that turns plain code into a VS Code snippet file. The interesting part is not the interface. It is the round trip: the code has to come out exactly as it went in.",
    role: "Design and build",
    year: "2026",
    updated: "2026-11-30",
    stack: ["HTML", "CSS", "JavaScript", "Clipboard API", "File API"],
    source: "https://github.com/f-wafa/code-to-snippet",
    live: "https://f-wafa.github.io/code-to-snippet/",
    image: "/shots/code-to-snippet.webp",
    imageAlt:
      "Code to Snippet turning a JavaScript function into a downloadable VS Code snippet file.",
    imageCaption:
      "The whole tool runs in one tab. Pasted code is never sent to a server.",
    blocks: [
      {
        type: "paragraph",
        text: "VS Code stores snippets as JSON. The body is a string, and the editor reads that string with its own rules. Paste a function that contains a dollar sign, a backslash, or a tab, and a naive converter can change the code or produce a file the editor refuses to load.",
      },
      {
        type: "heading",
        text: "The brief",
      },
      {
        type: "paragraph",
        text: "The tool had to run in one tab, with no build step, no server, and no dependency. Paste code, choose whether placeholders are allowed, see the result, then copy or download the snippet file. The pasted code never leaves the browser.",
      },
      {
        type: "heading",
        text: "Three characters, three rules",
      },
      {
        type: "table",
        columns: ["Character", "What breaks", "What the tool does"],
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
      {
        type: "heading",
        text: "Placeholders are a mode, not a default",
      },
      {
        type: "paragraph",
        text: "A snippet can contain tab stops: $1, ${1:name}, and ${1|a,b|}. They are useful when the code is a template. They are wrong when the code is a finished function. The tool therefore treats placeholders as an option. With the option off, every dollar is literal. With it on, the syntax the user typed is preserved.",
      },
      {
        type: "paragraph",
        text: "The same logic applies to indentation. A tab that the user typed as indentation should stay a tab. A tab that is part of the snippet body has to be encoded, or the JSON is invalid. The converter has to know the difference, which is why a single global replace is not enough.",
      },
      {
        type: "heading",
        text: "What I would test next",
      },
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
        type: "paragraph",
        text: "The interface is small on purpose: one input, one output, one switch, and two actions. The escaping layer is where the work is, and it is the part that decides whether the tool is useful or just a formatter with a download button.",
      },
      {
        type: "quote",
        text: "A converter is only correct if the code that comes out is the code that went in.",
      },
    ],
  },
  {
    slug: "portfolio",
    project: "portfolio",
    kicker: "Case study, personal site",
    title: "This portfolio",
    summary:
      "One page, a CV, and a public trail. The design is editorial, but the engineering rule is simpler: the page should still work when GitHub, WebGL, or JavaScript does not.",
    role: "Design, front end, content",
    year: "2026",
    updated: "2026-11-30",
    stack: ["Next.js", "TypeScript", "React Three Fiber", "Tailwind CSS", "GitHub API"],
    source: "https://github.com/f-wafa/portfolio",
    live: null,
    image: "/shots/portfolio-hero.webp",
    imageAlt:
      "The hero section of this portfolio in the light theme, with the headline \"I build web things by feel.\" beside the wireframe lattice.",
    imageCaption:
      "The hero is decoration. It loads after the text and leaves when the browser cannot carry it.",
    blocks: [
      {
        type: "paragraph",
        text: "The site had to do three things: show the work, make the CV easy to download, and keep the learning trail public. It also had to stay fast on a school laptop and readable on a phone.",
      },
      {
        type: "heading",
        text: "The hero is allowed to leave",
      },
      {
        type: "paragraph",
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
        type: "paragraph",
        text: "The trade-off is real. three.js is the largest dependency on the site, and it draws a shape. The SVG fallback is not a degraded version of the page. It is the same composition without the animation. If the cost ever shows up in the numbers, the scene can go and the page still stands.",
      },
      {
        type: "heading",
        text: "GitHub data with an honest failure",
      },
      {
        type: "paragraph",
        text: "The project list and the numbers come from the GitHub API. The contribution graph comes from the public profile page, which is HTML, not an API. Both requests are cached for an hour, so a visit does not wait on GitHub.",
      },
      {
        type: "paragraph",
        text: "When GitHub does not answer, the page uses a dated snapshot and says so. When the contribution markup changes, the parser returns null and the streak numbers are left out. No estimate, no invented number.",
      },
      {
        type: "paragraph",
        text: "Commit messages that are only a version number are filtered out, and merge commits are skipped. The feed is supposed to show changes a visitor can understand, not the mechanics of publishing.",
      },
      {
        type: "heading",
        text: "The interface",
      },
      {
        type: "paragraph",
        text: "The palette is paper and ink with one rust accent. The headings use a serif italic for the word that carries the sentence. Labels are small and monospaced. A grain layer sits over the whole page so the paper does not read as a flat fill. The project thumbnails are printed as a halftone until the pointer reaches them.",
      },
      {
        type: "paragraph",
        text: "The theme switch grows the new palette from the button as a circle. Under reduced motion it changes immediately. Print styles drop the header, the footer, the grain, and the animation, so the CV page prints as a document.",
      },
      {
        type: "heading",
        text: "What I would change",
      },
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
];

export function getCaseStudy(project: string) {
  return caseStudies.find((study) => study.project === project);
}
