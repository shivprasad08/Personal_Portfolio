# DESIGN.md

Design spec for the portfolio redesign. Every later phase must follow it.

## Direction

The site is a polished, curated GitHub profile. One design language: GitHub Primer (dark). No gimmicks.

Reference test for every element: "Would GitHub, Linear or Stripe ship this?"

## Tokens

Add these to the Tailwind theme as named colors/CSS variables.

| Token | Value | Use |
| --- | --- | --- |
| `canvas` | `#0d1117` | |
| `surface` | `#161b22` | |
| `surface-hover` | `#1c2128` | |
| `border` | `#30363d` | |
| `border-muted` | `#21262d` | |
| `fg` | `#e6edf3` | Text people need to read |
| `fg-muted` | `#8b949e` | Secondary text people need to read |
| `fg-subtle` | `#6e7681` | Decorative/non-essential text ONLY |
| `accent` | `#58a6ff` | Links |
| `success` | `#3fb950` | ONLY for open/live/primary actions, the contribution graph, added lines in diff stats and the Raft visualisation |
| `success-emphasis` | `#238636` | ONLY for open/live/primary actions and the contribution graph |
| `done` | `#8957e5` | Merged PRs (purple, as on GitHub; never green) |
| `danger` | `#f85149` | Errors, closed PRs and deleted lines in diff stats |
| `attention` | `#d29922` | |

Diff stats: additions in `success`, deletions in `danger`, as on GitHub.

Raft visualisation: leader and committed entries in `success`, candidate in `attention`, follower in `fg-muted`, messages in `accent`. A snapshot is a wide `success` outline in front of the log, a snapshot being sent is a square. Every state also has a text label.

State badges (merged, open, closed, live): a 15% tint of the state colour as background, border and icon in the state colour, label in `fg` so it stays readable on every tint. No solid fills.

Contribution graph levels, lowest to highest: `#161b22`, `#0e4429`, `#006d32`, `#26a641`, `#39d353`.

## Typography

- Sans: "Mona Sans" (via `next/font`, fallback: `-apple-system, "Segoe UI", system-ui`). Used for everything except the next line.
- Display: "Hubot Sans" (via `next/font`), weight 600, letter-spacing -0.01em. ONLY for the profile name, case study titles and section headings.
- Mono: `ui-monospace, "SF Mono", "JetBrains Mono"`.
- Scale only: 12 / 14 / 16 / 20 / 24 / 32 px. Section headings are 20. 24 and 32 are for the name and case study titles only: 24 on phones, 32 from 768px.
- Weights only: 400, 600.
- Body line-height 1.5.
- Mono only for code, diff stats, commit counts, repo and file paths, and topic pills. Dates and other metadata use sans, one font per line.

## Layout & shape

- Spacing scale only: 4, 8, 12, 16, 24, 32, 48, 64.
- 32px between sections below 768px, 48px from there. 16px between a section heading's line and its content.
- Section order: README, stats, Pinned, Experience, Education and certifications, Open source, Languages, contribution graph, Contribution activity, Contact.
- Max content width 1012px (GitHub's).
- Avatar: 240px in the sidebar, 96px beside the name on phones.
- Two-column profile layout on desktop (sidebar 296px + main), single column under 768px.
- Borders 1px everywhere; radius 6px (cards), 2em (pills).
- Shape exceptions: avatars are fully round; contribution-graph and Raft log cells use a 2px radius; label backdrops in the Raft diagram use 4px. Everything else stays 6px or pill.
- No shadows, no glows, no gradients, no blur.

## Motion

- Every animation gives feedback, shows a change of state or explains work. Nothing is decorative.
- Hover and focus: only 150ms color/background transitions.
- Micro-interactions take 200ms or less and animate only `transform` and `opacity`. The one exception is the height of disclosures.
- CSS only, no animation libraries.
- With `prefers-reduced-motion`, nothing moves except state changes the visitor triggers, and those are instant.

### Entrance

One recipe, used nowhere else: opacity 0 to 1 and translateY 4px to 0, 200ms ease-out, 40ms stagger.

- At most 6 top-level blocks, only ones above the fold: sidebar, README, stats strip, and the first pinned row where it is above the fold. Never the Raft showcase.
- From 768px up. On phones only the sidebar is above the fold, and fading it in delays the first text (Largest Contentful Paint).
- Once per page load. Not on tab switches or when returning to the homepage.
- No layout shift: the space is reserved from the start.

### Micro-interactions

- Copy email: the icon becomes a check for 1.5s, with a toast "Email copied".
- Tabs: one underline slides to the active tab.
- Disclosures: the height opens and closes smoothly with `interpolate-size`, or `grid-template-rows` where that is missing. Otherwise they open at once.
- Buttons: scale 0.98 while pressed.
- Pinned card to case study: the card's media and title morph into the page header through the View Transitions API. Plain navigation where it is missing.

### Demos

- Data visualisations and project demos may move to explain work.
- They are paused until they are visible or the visitor interacts, and they stop off-screen.
- At most 60 frames per second.
- Raft diagram: labels sit outside the ring of nodes, so messages never cross them. Below 480px the nodes are smaller and terms are short ("leader · t1").
- With `prefers-reduced-motion`, show a static frame with a caption instead.

### Scroll storytelling

Only on the Mini-Redis case study, in its Architecture section.

- Normal scrolling only. The page never moves, snaps or holds the visitor.
- From 1024px: the steps are on the left and one sticky visualisation is on the right. It starts the scene of the step that crosses the middle of the screen.
- Below 1024px: each step has its own compact visualisation above its text.
- Scenes are seeded and scripted, so everyone sees the same run. They repeat, and can be paused.
- With `prefers-reduced-motion`, each step shows one static frame.

## Illustration

One style for illustrations, project marks and the site mark, all drawn as SVG:

- 1.5px strokes with round caps and joins, in `fg-muted`.
- `surface` fills only, on `canvas`. No gradients, no shadows.
- One highlight: `accent` or `success` in illustrations, the project's language colour in project marks.
- Labels are 12px Mona Sans, `fg` for names and `fg-muted` for details.
- An illustration shows how the code works and uses the same 16:10 box as other card media. Its alt text describes the architecture.
- Project marks are 20px monograms. Only pinned projects and the showcase have one; other projects use the repository icon.
- The site mark is the "S." monogram. Its source is `assets/s-mark.svg`.

## Case studies

Pages at `/work/[slug]`, written in MDX in `content/case-studies`.

- Header: back link, breadcrumb (owner / repository), title, one-line summary, reading time and last update, topic pills, links, media. Title and media are the targets of the card's View Transition.
- Body: 16px text, at most 744px wide. Level 2 headings are section headings with a bottom border; level 3 headings are 16px, weight 600, without one.
- "On this page": a sticky right column from 1024px that marks the current section, and a disclosure at the top below that.
- Code: Shiki with the "GitHub Dark Default" theme on `canvas`, a border, and a header with the file path that links to the exact lines. At most 15 lines. Highlighted lines have a `surface-hover` background and an `accent` bar.
- Callouts as on GitHub: a 4px bar and icon in `accent` (note) or `done` (important), title in `fg`.
- Diagrams are Mermaid, drawn as SVG when the site is built, in the illustration style below. Wide diagrams, tables and code scroll inside their own box, never the page.
- Every claim links to its source: code at a fixed commit, a test, a pull request or a commit. What can't be verified is a `TODO(Shivprasad)` comment in the MDX file, which is never rendered.

## Components

One implementation of each, in the tokens above. Nothing here adds an animation.

- **Command palette** (`components/command`): Ctrl K or ⌘ K, or the search button in the header. Searches projects, case study sections and actions. A centred 600px dialog from 768px, a full-height sheet below. The selected result has a `border` background. Escape closes it and the focus returns to where it was. The last choices are kept in the visitor's browser.
- **Shortcuts**: `g p` projects, `g a` activity, `g o` open source, `r` resume, `?` help. They come from the same list as the palette's actions and do nothing in form fields or while a dialog is open. A switch in the help window turns them off for good; Ctrl K and ⌘ K always work.
- **Tooltip** (`components/Tooltips.tsx`): `data-tooltip` on any element. `surface-hover` background, 1px border, 12px text. For hover, keyboard focus and tap. It never holds information that screen readers can't get elsewhere.
- **Toast** (`lib/toast.ts`): one at a time, for confirmations and errors. Errors stay longer and say what to do next.
- **Skeletons** (`components/Skeletons.tsx`): only when a visitor goes from a case study to the homepage and it takes longer than 150ms. They lay out the real text with `border-muted` bars over it, so nothing moves when the page arrives. No shimmer. Never in the first page the server sends, so no `loading.tsx`.
- **Select** (`components/ui/Select.tsx`): a native `<select>`, with a styled list where the browser allows it.
- **Contribution graph**: one Tab stop; arrow keys, Home and End move between days.

## Accessibility and edge states

- WCAG 2.2 AA. `fg-muted` is readable on `canvas`, `surface` and `surface-hover`, not on `border`: text on a selected row is `fg`.
- The first Tab stop of every page is "Skip to content".
- Visible text is part of a control's accessible name.
- Without JavaScript all content is readable, and controls that would do nothing are hidden (`noscript:hidden`).
- Empty sections and zero values are left out, never shown as "0".

## Icons and preview images

- `npm run icons` draws the favicon, the apple-touch-icon and the manifest's icons from `assets/s-mark.svg`.
- Preview images (`lib/og.tsx`, 1200x630): one 1px box on `canvas`, the site mark, a Hubot Sans title, everything else Mona Sans. One for the site, one for each case study. Drawn when the site is built.

## Actions

- Primary (green) buttons are for the resume only.
- Phones (<768px) have a bottom bar: Resume, Copy email, Projects. 44px touch targets or larger, 12px labels under the icons, `env(safe-area-inset-bottom)` respected.
- The bar never repeats buttons on screen: it slides up (150ms) once the sidebar's resume and email buttons have scrolled away, and back down when they return. The header's Resume button shows from 768px only.
- The bar hides while a menu or dialog is open. The page has bottom padding while the bar shows, so it never covers content.

## Analytics

- `@vercel/analytics`, without cookies. It never blocks rendering.
- Events: `resume_download` (source), `email_copy` (source), `demo_click` (project), `case_study_open` (project), `repo_click` (project), `raft_interact` (action, once per action and session). New features add no event types.
- No personal data in events.

## Data & API

- Public pages never call admin/auth APIs.
- No database calls at request time for homepage content.
- GitHub data comes only from `lib/github`, refreshed every 6 hours, with `data/github-snapshot.json` as the fallback. Components never call GitHub.
- Only public repositories and public contributions may appear. Don't use GitHub's own contribution totals: with the owner's token they include private work.
- Projects come only from `content/projects.ts`, personal data only from `content/profile.ts`.

## Banned

- Pong hero
- Pixel/arcade fonts
- Typewriter text
- Terminal-styled UI (fake shell prompts, "node send.js")
- Particle/aurora/meteor backgrounds
- Spotlight/glow/tilt cards
- Gradient text
- Icon grids for tech stack
- Streak counters
- Emoji in headings
- Magnetic buttons
- Custom cursors
- Bento grids
- Parallax
- Scroll-jacking
- Scroll-triggered reveals on the homepage

## Content rules

- Never invent metrics, dates, stars, or claims. If a value is unknown, use a clearly marked TODO in content files, never in rendered UI.
- The Deloitte internship is described ONLY as Icertis CLM configuration and API integration work.
- Don't list Linux, Spark, or Hadoop as skills.
