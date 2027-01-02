# LAUNCH.md

Everything between "the branch is done" and "the site is live and checked".

## 1. Before you open the pull request

- [ ] **Token.** In Vercel → Settings → Environment Variables, set `GITHUB_TOKEN` for Production and Preview. It needs read access to public data only. It stays on the server.
- [ ] **Expiry.** The token expires on **31 January 2027**. Put a reminder in your calendar for **24 January**: create a new token, replace the value in Vercel, then redeploy. If you forget, the site stays up but its GitHub data stops updating, and a new build shows `data/github-snapshot.json` instead.
- [ ] **Analytics.** Vercel → the project → Analytics → Enable. On 2 January 2027 it was still off on the live site. Nothing is recorded until it is on and the site has been deployed again.
- [ ] **Resume.** Read the resume next to the site once. Both are one click apart, so their numbers have to agree.

After the merge these variables are unused and can be deleted: `PORTFOLIO_GITHUB_TOKEN`, `NEXT_PUBLIC_GITHUB_USERNAME`, `NEXT_PUBLIC_LINKEDIN_PROFILE`, `NEXT_PUBLIC_LINKEDIN_IMAGE`.

## 2. Pull request: `redesign/primer` → `main`

Title: `Redesign the portfolio as a curated GitHub profile with case studies`

```markdown
Replaces the old portfolio with a curated GitHub profile in the Primer dark style, built around evidence: a running Raft demo, real pull requests and four case studies.

### For visitors

- **Homepage:** profile sidebar, pinned projects, experience, open-source pull requests with their real state, languages, and a contribution graph with activity by month.
- **Raft demo:** a simulated five-node cluster. Write a key, kill the leader, watch the next election.
- **Case studies** at `/work/…` for Mini-Redis, CodeGraph, Briefly and the Collaborative Code Editor. Claims link to code at a fixed commit, a test or a pull request.
- **Command palette** (Ctrl K / ⌘ K) over projects, case study sections and actions, plus keyboard shortcuts that can be turned off.
- **Phones:** a bottom bar with resume, email and projects.
- **Shared links:** a preview image for the site and for each case study.

### Under the hood

- GitHub data is loaded on the server and refreshed every six hours, with a committed snapshot as the fallback. Only public repositories and contributions are used.
- The contact form, the GitHub API routes, client-side fetching and the animation libraries are gone. The site has no API routes left.
- Content lives in `content/`. `npm run check:links` verifies every link, every linked line and every quoted code block.
- The rules are written down in `BRIEF.md` and `DESIGN.md`.

### Checks

- Lighthouse, mobile, local production build: 97 or more for performance and 100 for accessibility, best practices and SEO, on `/` and `/work/mini-redis`.
- Chromium, Firefox and WebKit at 390px and 1280px: no console errors, no sideways scrolling; palette, Raft demo, disclosures and year select work.
- axe (WCAG 2.2 AA and best practices): no violations on any page, in the palette or in the shortcuts window.
- Also tested: GitHub and the demos unreachable, JavaScript off, reduced motion, 200% and 400% zoom.
- Unit tests, type check, lint, build and `npm audit` pass.

### Deployment

Needs `GITHUB_TOKEN` in Vercel, and Web Analytics enabled in the dashboard. Steps and manual checks are in `LAUNCH.md`.
```

## 3. Vercel preview

Open the preview link from the pull request.

### Desktop

- [ ] Homepage loads, and the contribution count is today's, not the snapshot's.
- [ ] Raft demo: **Kill leader**, wait for a new leader, **Restart**, **Write**.
- [ ] Ctrl K, type `raft`, Enter: the page goes to the demo and it plays. Esc closes the palette.
- [ ] `g p`, `g a`, `g o`, `?`. In the `?` window, turn single-key shortcuts off. `g p` does nothing now, Ctrl K still works. Turn them on again.
- [ ] Resume, in the header: the file is called `Shivprasad_Mahind_Resume.pdf` and is the current version.
- [ ] Click the CodeGraph card: image and title move into the case study. "Back to projects" returns to the same place.
- [ ] Both demos say **Live** and open.
- [ ] `/this-does-not-exist` shows the 404 page.
- [ ] The tab shows the "S." icon.

### Your phone

- [ ] Nothing scrolls sideways, on the homepage or in the Mini-Redis case study.
- [ ] Scroll past the profile buttons: the bottom bar slides up. Scroll back: it goes away.
- [ ] Bottom bar: Resume downloads, Copy email shows a toast above the bar, Projects scrolls to the projects.
- [ ] Raft demo: all buttons are easy to hit, and it keeps running smoothly.
- [ ] Search icon: the palette fills the screen, and the keyboard doesn't cover the results.
- [ ] Case study: open "On this page", choose a section. The heading isn't hidden behind the header.
- [ ] Turn on "Reduce motion" in the phone's settings and reload: the demo is a still picture with a caption.

### Preview image

Previews are protected by a Vercel login, so LinkedIn can't read them. Here, just open these and look:

- [ ] `/og`
- [ ] `/og/mini-redis`, `/og/codegraph`, `/og/briefly`, `/og/collaborative-code-editor`

## 4. Screen reader check with NVDA (5 minutes)

Free from [nvaccess.org](https://www.nvaccess.org/download/). Use Chrome or Firefox. "NVDA" below is the Insert key, or Caps Lock if you chose that. Ctrl stops the speech; NVDA+Q quits.

The words can differ a little by version. What counts is that the name, the kind of element and its state are all there.

NVDA uses single letters itself (H, G, D…), so the site's `g p` and `?` don't reach the page while you read. That is normal.

| # | Press | You should hear |
| --- | --- | --- |
| 1 | Open the homepage, Ctrl+Home, then Tab | "Skip to content, link" |
| 2 | Enter, then Down a few times | Reading goes on in the page, not in the header: picture, then "Shivprasad Mahind, heading level 1" |
| 3 | D, several times | The landmarks: banner, Main navigation, main, Profile, Profile sections, and named regions such as Projects and Experience |
| 4 | H, several times | Headings in order, no level skipped: Pinned (2), Mini-Redis (3)… |
| 5 | G until the Raft demo | A sentence on the cluster: who leads, and in which term |
| 6 | Tab to **Kill leader**, Enter, then wait | The button, then captions as they change: the leader stopped, a new one was elected |
| 7 | Tab to **Show more projects**, Enter | "collapsed", then "expanded" |
| 8 | Tab to **Period**, Alt+Down, choose a year, Enter | "Period, combo box, Last 12 months", then the year |
| 9 | Tab into the graph, then the arrow keys | One day each: "3 contributions on Dec 5". Tab leaves the graph at once |
| 10 | Ctrl+K | "Command palette, dialog", then "Search projects, case studies and actions, combo box" |
| 11 | Type `hard`, then Down | The number of results, then the next result with its project |
| 12 | Esc | The palette closes, and NVDA reads what had the focus before |
| 13 | Tab to **Copy email**, Enter | "Email copied" |

Write down anything that is silent, read twice, or called just "button" or "link".

## 5. After the merge

- [ ] The production deployment is green, and its log has no `[github] Using data/github-snapshot.json`.
- [ ] These open: [homepage](https://shivprasadmahind.vercel.app), [Mini-Redis](https://shivprasadmahind.vercel.app/work/mini-redis), [CodeGraph](https://shivprasadmahind.vercel.app/work/codegraph), [Briefly](https://shivprasadmahind.vercel.app/work/briefly), [Code Editor](https://shivprasadmahind.vercel.app/work/collaborative-code-editor), [sitemap](https://shivprasadmahind.vercel.app/sitemap.xml), [robots.txt](https://shivprasadmahind.vercel.app/robots.txt).
- [ ] [LinkedIn Post Inspector](https://www.linkedin.com/post-inspector/): enter the homepage and one case study. It shows the new image. This also clears LinkedIn's old copy, so do it **before** you post the link.
- [ ] Analytics: open two pages on your phone, without an ad blocker. Within a few minutes Vercel → Analytics shows the page views. Clicks (resume, email, demo) are sent too, but the current plan doesn't record them.
- [ ] [Google Search Console](https://search.google.com/search-console): add `https://shivprasadmahind.vercel.app` as a "URL prefix" property and choose "HTML tag". Put the code in `app/layout.tsx`, in `metadata`, as `verification: { google: "…" }`, and deploy. Then submit `sitemap.xml` under Sitemaps and ask for indexing of the homepage.
- [ ] A day later: the homepage has newer GitHub data than at launch.

## 6. Keeping it alive

- **By 24 January 2027:** renew `GITHUB_TOKEN`, see section 1.
- **After editing content:** `npm run check:links`, and change `updated` in the case study.
- **Every month or two:** `npm run snapshot:github`, so that the fallback isn't old, and `npm audit`.
