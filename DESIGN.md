# DESIGN.md

Portfolio for Faiz Syaiful Wafa (`f-wafa`). This file is the working direction for the build. The PRD is the source of truth for content; this file records the design decisions that turn it into a site.

## Design Read

Reading this as: a personal portfolio for a developer in training, in a paper-and-ink editorial language, dial **ENERGY 2 / RHYTHM 3 / MOTION 2**.

| Dial   | Value | Reason                                                                                                                                                                 |
| ------ | ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ENERGY | 2     | The page should greet a visitor with a large headline and a living diagram, not with a wall of animation.                                                              |
| RHYTHM | 3     | The five sections have different jobs, so they get different compositions: centered hero, definition list, project index, dense tool list, data panel, closing letter. |
| MOTION | 2     | One signature interaction, two supporting behaviours, and quiet state changes. Enough movement to feel authored, not enough to slow reading.                           |

The voice stays the owner's: short sentences, specific facts, first person, no promotion. The palette stays paper, ink, one rust accent. The site should still feel like Faiz if the wordmark is swapped out, because the lattice diagram, the mono data labels, and the serif accent word are the identity motif, not decoration borrowed from a gallery.

## Awwwards references

The gallery at `awwwards.com/websites/portfolio/` was checked on 11 Dec 2026. Five live entries were used as motion references only, never as layout, copy, or palette sources:

| Reference             | What was borrowed                                                       | What was rejected                                     |
| --------------------- | ----------------------------------------------------------------------- | ----------------------------------------------------- |
| Yehor Herasymenko '26 | Large type that enters from behind a mask, one focal element per screen | Its full-screen image staging and scrolling narrative |
| Griflan Labs          | Editorial restraint, small mono labels against large display type       | Its agency case-study structure                       |
| ZUI_OS                | Playful system feedback in small doses                                  | Its cursor-led exploration; it fights text selection  |
| Playmaker Studio      | Project rows that behave like an index, with a clear hover target       | Its horizontal pinned work gallery                    |
| IVERSON               | A neutral base with a single warm accent, and type doing the work       | Its oversized navigation overlay                      |

The shared lesson is not a visual style. It is pace: one thing moves, the rest holds still.

## Signature interaction

**The wireframe lattice responds to the pointer.** The hero diagram is the mark that already belongs to this portfolio. An SVG lattice paints with the first HTML. On devices with WebGL, a fine pointer, no reduced-motion preference, and no save-data flag, a React Three Fiber layer takes over after the text has settled. The scene orbits slowly and leans a few pixels toward the pointer. It is decorative, so it is also the first thing that stops: off-screen, hidden tab, touch device, reduced motion, a failed script, or missing WebGL all leave the complete static SVG in place. When the scene runs, a labelled 44px control below the artwork pauses and resumes it, and its pressed state is announced.

Reason in one line: it is the one visual that could not be swapped into another portfolio without changing whose site this is.

### Supporters (maximum two)

1. **Masked heading reveal.** Section headings and the hero rise from behind a line mask when they enter the viewport. Reason: it establishes reading order and gives each section a clear entrance without moving body text.
2. **Magnetic primary actions and press feedback.** The two primary buttons lean a few pixels toward a fine pointer and compress on press. Reason: it makes the main actions feel physical and gives immediate confirmation of a click.

### Rejected, with reasons

- **Custom cursor:** it covers controls, breaks text selection, and adds no hierarchy.
- **Preview image following the cursor:** the project screenshots are already large and real; a second copy would repeat information.
- **Scramble or decode text:** it delays comprehension for a developer audience that is here to read.
- **Horizontal pinned section:** it hides content behind a scroll gesture and breaks keyboard reading order.
- **Route wipe transition:** the site is a single page plus quiet detail pages; a wipe would add theatre without a change of context.
- **Smooth-scroll library:** native smooth scrolling plus `scroll-margin-top` is smaller, respects reduced motion, and keeps anchors real.
- **Full-screen WebGL scene:** the small lattice is enough. A scene that fills the viewport would spend GPU on decoration and compete with the headline.
- **SVG-only hero as the final renderer:** the SVG stays as the baseline and fallback, but the living diagram is the signature interaction and needs the extra depth that the lazy scene provides on capable devices.

## Colour tokens

The values are copied from the existing site. Both themes come from the same tokens, so no component owns a hard-coded colour. The first visit follows the operating system preference, then the toggle remembers the visitor's choice, so neither theme is forced.

### Light

| Token               | Value     | Use                              |
| ------------------- | --------- | -------------------------------- |
| `--paper`           | `#f7f5f0` | Page ground                      |
| `--surface`         | `#fdfbf6` | Raised surfaces, cards, previews |
| `--ink`             | `#171512` | Primary text                     |
| `--muted`           | `#6b675e` | Secondary text                   |
| `--line`            | `#d4cec0` | Rules and borders                |
| `--accent`          | `#bc3d18` | The single accent                |
| `--accent-hover`    | `#9c3112` | Accent hover                     |
| `--accent-contrast` | `#fdfbf6` | Text on accent                   |
| `--selection`       | `#efd4c7` | Text selection                   |

### Dark

| Token               | Value     |
| ------------------- | --------- |
| `--paper`           | `#0b0b0a` |
| `--surface`         | `#141412` |
| `--ink`             | `#f2efe8` |
| `--muted`           | `#a9a49a` |
| `--line`            | `#35322c` |
| `--accent`          | `#ff7a52` |
| `--accent-hover`    | `#ff9473` |
| `--accent-contrast` | `#0b0b0a` |
| `--selection`       | `#4a2418` |

Chart colours are drawn from the same six-value ramps, not new hues:

| Light     | Dark      |
| --------- | --------- |
| `#bc3d18` | `#ff7a52` |
| `#7a5c3e` | `#d3a273` |
| `#4f6357` | `#9dbfae` |
| `#8a7347` | `#c4ae7e` |
| `#5a5650` | `#b3ada2` |
| `#837c70` | `#7a746a` |

`theme-color` follows the ground: `#f7f5f0` in light, `#0b0b0a` in dark.

Palette rule: neutrals plus one accent. Chart ramps are a data layer, not page decoration, and are never used for text or controls outside the GitHub visualisation.

## Typography

| Role            | Face                                                  | Notes                                                                       |
| --------------- | ----------------------------------------------------- | --------------------------------------------------------------------------- |
| Body and UI     | Plus Jakarta Sans, 200 to 800, fallback Arial         | Friendly geometric sans; used for every reading size.                       |
| Labels and data | JetBrains Mono, 100 to 800, fallback Arial            | Section numbers, dates, tags, counters, commit messages.                    |
| Accent word     | Instrument Serif italic 400, fallback Times New Roman | Exactly one keyword per heading, and the large numbers in the GitHub panel. |

| Level      | Size                                        | Weight     | Line height | Tracking                          |
| ---------- | ------------------------------------------- | ---------- | ----------- | --------------------------------- |
| Hero       | `clamp(2.75rem, min(7.4vw, 8.8vh), 5.6rem)` | 600        | 0.96        | -0.045em                          |
| Section    | `clamp(2rem, 4.6vw, 3.35rem)`               | 600        | 1.02        | -0.04em                           |
| Body       | 1.0625rem to 1.125rem                       | 400        | 1.7         | normal                            |
| Mono label | 11px                                        | 400 to 500 | 1.5         | 0.16em for uppercase markers only |

The serif italic is limited to the word that carries the sentence (`feel`, `out loud`, `real`, `kit`, `trail`, `building`) and to the four large GitHub numbers. It is not a second body font.

## Layout

- Content width 1180px, gutters 20px on phones and 32px from `sm`.
- A 12-column grid for the large sections, collapsing to one column below 1024px.
- Header 65px including the border, sticky, one hairline border. In-page anchors use the same 65px scroll margin so a section edge lands exactly under the header.
- The primary navigation is centred between the wordmark and the theme toggle. Each item shows only its mono index until the pointer or keyboard focus arrives on the list, then the labels fade in beside the numbers; the active section keeps a hairline underline. The reserved label width means the row never shifts, and the mobile menu keeps the full labels.
- Section rhythm: 80px to 112px of vertical space, varied by section rather than uniform.
- Radii: 4px for buttons and cards, 3px for tags. The link-in-bio page uses the same 4px radius, with no outer card.
- Noise: fractal SVG on a fixed 160px tile at 0.07 opacity with `z-index: -1`, so it textures the paper but stays behind every control and text node.
- Project screenshots sit under a fine dot veil that matches the paper grain. It is texture, not a decorative gradient.
- Icons are inline 1.5px line glyphs that name their action: mail, copy, play, pause, external link, sun, moon. No icon library.
- Arrows appear only where they name a direction: onward to a case study, out to an external profile, or down to the next section. Each moves along its own line: horizontal arrows shift right, external arrows shift up and right. The links page carries none, because every row is already a full-width target.
- Rules do the structural work. No drop shadows, no glass, no glow.

### Composition per section

| Section | Composition                                                                           | Reason                                                                                                                                                   |
| ------- | ------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hero    | Centred stack: lattice, meta line, headline, subtitle, actions, then the status strip | One axis reads top to bottom in a single pass; the diagram sits above the words as the mark, and the strip closes the screen with what is happening now. |
| About   | Heading and meta rail left, three paragraphs right                                    | Facts can be scanned first, the story second.                                                                                                            |
| Work    | Alternating text and screenshot rows with oversized serif index                       | Two projects should read as two chapters, not two cards.                                                                                                 |
| Tools   | Search bar over three bordered columns, native disclosure rows                        | This is a reference list, so density and filtering matter more than cards.                                                                               |
| GitHub  | Surface panel: four numbers, calendar with streak, languages with commits             | Each block maps to a future profile README card, so the web panel and the README can share one data source.                                              |
| Links   | Centered link-in-bio stack on the open page, minimal header, no full footer           | This route is opened from a bio, so a narrow thumb-first stack fits the job better.                                                                      |
| Contact | Large question and a real message form, then a plain two-column link list             | The page ends with a working action, not a mailto-only dead end.                                                                                         |

## Motion

| Token          | Value                                                                     |
| -------------- | ------------------------------------------------------------------------- |
| `--ease-out`   | `cubic-bezier(0.22, 1, 0.36, 1)`                                          |
| Heading mask   | 0.64s                                                                     |
| Element reveal | 0.42s                                                                     |
| Button press   | `scale(0.97)`, 0.14s                                                      |
| Theme change   | circle clip-path, 0.56s                                                   |
| Lattice orbit  | about 78s per rotation, paused when out of view or by the visible control |
| Nav labels     | opacity only, 0.3s; the row reserves the label width so nothing shifts    |

Round two decisions:

- The 3D camera sits at z 7.8 so the orbit ring clears the artboard at every pointer lean.
- The hero is one centred column and the first screen is one composition. The lattice, headline, and the gaps around them are sized with `min(vw, vh)` clamps, so the stack and the Now strip end exactly at the fold on a 900px and a 768px-tall screen instead of clipping the strip.
- The motion control sits below the artwork as a labelled 44px button, not inside the diagram. Its row is reserved from the first paint and hidden on coarse pointers, so the button never shifts the headline when the scene starts and touch devices do not carry an empty row.
- Section tracking uses a scroll probe just below the header, not an intersection band. The probe marks the last section whose top has passed it, and the final section owns the bottom of the page.
- The links page keeps the shared wordmark and theme toggle, drops the primary nav and the full footer, and shows one narrow link stack. Contact there points to the form at `/#contact`.
- The contact section uses a real form (name, email, message) that validates in place and composes a mailto draft. The page says clearly that nothing is sent or stored.
- A short preloader holds the paper surface for at least 500ms while fonts settle, then leaves within about one second. It is removed immediately for reduced motion and when scripting is off.
- The code-to-snippet dropdown is marked as a live demo with an accent border and a two-line summary, so the interactive converter is visible before it is opened.

Rules:

- Every movement states its purpose in one line in the component that implements it.
- `prefers-reduced-motion: reduce` removes the mask, parallax, orbit, magnetic pull, and circle transition, and shows the end state immediately.
- No animation hides content permanently. Reveals are added by JavaScript after the content is already in the HTML.
- Pointer effects are limited to `(pointer: fine)`. Touch and keyboard get the same content and controls.

## Tech decision (ADR)

**Decision:** Next.js 16 App Router, TypeScript, Tailwind CSS v4, no animation dependency, a static SVG lattice as the hero baseline, and a lazily loaded React Three Fiber layer on capable devices.

**Why:**

- The owner already works in Next.js, TypeScript, Tailwind, React, and React Three Fiber. Staying there keeps the code reviewable by the person who will maintain it.
- App Router gives server rendering for SEO, route handlers for the cached GitHub request, and `revalidate` for the hourly cache without a separate service.
- Tailwind v4 reads the same CSS variables as the themes, so the token source stays single.
- The motion in this build is reveal, hover, press, magnetic pull, native scrolling, and the hero scene. A motion library would add bundle weight for behaviour the platform already does.
- The hero has two layers. The SVG is immediate, sharp at every density, printable, and works without JavaScript or WebGL. React Three Fiber adds pointer parallax and orbit only after the text has settled. It is skipped for reduced motion, save-data, touch, or missing WebGL, and it pauses off-screen and in hidden tabs.
- React Three Fiber and three.js are the only heavy client dependencies, about 239 KB transfer as a deferred chunk. They are kept because the WebGL hero is part of the owner's published project description and because the static alternative cannot carry the pointer interaction that makes the diagram the signature.

**Alternatives rejected:**

- **Astro:** excellent output weight, but the owner's existing knowledge and the GitHub route/caching pattern favour Next.js.
- **Vite SPA:** weaker first paint and SEO for a content-first portfolio.
- **GSAP or Lenis:** more control than this motion needs, plus a dependency that must be kept current.
- **SVG-only hero:** the smallest option, and it remains the baseline, but it cannot carry the depth and pointer response that distinguish this site without adding a third motion library.
- **Full-screen WebGL scene or shader background:** decoration would compete with the headline and spend GPU on the whole viewport instead of one diagram.

**Deployment:** Vercel, with `next build`. The GitHub route revalidates hourly. If the API fails, the UI keeps a dated snapshot and says so.

## Content and data policy

- All identity, project, tool, note, contact, and case-study copy lives in typed modules under `data/`.
- The screenshots in `public/shots/` are the real screenshots used by the existing repository, downloaded from the live site, not generated images.
- The CV in `public/cv/` is the owner's real PDF from the live site.
- The favicon and Apple icon are the owner's own assets, copied from `github.com/f-wafa/portfolio`. The OpenGraph image is a real 1200 by 630 capture of the current hero. No portrait, client logo, or award mark was invented.
- The GitHub profile README depends on three SVG cards served from this app at `/readme/*.svg`. They are kept as real server routes so replacing the repository does not break the profile.
- GitHub numbers come from the REST API where the API can provide them. Contribution totals and streaks come from the contribution page. A dated snapshot from 11 Dec 2026 is the fallback, and the UI labels it as a snapshot.
- The Now strip's last-push date is read from the same hourly GitHub fetch as the panel, never typed into `data/`: it takes the latest `pushed_at` across the account's non-fork repositories and adds "(snapshot)" when the dated fallback is showing.
- No testimonials, awards, customer counts, or performance claims are invented.
- Performance numbers were measured on 13 Dec 2026 against the local production build, not estimated.

## Performance budget

| Item                                  | Target       | Measured 11 Dec | Measured 12 Dec | Measured 13 Dec |
| ------------------------------------- | ------------ | --------------- | --------------- | --------------- |
| LCP (local production build, desktop) | under 2.0s   | 1.16s           | 1.91s           | 1.20s to 2.08s  |
| CLS (local production build)          | under 0.05   | 0.00            | 0.007           | 0.007           |
| Initial JS transfer                   | under 175 KB | 160 KB          | 160 KB          | 162 KB          |
| Hero visual delta, lazy chunk         | under 260 KB | 239 KB          | 239 KB          | 239 KB          |

The page has no third-party runtime, no animation package, and no client-side data library. The React Three Fiber scene is the single large client asset. It is deferred until after the text and is skipped entirely for reduced motion, save-data, touch, or missing WebGL. The initial JavaScript is roughly 162 KB transfer, which covers the framework, the page, the search and demo widgets, the contact form, and the GitHub panel. One cold run straight after a server restart measured 2.73s LCP; warm runs settled between 1.20s and 2.08s.

### Measured checks

The production build was exercised in Microsoft Edge through Playwright on 13 Dec 2026. The run covered 104 checks: light and dark themes, the brief preloader and its exit, the theme transition, hero motion pause and the control's place below the artwork, the page grain sitting behind the CTA, all five anchor targets landing at the 65px header edge with the matching nav item marked current, the mobile menu reaching GitHub at the same edge, a horizontal arrow shift on case study links, a diagonal shift on external links, tool search and clear, tool disclosure rows, the called-out snippet demo with its placeholder toggle and file download, the three profile SVG cards, clipboard copy, the contact form and its draft status, the mobile menu including Escape and focus return, skip link and keyboard order, internal routes, the CV PDF, `/icon.svg`, `/apple-icon.png`, `/og.png`, the GitHub route, 404 handling, reduced motion, the minimal link-in-bio page, and overflow at 320, 360, 375, 390, 768, 1024, and 1440px. All 104 passed after the final build. The same suite passed 104 of 104 again after the hero became a centred stack; the hero plus the Now strip were also measured to end exactly at the viewport edge at 1920×1080, 1440×900, 1366×768, 1280×800, and 1024×768, with CLS at 0.0008 or below.

A separate offline run with `GITHUB_OFFLINE=1` passed 9 fallback checks: the API returned the snapshot, the panel showed the dated notice and retry action, the stats and contribution cells still rendered, and the retry loop stayed honest while the source was unavailable.

A scripted audit measured colour pairs on the home page (353 text nodes per theme), `/links` (38), `/notes` (59), and a case study (76). The lowest pair is accent text on paper in light mode at 5.05:1; the lowest dark pair is 7.17:1. Every sample meets WCAG AA. Decorative index numerals are `aria-hidden` and excluded.

## Delivery Gate

The final report records the `antislop` gate item by item with PASS or FAIL. A report with a FAIL is not delivered.
