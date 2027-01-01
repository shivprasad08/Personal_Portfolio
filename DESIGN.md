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

Raft visualisation: leader and committed entries in `success`, candidate in `attention`, follower in `fg-muted`, messages in `accent`. Every state also has a text label.

State badges (merged, open, closed, live): a 15% tint of the state colour as background, border and icon in the state colour, label in `fg` so it stays readable on every tint. No solid fills.

Contribution graph levels, lowest to highest: `#161b22`, `#0e4429`, `#006d32`, `#26a641`, `#39d353`.

## Typography

- Sans: "Mona Sans" (via `next/font`, fallback: `-apple-system, "Segoe UI", system-ui`).
- Mono: `ui-monospace, "SF Mono", "JetBrains Mono"`.
- Scale only: 12 / 14 / 16 / 20 / 24 / 32 px. 24 is for the name in the sidebar only.
- Weights only: 400, 600.
- Body line-height 1.5.
- Mono only for diff stats, commit counts, repo and file paths, and topic pills. Dates and other metadata use sans, one font per line.

## Layout & shape

- Spacing scale only: 4, 8, 12, 16, 24, 32, 48, 64.
- Max content width 1012px (GitHub's).
- Avatar: 240px in the sidebar, 96px beside the name on phones.
- Two-column profile layout on desktop (sidebar 296px + main), single column under 768px.
- Borders 1px everywhere; radius 6px (cards), 2em (pills).
- Shape exceptions: avatars are fully round; contribution-graph and Raft log cells use a 2px radius; label backdrops in the Raft diagram use 4px. Everything else stays 6px or pill.
- No shadows, no glows, no gradients, no blur.

## Motion

- Hover and focus: only 150ms color/background transitions.
- Anything that moves must explain work: data visualisations and project demos. Decorative motion stays banned (entrance animations, parallax, typewriter).
- It is paused until it is visible or the visitor interacts, and it stops off-screen.
- At most 60 frames per second.
- With `prefers-reduced-motion`, show a static frame with a caption instead.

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

## Content rules

- Never invent metrics, dates, stars, or claims. If a value is unknown, use a clearly marked TODO in content files, never in rendered UI.
- The Deloitte internship is described ONLY as Icertis CLM configuration and API integration work.
- Don't list Linux, Spark, or Hadoop as skills.

## TODOs

- Phase 7: switch `/og` (`app/og/route.tsx`) from the Edge runtime to the Node.js runtime. Next.js 16.5 deprecates the Edge runtime.
