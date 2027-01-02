# Portfolio

Source of [shivprasadmahind.vercel.app](https://shivprasadmahind.vercel.app): a curated GitHub profile with case studies. Built with Next.js, TypeScript and Tailwind CSS.

- [BRIEF.md](BRIEF.md): what the site is for
- [DESIGN.md](DESIGN.md): the design rules every change follows
- [LAUNCH.md](LAUNCH.md): what to check before and after a release

## Run it

```bash
npm install
npm run dev
```

GitHub data needs a token in `.env.local` as `GITHUB_TOKEN`. Without one the site shows `data/github-snapshot.json`.

## Commands

| Command | What it does |
| --- | --- |
| `npm test`, `npm run lint` | Tests and lint |
| `npm run check:links` | Checks every link, source line and quoted code block in the content |
| `npm run snapshot:github` | Refreshes the data shown when GitHub can't be reached |
| `npm run capture:media` | Takes the project screenshots again from the live demos |
| `npm run icons` | Draws the favicon and app icons from `assets/s-mark.svg` |

## Where things are

Projects are in `content/projects.ts`, personal data in `content/profile.ts` and case studies in `content/case-studies`.

The fonts in `assets/fonts` are under the [SIL Open Font License](assets/fonts/OFL.txt).
