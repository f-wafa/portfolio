![Built with AI assistance](https://img.shields.io/badge/%F0%9F%A4%96-Built%20with%20AI%20assistance-121214?style=flat-square&labelColor=f0a03c)

# Faiz Syaiful Wafa, portfolio

The personal portfolio of Faiz Syaiful Wafa (`f-wafa`), live at
[f-wafa.vercel.app](https://f-wafa.vercel.app). The page is a five-part index of the work: About,
Work, Tools, GitHub, and Contact. Four public projects — this portfolio, Code to Snippet,
Taskvas, and Recall — have rows and case studies. Light and dark themes share one token set; the hero diagram,
project screenshots, notes, and CV are the owner's real assets.

## Stack

| Layer      | Choice                                                      |
| ---------- | ----------------------------------------------------------- |
| Framework  | Next.js 16.5 App Router, React 19.3, TypeScript 5.9         |
| Styling    | Tailwind CSS 4.3 with CSS variable themes                   |
| Hero       | Static SVG baseline plus a lazy React Three Fiber 9 scene   |
| Data       | Typed modules in `data/`, GitHub REST and contribution HTML |
| QA         | ESLint 9, Prettier 3, Playwright Core, Edge                 |
| Deployment | Vercel, hourly revalidation for GitHub data                 |

## Commands

```bash
npm install
npm run dev        # local development at http://localhost:3000
npm run check      # typecheck, lint, and format check
npm run build      # production build
npm run start      # serve the production build
```

For the browser checks, start the production server on port 3100 and run:

```bash
npm run start -- --port 3100
node scripts/ui-check.mjs
node scripts/capture.mjs
```

`scripts/ui-check.mjs` writes results and screenshots to `.evidence/`, which is ignored by Git.
`scripts/perf.mjs` prints the JavaScript resource list for the local production build.

## Routes

| Route                                    | Purpose                                         |
| ---------------------------------------- | ----------------------------------------------- |
| `/`                                      | The five numbered sections                      |
| `/work/portfolio`                        | Case study for this site                        |
| `/work/code-to-snippet`                  | Case study for the snippet converter            |
| `/work/taskvas`                          | Case study for the local task and canvas tool   |
| `/work/recall`                           | Case study for the offline study checklist      |
| `/notes`                                 | The build log index                             |
| `/notes/[slug]`                          | Five real build notes, statically generated     |
| `/links`                                 | Minimal link-in-bio page for a profile bio      |
| `/api/github`                            | Cached GitHub data used by the panel and client |
| `/readme/stats.svg`                      | GitHub stats card for the profile README        |
| `/readme/languages.svg`                  | Language mix card for the profile README        |
| `/readme/streak.svg`                     | Contribution streak card for the profile README |
| `/cv/faiz-syaiful-wafa-cv.pdf`           | The owner's real CV                             |
| `/sitemap.xml`, `/robots.txt`, `/og.png` | Metadata and a current-hero social preview      |
| `/icon.svg`, `/apple-icon.png`           | Brand icons taken from the owner's repository   |

Unknown note slugs return a real 404 page.

## Content and data

All copy lives in typed modules under `data/`; components do not own identity, project, tool, note,
or contact text. The screenshots in `public/shots/` are captured from the projects themselves in
their light and dark themes, including Taskvas's canvas view from its own repository. The PDF in
`public/cv/` is the owner's real CV. There are no invented testimonials, awards, customers, or
performance claims.

### GitHub data

`lib/github.ts` reads three sources:

1. `https://api.github.com/users/f-wafa` for public repository counts.
2. The user's repositories and their language byte counts for the composition bar.
3. The public contribution calendar HTML for daily counts, streaks, and the year total.

The contribution parser reads `data-date`, `data-level`, and the matching `<tool-tip>` text. Results
are cached for one hour. If a request fails, the panel falls back to `data/github-snapshot.ts`, a
dated snapshot from 18 Dec 2026, and says so in the UI. The fallback also covers a changed
contribution markup. On a snapshot, the panel offers a retry button instead of pretending the data
is live.

The GitHub panel avoids a duplicate client fetch when the server already returned live data. It
only retries automatically when the server rendered the snapshot.

To exercise the fallback locally, start a dev server with `GITHUB_OFFLINE=1`. The server returns the
dated snapshot immediately and the panel shows the notice and the retry action.

### Profile cards

The GitHub profile README embeds three SVG cards from this app: `/readme/stats.svg`,
`/readme/languages.svg`, and `/readme/streak.svg`. They are rendered on demand from the GitHub REST
API and the public contribution graph, cached for an hour, and read the `theme` and `motion` query
parameters. Keep these routes working when the repository is replaced, or the images in the profile
README will break. The implementation lives in `lib/readme/` and uses the same `GITHUB_TOKEN` as the
panel.

## Accessibility and motion

- WCAG AA colour pairs in both themes. The lowest text contrast is 5.05:1.
- Visible focus rings, a skip link, real landmarks, one `h1` per page, and keyboard-operable
  disclosures.
- 44px minimum targets for navigation, buttons, theme, menu, and list links.
- No horizontal overflow at 320px and up.
- Reduced motion removes reveals, magnetic pull, the pointer scene, and the circular theme
  transition, and shows all content immediately.
- The hero is decorative: it is loaded after the text, pauses off-screen and in hidden tabs, and is
  replaced by the SVG for reduced motion, save-data, touch, or missing WebGL.
- The snippet and contact form actions announce their result through `aria-live` regions. The contact form validates in place and composes a mailto draft; it says plainly that nothing is sent or stored.
- A short preloader covers the first paint while fonts settle, then leaves within about one second. It is skipped for reduced motion and when scripting is off.

## Design record

`DESIGN.md` holds the design read, dials, Awwwards references, signature interaction, supporters,
tokens, typography, layout, motion rules, the ADR, the content policy, and the measured performance
budget. Read it before changing the visual system.

## Assets and attribution

Project screenshots and the CV are the owner's own published assets. Typography is served through
`next/font` from Google Fonts: Plus Jakarta Sans, JetBrains Mono, and Instrument Serif.

<!-- hi -->