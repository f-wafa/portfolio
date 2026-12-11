export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://f-wafa.vercel.app").replace(
  /\/$/,
  "",
);

export const site = {
  name: "Faiz Syaiful Wafa",
  handle: "f-wafa",
  wordmark: "faiz",
  role: "Fullstack developer in training",
  location: "Indonesia",
  url: siteUrl,
  email: "faizsyaifulwafa@gmail.com",
  metaLine: ["Faiz Syaiful Wafa", "Indonesia", "Building in public"],
  description:
    "The portfolio of Faiz Syaiful Wafa, a fullstack developer in training in Indonesia. Small web tools, real repositories, and a public learning trail.",
  title: "Faiz Syaiful Wafa | Fullstack developer in training",
  hero: {
    lead: "I build web things by ",
    accent: "feel",
    tail: ".",
    subtitle:
      "A fullstack developer in training, still in school. Instinct starts the draft; DevTools and a clean console finish it.",
    primary: { label: "See the work", href: "#work" },
    secondary: { label: "Download CV", href: "/cv/faiz-syaiful-wafa-cv.pdf" },
  },
  now: {
    label: "Now",
    text: "Building small web tools after class.",
    lastPush: "Last push 10 Dec 2026",
    lastPushHref: "https://github.com/f-wafa",
  },
  nav: [
    { id: "about", index: "01", label: "About" },
    { id: "work", index: "02", label: "Work" },
    { id: "tools", index: "03", label: "Tools" },
    { id: "github", index: "04", label: "GitHub" },
    { id: "contact", index: "05", label: "Contact" },
  ],
  sections: {
    about: {
      index: "01",
      label: "About",
      titleLead: "Learning ",
      titleAccent: "out loud",
      titleTail: ".",
    },
    work: {
      index: "02",
      label: "Work",
      titleLead: "Small tools, ",
      titleAccent: "real",
      titleTail: " repositories.",
      intro:
        "School takes most of my week, so I keep projects small enough to finish. The list itself comes straight from the GitHub API and refreshes hourly.",
    },
    tools: {
      index: "03",
      label: "Tools",
      titleLead: "The ",
      titleAccent: "kit",
      titleTail: " behind the work.",
      intro:
        "Grouped by where they sit in the process. Open a name to see the case study or note behind it. Names without an entry say so.",
    },
    github: {
      index: "04",
      label: "GitHub",
      titleLead: "The ",
      titleAccent: "trail",
      titleTail: " so far.",
      intro:
        "Repositories, languages, and commits come from the GitHub REST API, revalidated hourly. Contribution totals come from the public contribution page.",
    },
    contact: {
      index: "05",
      label: "Contact",
      titleLead: "Have something worth ",
      titleAccent: "building",
      titleTail: "?",
      intro:
        "A short note is enough. Tell me what you are making, what is broken, or what you want to learn together.",
    },
  },
  footer: {
    quote:
      "Fullstack developer in training. Indonesia. Learning in public, one repository at a time.",
    copyright: "© 2026 Faiz Syaiful Wafa.",
    backToTop: "Back to top",
    source: "Source on GitHub",
  },
} as const;

export const emailDraft = {
  subject: "Hello from your portfolio",
  body: [
    "Hi Faiz,",
    "",
    "I found your portfolio and wanted to write about",
    "",
    "",
    "Thanks,",
  ].join("\n"),
};

export function mailtoHref() {
  return `mailto:${site.email}?subject=${encodeURIComponent(
    emailDraft.subject,
  )}&body=${encodeURIComponent(emailDraft.body)}`;
}

export type ContactLink = {
  label: string;
  value: string;
  href: string;
  external: boolean;
  download?: boolean;
};

export const contactLinks: ContactLink[] = [
  {
    label: "GitHub",
    value: "github.com/f-wafa",
    href: "https://github.com/f-wafa",
    external: true,
  },
  {
    label: "LinkedIn",
    value: "/faiz-syaiful-wafa",
    href: "https://www.linkedin.com/in/faiz-syaiful-wafa",
    external: true,
  },
  {
    label: "Instagram",
    value: "@izzpaiizzz",
    href: "https://instagram.com/izzpaiizzz",
    external: true,
  },
  {
    label: "TikTok",
    value: "@izzpaiizzz",
    href: "https://tiktok.com/@izzpaiizzz",
    external: true,
  },
  {
    label: "YouTube",
    value: "@izzpaiiiizzzz",
    href: "https://youtube.com/@izzpaiiiizzzz",
    external: true,
  },
  {
    label: "Buy me a coffee",
    value: "/izzpaiizzz",
    href: "https://buymeacoffee.com/izzpaiizzz",
    external: true,
  },
  {
    label: "CV PDF",
    value: "One page PDF",
    href: "/cv/faiz-syaiful-wafa-cv.pdf",
    external: false,
    download: true,
  },
  {
    label: "Notes",
    value: "The build log",
    href: "/notes",
    external: false,
  },
  {
    label: "Links",
    value: "Everything public",
    href: "/links",
    external: false,
  },
];

export const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  alternateName: site.handle,
  jobTitle: site.role,
  email: `mailto:${site.email}`,
  url: site.url,
  image: `${site.url}/opengraph-image`,
  sameAs: contactLinks
    .filter((link) => link.external && link.href.startsWith("https://"))
    .map((link) => link.href),
  address: { "@type": "PostalAddress", addressCountry: "ID" },
  knowsAbout: [
    "JavaScript",
    "TypeScript",
    "React",
    "Next.js",
    "Tailwind CSS",
    "HTML5",
    "CSS3",
    "Markdown",
    "Node.js",
    "MongoDB",
    "Git",
    "GitHub",
    "npm",
    "Figma",
    "Canva",
    "Vercel",
    "GitHub Pages",
  ],
};
