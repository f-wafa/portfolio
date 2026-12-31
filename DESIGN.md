# DESIGN.md

Working design direction for the portfolio of Faiz Syaiful Wafa (`f-wafa`). Content and voice live in the PRD and `data/site.ts`; this file records how the interface should look, move, and stay consistent.

## Design Read

A personal portfolio for a developer in training, in a paper-and-ink editorial language, dial **ENERGY 3 / RHYTHM 3 / MOTION 2**.

| Dial   | Value | Reason                                                                                                                                                 |
| ------ | ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| ENERGY | 3     | A split editorial hero with one framed instrument stage gives the first screen a focal point without turning the page into a light show.               |
| RHYTHM | 3     | Cream page → framed stage → hairline strips → cream cards alternates surface temperature instead of repeating one card shape.                          |
| MOTION | 2     | Two authored behaviours — the pointer-reactive lattice and the navbar that spreads from centre — plus quiet hover states. Everything else holds still. |

The voice stays the owner's: short sentences, specific facts, first person, no promotion. The palette stays paper, ink, and one rust accent. The identity motif is the wire lattice, mono data labels, and the serif italic accent word.

## Sources & credit

Adapted from two DESIGN.md analyses in [`VoltAgent/awesome-design-md`](https://github.com/VoltAgent/awesome-design-md):

- **Claude** (`design-md/claude/DESIGN.md`) — primary reference for the light theme: warm cream canvas, serif display at weight 400 with negative tracking, a scarce coral/rust primary, cream cards, dark product-inset surfaces, hairline elevation, and an 8/12/16px radius vocabulary.
- **Resend** (`design-md/resend/DESIGN.md`) — primary reference for the dark theme and finish: near-black canvas, editorial serif headline at line-height ~1.0, translucent white hairlines, atmospheric radial glow instead of shadows, and strict type lanes.

Both files are third-party analyses, not affiliated with Claude/Anthropic or Resend. Proprietary families (Copernicus, Tiempos, Domaine Display, StyreneB, ABC Favorit) are **not** used. The project's existing open fonts stand in:

| Role               | Source reference             | Project font                              |
| ------------------ | ---------------------------- | ----------------------------------------- |
| Display serif      | Copernicus / Domaine Display | **Instrument Serif** 400 (roman + italic) |
| Body & UI          | StyreneB / Inter             | **Plus Jakarta Sans** (variable)          |
| Labels, data, code | JetBrains Mono / Geist Mono  | **JetBrains Mono**                        |

## Palette

Semantic CSS variables live in `app/globals.css`; Tailwind maps them through `@theme inline`. Never hard-code hex in components.

### Light — paper and ink

| Token               | Value     | Use                                            |
| ------------------- | --------- | ---------------------------------------------- |
| `--paper`           | `#f7f5f0` | Page canvas, header background                 |
| `--surface`         | `#fdfbf6` | Raised list containers on cream                |
| `--card`            | `#efe9de` | Cream cards, hover fill for rows               |
| `--card-strong`     | `#e8e0d2` | Quiet emphasis inside cream surfaces           |
| `--ink`             | `#171512` | Headlines, primary text                        |
| `--muted`           | `#6b675e` | Body copy, secondary labels                    |
| `--line`            | `#d4cec0` | Hairlines and dividers                         |
| `--line-strong`     | `#c4bcab` | Outlined control borders                       |
| `--accent`          | `#bc3d18` | Primary CTA, active nav index, the accent word |
| `--accent-hover`    | `#9c3112` | Pressed/hover primary                          |
| `--accent-contrast` | `#fdfbf6` | Text on accent                                 |
| `--selection`       | `#efd4c7` | Text selection                                 |

### Dark — warm black and glow

| Token               | Value                       | Use                                             |
| ------------------- | --------------------------- | ----------------------------------------------- |
| `--paper`           | `#070706`                   | Page canvas — near black, never cold blue-black |
| `--surface`         | `#0f0e0d`                   | Raised list containers                          |
| `--card`            | `#141311`                   | Cards, hover fill for rows                      |
| `--card-strong`     | `#1c1a17`                   | Quiet emphasis                                  |
| `--ink`             | `#f2efe8`                   | Headlines, primary text                         |
| `--muted`           | `#a9a49a`                   | Body copy, secondary labels                     |
| `--line`            | `rgba(242, 239, 232, 0.12)` | Hairlines and dividers                          |
| `--line-strong`     | `rgba(242, 239, 232, 0.22)` | Outlined control borders                        |
| `--accent`          | `#ff7a52`                   | Primary CTA, active nav index, the accent word  |
| `--accent-hover`    | `#ff9473`                   | Hover primary                                   |
| `--accent-contrast` | `#0b0b0a`                   | Text on accent                                  |
| `--selection`       | `#4a2418`                   | Text selection                                  |

### Stage — themed inset surface

The lattice stage and the `/links` "Currently" panel follow the active theme. Light mode renders them as warm cream instrument cards drawn in ink with a faint rust wash (Claude's cream-card vocabulary); dark mode reverses that into near-black panels with light hairlines and a warm glow (Resend's finish).

| Token            | Light                    | Dark                        | Use                                        |
| ---------------- | ------------------------ | --------------------------- | ------------------------------------------ |
| `--stage`        | `#efe9de`                | `#0d0c0b`                   | Inset surface                              |
| `--stage-ink`    | `#171512`                | `#f5f2ea`                   | Text and lattice lines on the stage        |
| `--stage-muted`  | `#6b675e`                | `#a09d96`                   | Mono captions on the stage                 |
| `--stage-line`   | `rgba(23, 21, 18, 0.14)` | `rgba(242, 239, 232, 0.12)` | Hairline border, ticks, footer divider     |
| `--stage-accent` | `#bc3d18`                | `#ff8a64`                   | Orbit ring, face fill, status dot          |
| `--stage-glow`   | `rgba(188, 61, 24, 0.1)` | `rgba(255, 104, 60, 0.26)`  | Single radial glow, top-right of the stage |
| `--stage-grid`   | `rgba(23, 21, 18, 0.05)` | `rgba(242, 239, 232, 0.04)` | Faint 32px drafting grid                   |

Rules: the stage owns the only glow on a screen; the glow never becomes a solid fill; accent rust is never a background except on the single primary action per viewport. The SVG/R3F lattice always reads `--stage-ink` and `--stage-accent`, so the drawing switches with the card without separate assets.

## Typography

- **Display serif — Instrument Serif 400.** Used for the hero accent word (italic, `1.06em`, `-0.015em` tracking) and the `/links` name (roman with the surname in italic rust, `clamp(2.5rem, 8vw, 3.9rem)`, leading `0.94`, tracking `-0.025em`). Never bold, never synthetic 700.
- **UI sans — Plus Jakarta Sans.** Hero lead headline is semibold (`600`), `clamp(2.9rem, min(6.4vw, 9.2vh), 5.75rem)`, leading `0.95`, tracking `-0.05em`. Body stays `400`, 15–18px, leading `1.6–1.7`. On `/links`, small UI type steps up 1px from `640px` (roles and row titles 15→16px, details 12→13px, mono metadata 10→11px) while mobile keeps the compact scale.
- **Mono — JetBrains Mono.** Nav indices (10px, `0.04em`), `marker` eyebrows (11px, uppercase, `0.16em`), stage captions (10px, uppercase, `0.16em`), metadata and footer notes (10–11px). No mono paragraphs longer than one line.

Lanes are strict: serif for editorial display, sans for reading and controls, mono for data and labels. When more emphasis is needed, change size or family before weight.

## Layout & spacing

- `.shell`: max-width `1180px`, centered, 20px inline padding (32px from `640px` up).
- Header: 64px tall + 1px hairline; sticky, flat `--paper`, no blur or shadow.
- Hero: full viewport minus header and Now strip. Inside the shell, a two-column grid from `1024px` (`minmax(0, 1.08fr) minmax(0, 0.92fr)`), with text left and the lattice stage right. Below `1024px`, the stage stacks above the text, capped at 360px wide. Stage width on desktop is capped by `min(440px, 46vh)` so the Now strip keeps landing on the fold.
- Now strip: `border-y` hairline strip at the bottom of the hero, mono labels, one row from `640px` up.
- `/links`: one column, max-width `560px`–`580px`; header → two primary actions → "Start here" list → "Elsewhere" list → themed "Currently" panel → hairline footer.
- Section separations stay generous: hero padding `clamp(1.5rem, 4.2vh, 3rem)`; links stack gaps 32–40px; list rows are 56–60px minimum.

## Elevation & depth

No drop shadows anywhere.

1. **Flat** — page canvas, header, strips.
2. **Hairline** — 1px `--line` borders around list groups, stage borders in `--stage-line`.
3. **Cream card** — `--card` / `--surface` colour blocks and hover fills.
4. **Stage** — `--stage` colour block plus one radial `--stage-glow` and faint drafting grid. Contrast does the elevating, not blur: light mode is a hairline-bordered cream card; dark mode is near-black with translucent hairlines.
5. **Translucent hairlines in dark mode** — rows and panels read as layers through 12–22% white borders on near-black.

## Shapes

| Token             | Value    | Use                                                |
| ----------------- | -------- | -------------------------------------------------- |
| `rounded-control` | `8px`    | Buttons, nav links, icon buttons, rows' focus ring |
| `rounded-card`    | `12px`   | Avatar tile, link list groups, Currently panel     |
| `rounded-stage`   | `16px`   | Hero lattice stage                                 |
| `rounded-full`    | `9999px` | Status dots                                        |

## Components

### Top navigation (`components/site-header.tsx`)

- Flat paper bar, `border-b border-line`, three zones: wordmark left, primary nav absolutely centred, theme toggle + mobile menu trigger right.
- **Desktop spread interaction**: at rest the five section links sit as a tight centred cluster showing only mono indices `01 … 05` (active index in `--accent`). On `hover` or `focus-within` of the nav, the list gap grows (`0.0625rem → 0.5rem`), each label expands from `max-width: 0` to `5rem` with a `0.375rem` gap, and the cluster spreads symmetrically outward from the centre. Transition: `0.42s var(--ease-out)` for gap/width, `0.24s` for opacity. The centred absolute box and its padding stay stable, so the pointer never leaves the hit area while items move.
- Labels are always in the accessibility tree; each link keeps `aria-label="01 About"` style naming and `aria-current="location"` for the active section. Touch devices without hover (`@media (hover: none)`) show labels statically.
- `/links` replaces the nav with a centred "← Portfolio" link in the same control shape.
- Mobile (<768px): hamburger opens the hairline row drawer; rows show label left and mono index right.
- Scroll progress bar: 2px `--accent` line at the header bottom.

### Hero (`components/hero.tsx`, `components/hero-visual.tsx`)

- Text column: mono meta line with a rust status dot before "Building in public"; masked display headline ("I build web things by _feel_."); muted subtitle; magnetic primary (rust, download arrow) and secondary (hairline outline, inverts on hover) actions.
- Playable headline (`PlayfulHeadline`): each letter is its own inline-block. Only the letter directly under the pointer hops — hovering it (or tapping it on touch) lifts it with a slight rotation and squash (`560ms`, `cubic-bezier(0.32, 0.72, 0.35, 1)`); neighbours stay still. The accessible name stays the full sentence via `aria-label`; reduced motion disables the hops and the headline keeps its natural text flow. The arrival mask is a `clip-path` that releases after the entrance so jumping letters are never clipped, independent of hydration timing.
- Stage column (`HeroVisual`): themed inset card with 16px radius, faint drafting grid, and a top-right warm glow in light mode only (dark mode rests flat with no base glow). Corner registration ticks, top mono bar (`WIRE LATTICE` / `FIG. 01`), square diagram area, footer bar separated by a stage hairline. The footer states `Pointer reactive` / `Motion paused` / `Static diagram` and holds the 44px pause/play control when WebGL motion is enabled.
- Cursor highlight: fine-pointer movement across the whole card sets `--spot-x` / `--spot-y` and `data-spotlight="true"`; two pseudo-elements fade in a soft `--stage-accent` radial light (`::before`) and a matching 1px rim highlight masked to the border (`::after`) at the pointer position, fading back out on leave. The same card-level pointer drives the R3F lattice lean, which relaxes to centre when the card is left. Touch leaves the resting stage untouched.
- Lattice drawing: SVG fallback renders with `--stage-ink` / `--stage-accent` (ink on cream in light, light lines on black in dark) and crossfades out over 700ms once the R3F canvas is ready. The R3F scene reads the same tokens and resyncs when the theme class changes. If the scene throws, `SceneErrorBoundary` reports back so the SVG fades in again and the footer returns to `Static diagram`. Existing capability gates stay: fine pointer, WebGL, no reduced-motion, no save-data, loaded after 900ms; off-screen and hidden tabs pause rendering.
- Entrance choreography: stage `0ms` → meta `40ms` → headline `90ms` → subtitle `170ms` → actions `240ms`; `0.64s var(--ease-out)`.

### Project previews (`components/project-shot.tsx`, `data/projects.ts`)

- Each project owns a typed `preview`: web projects carry `kind: "themes"` with separate `light` and `dark` screenshots in `public/shots/`; the npm project (Taskvas) carries `kind: "gallery"` with the canvas as primary and the board as the alternate screenshot.
- At rest, a web preview always matches the portfolio theme via `.dark` CSS rules, so flipping the site theme flips every preview with no hydration flash. The alternate theme sits on top as a clipped layer.
- On pointer enter, the alternate view is revealed with `clip-path: circle(radius at x y)` growing from the exact pointer position (`--shot-x`, `--shot-y`, `--shot-r`); on leave it collapses toward the exit point (`0.66s var(--ease-out)`). Keyboard focus reveals from the centre and blur restores the base view. Taskvas follows the same reveal but swaps canvas for board, independent of theme.
- Alternate states start loading about one screen before a card arrives on fine pointers, so the first hover never waits on the network. Touch and keyboard users keep the matching base theme; no hover is required to read a card.
- The browser-chrome strip, halftone `.shot-veil`, hairline border, and 600ms scale on hover stay as before. The veil fades on hover/focus so the revealed screenshot reads cleanly.

### Orbit cursor (`components/orbit-trail.tsx`)

- On fine pointers the native cursor is replaced by a canvas-drawn cursor: a paper-filled circle with a hairline ink rim and an accent nucleus, sitting on the real pointer position with no lag. The layer is fixed above everything including the preloader (`z-index: 120`), `pointer-events: none`, runs only for `(hover: hover) and (pointer: fine)`, and is skipped entirely for `prefers-reduced-motion: reduce`.
- Hiding the native cursor is opt-in via the `orbit-cursor-active` class on `<html>`, which the component adds only while its canvas is actually running. Touch, reduced motion, or a canvas failure leaves the normal cursor untouched. Text fields (`input`, `textarea`, `select`, `[contenteditable]`) keep the native I-beam and hide the custom cursor so typing and selection still read correctly.
- Reads `--paper`, `--ink`, and `--accent` from the theme and re-reads them when `.dark` changes. One hairline elliptical orbit with a single accent satellite chases the pointer and passes behind the circle, while the ellipse precesses slowly and the satellite keeps circling even when the pointer rests. Over a `.project-shot` the circle and orbit open wider and the ring crossfades from ink to accent (brighter line, faster satellite) so the cursor stays legible over the opposite-theme screenshot while the next view is revealed. Links and buttons grow the circle slightly; pressing shrinks it.
- Fades in on pointer entry and fades out when the pointer leaves the window, the window blurs, the page is hidden, or the component unmounts; the animation loop stops once the fade reaches zero.

### Buttons & links

- Primary: rust fill, `--accent-contrast` text, `min-h-12`, `rounded-control`, `press` scale on active, hover `--accent-hover`. One per viewport.
- Secondary / outline: transparent or `--surface`, 1px `--line-strong`, hover inverts to `--ink` background with `--paper` text.
- Arrows use `.arrow-shift` (`translateX(3px)` on hover/focus) or `.arrow-shift-diagonal` for external links.
- Every interactive target is at least 44px tall.

### Link hub (`app/links/page.tsx`)

- Header: mono marker `Links`, small serif italic caption on the right, editorial name in Instrument Serif with the surname in italic rust, avatar tile (`rounded-card`, hairline) beside it, role line in muted sans, then a mono "Now" line with a rust dot.
- Primary actions: full-width rust "View the portfolio" button (two-line label + detail) above a full-width outline "Download the CV" button.
- The Work section footer link on the home page reads `See N more on GitHub`, where `N = max(0, GitHub public_repos - projects.length)` and comes from the cached GitHub API data (`getGitHubData()`), falling back to `All repositories on GitHub` when nothing is left over.
- Groups: "Start here" and "Elsewhere" each use a mono section marker, an item count, and a `rounded-card` hairline container filled with `--surface`. Rows (`divide-y divide-line`) hold a mono index (`01…`), label, muted detail or mono handle, and an arrow; hover fills `--card`, turns the index rust, and shifts the arrow. Focus rings sit inside the row (`outline-offset: -2px`).
- "Currently": one themed stage panel with the same `.stage-surface` treatment as the hero (glow + grid + stage hairline), mono heading row, one sentence of Now copy, and a hairline footer with the last GitHub push date and a `github.com/f-wafa` link.
- Footer: copyright and source link in mono, separated by a hairline.

## Motion

- Signature: pointer-reactive lattice (WebGL when allowed, static SVG otherwise) with cursor-tracked stage spotlight and rim, the orbit cursor (circle planet + orbiting satellite on fine pointers), and the directional theme/screenshot reveal on project previews.
- Supporting: navbar spread from centre; masked headline + staggered hero arrival; the single hovered headline letter hops on hover and touch.
- Quiet states: `press` scale, arrow shifts, row and button color transitions (`0.2-0.3s var(--ease-out)`), preview reveal `0.66s var(--ease-out)`.
- Scrolling: Lenis inertial wheel/trackpad glide (`lerp 0.075`) on fine pointers; touch stays native. Same-page hash anchors glide over `1.05s` with the sticky header offset, or jump instantly when `scroll-behavior: auto`. Nested scroll boxes keep their own scroll.
- Reduced motion: all transitions/animations collapse to `0.01ms`; entrance elements render in place; WebGL scene is skipped; the orbit cursor is not started and the native cursor stays; the nav spread applies instantly instead of animating; Lenis is not created; previews still switch state on hover/focus but without the circular sweep; headline letters do not hop.
- No parallax scrolling, no horizontal pinning, no route wipes, no text scramble. The custom cursor only exists on fine pointers and never replaces the I-beam inside text fields.

## Do's and Don'ts

**Do**

- Anchor light pages on the warm paper canvas; anchor dark pages on warm near-black with translucent hairlines.
- Keep serif display at 400 with negative tracking; use the sans semibold only for the hero lead.
- Treat the stage as the only glow-bearing surface, and reserve rust for the primary action, active indices, and small markers.
- Build layers with surface temperature and hairlines before reaching for borders or shadows.
- Keep type lanes strict and copy in the owner's voice.

**Don't**

- Don't use pure white canvases, cool gray surfaces, blue/cyan accents, or drop shadows.
- Don't bold serif display, add a fourth surface family, or scatter rust fills across the page.
- Don't make two solid accent surfaces visible in one viewport.
- Don't let the lattice become decorative wallpaper behind text; it lives inside its stage.
- Don't add hover effects beyond the encoded ones (nav spread, row fill, arrow shift, press states, directional preview reveal, orbit expand on previews, hero card spotlight, headline letter hops).

## Implementation map

| File                                  | Owns                                                                                           |
| ------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `app/globals.css`                     | Tokens (light/dark/stage), Tailwind mapping, `.stage-surface`, `.site-nav-*`, motion utilities |
| `app/layout.tsx`                      | Font loading (Instrument Serif roman + italic, Jakarta, JetBrains Mono), theme colour          |
| `components/site-header.tsx`          | Three-zone header, centered spreading nav, mobile drawer, progress bar                         |
| `components/smooth-scroll.tsx`        | Inertial wheel glide, hash-anchor easing, route-change scroll reset                            |
| `components/hero.tsx`                 | Split hero, CTAs, Now strip                                                                    |
| `components/playful-headline.tsx`     | Per-letter playable headline, single-letter hop, accessible label                              |
| `components/hero-visual.tsx`          | Stage chrome, capability gates, crossfade between canvas and SVG, pause control, spotlight     |
| `components/lattice-svg.tsx`          | Static fallback diagram using stage tokens                                                     |
| `components/hero-scene.tsx`           | R3F orbit/pointer lean reading stage tokens                                                    |
| `components/scene-error-boundary.tsx` | Reports a scene failure so the SVG fallback returns                                            |
| `components/project-shot.tsx`         | Themed/gallery preview layers, directional clip-path reveal, alternate-state preload           |
| `components/orbit-trail.tsx`          | Fine-pointer circle cursor + orbit, native cursor toggle, interactive/preview growth           |
| `app/links/page.tsx`                  | Link hub stack, groups, Currently panel, footer                                                |
