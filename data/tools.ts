export type ToolEntry = {
  title: string;
  href: string;
  kind: "Case study" | "Note";
};

export type Tool = {
  name: string;
  entries: ToolEntry[];
};

export type ToolGroup = {
  title: string;
  tools: Tool[];
};

const portfolioCase: ToolEntry = {
  title: "This portfolio",
  href: "/work/portfolio",
  kind: "Case study",
};

const snippetCase: ToolEntry = {
  title: "Code to Snippet",
  href: "/work/code-to-snippet",
  kind: "Case study",
};

const taskvasCase: ToolEntry = {
  title: "Taskvas",
  href: "/work/taskvas",
  kind: "Case study",
};

const recallCase: ToolEntry = {
  title: "Recall",
  href: "/work/recall",
  kind: "Case study",
};

const notes = {
  snippet: {
    title: "The three characters that break a snippet",
    href: "/notes/the-three-characters-that-break-a-snippet",
    kind: "Note",
  },
  range: {
    title: "One range, two cards",
    href: "/notes/one-range-two-cards",
    kind: "Note",
  },
  card: {
    title: "The card I serve myself",
    href: "/notes/the-card-i-serve-myself",
    kind: "Note",
  },
  theme: {
    title: "The theme switch is a circle",
    href: "/notes/the-theme-switch-is-a-circle",
    kind: "Note",
  },
  hero: {
    title: "A hero that knows when to stop",
    href: "/notes/a-hero-that-knows-when-to-stop",
    kind: "Note",
  },
} as const;

const portfolioNotes: ToolEntry[] = [
  portfolioCase,
  notes.range,
  notes.card,
  notes.theme,
  notes.hero,
];

export const toolGroups: ToolGroup[] = [
  {
    title: "Languages and frontend",
    tools: [
      { name: "JavaScript", entries: [snippetCase, notes.snippet, taskvasCase, recallCase] },
      { name: "TypeScript", entries: portfolioNotes },
      { name: "React", entries: portfolioNotes },
      { name: "Next.js", entries: portfolioNotes },
      { name: "Tailwind CSS", entries: portfolioNotes },
      { name: "HTML", entries: [snippetCase, notes.snippet, taskvasCase, recallCase] },
      { name: "CSS", entries: [portfolioCase, snippetCase, notes.theme, taskvasCase, recallCase] },
      { name: "Markdown", entries: [] },
    ],
  },
  {
    title: "Backend and tools",
    tools: [
      { name: "Node.js", entries: [taskvasCase] },
      { name: "MongoDB", entries: [] },
      { name: "Git", entries: [] },
      {
        name: "GitHub",
        entries: [portfolioCase, snippetCase, notes.range, notes.card, notes.hero],
      },
      { name: "npm", entries: [taskvasCase] },
    ],
  },
  {
    title: "Design and hosting",
    tools: [
      { name: "Figma", entries: [] },
      { name: "Canva", entries: [] },
      { name: "Vercel", entries: [] },
      { name: "GitHub Pages", entries: [recallCase] },
    ],
  },
];

export const toolCount = toolGroups.reduce((total, group) => total + group.tools.length, 0);

export const toolWithEntryCount = toolGroups.reduce(
  (total, group) => total + group.tools.filter((tool) => tool.entries.length > 0).length,
  0,
);

export const entryCount = toolGroups.reduce(
  (total, group) =>
    total + group.tools.reduce((groupTotal, tool) => groupTotal + tool.entries.length, 0),
  0,
);
