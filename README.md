# Mars Chu

Mars Chu's personal site and portfolio: a static Next.js site, deployed on Vercel. Its design, the rules agents follow and the CI checks are adapted from [Mars Workbench](https://github.com/Marsuu1994/mars-workbench).

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). No database, no sign-in, no environment variables.

If npm stops with `EBADDEVENGINES`, install the npm that `package.json` pins (`npm install -g npm@<that version>`) and rerun.

## Deploying

Vercel imports this repository as a project with the default Next.js settings; the repository root is the app. Pushes to `main` deploy production; every other branch gets a preview, which Vercel's default Deployment Protection keeps behind a Vercel sign-in.

## Docs

- [AGENTS.md](./AGENTS.md) — the rules every agent session follows
- [design/](./design/README.md) — the design: visual language and Principles, specs, spikes, mockups
- [test/README.md](./test/README.md) — how tests are written
- [reviews/](./reviews/README.md) — the owner's code reviews
- [design/brainstorm/](./design/brainstorm/README.md) — the owner's application brainstorm, kept here but not part of the site

## Current State

- **Home**: a stopgap, so the site has something to show. `/` serves `public/home.html`, the home page of the 山水 Helvetica mockup copied out as one static file (`next.config.ts` rewrites `/` to it): an ink landscape with the headline in its sky, a diagram for every section, faint water under the whole page, following the system's light or dark setting. It is not built from the site's components. Its design was dropped on 2026-11-25; the page stays live, unchanged, until the v1 page replaces it (#7).
- **v1** (`/v1`, kept out of search engines): the page skeleton, built from `design/specs/home.md`. A fixed header with the brand, a link for each of the five sections and the red seal that switches paper and ink for the visit; five sections on the sheet on desktop and across a phone's width, Projects only a title for now; on desktop the rail on the right with its red fill and a dot per section, and on a phone no rail, each section's content centred across the screen; pencil fireworks in the background, at most 60 frames a second, drawn on desktop in the margins beside the sheet and, on top of the words, in About and Contact, and on a phone across the screen, About's and Contact's words included, standing still while the window isn't focused and under reduced motion. Mars Workbench, the product section, is built from `design/specs/product-section.md`: its title and tagline, the demo video with its caption, and four section cards, Design, Engineering, Product and Future. Each card is a display box (`design/specs/common/display-box.md`) holding a carousel of three cases, moved one at a time by the peek of the next drawing, an arrow, a swipe or the arrow keys; every case's title, description and drawing is a placeholder until the owner writes it, and View more shows the page's one Coming soon banner until the case pages exist (#14). The demo video is a desktop version, a laptop and a phone side by side, at 900px and up, and a mobile version, the phone alone, below: it starts the first time half of it is in the window, pauses when less is, plays once and offers Replay; under reduced motion it waits for Play. Its two MP4s come from the releases of the private `mars-video` repository. Work is built from `design/specs/work-section.md`: its title, a placeholder tagline, and three cases, App - Jarvis, Systems - Email V2 Migration and Platform - Chase Commerce Center, each a display box a level wider than the one above with a red dashed level arrow between them; each box's picture is its case's complexity figure, Before beside After on desktop and above it on a phone, and the titles and descriptions are placeholders. Contact, the last section, is built from `design/specs/contact-section.md`: its title, the line Write me a letter., and Mars's email, LinkedIn and GitHub, the two profiles opening in a new tab; it is at least 60% of the window tall, so the page ends at it. About, the first section, is built from `design/specs/about-section.md`: the name Liangjun (Mars) Chu, which is the page's heading, a serif punchline sized to one line on desktop and two on a phone, and five role words, each in its own lettering, with a rainbow flowing through raver; it is three fifths of the window tall, so Mars Workbench's title shows below it when the page opens. Projects' design comes next (#11); once all are built the page moves to `/` (#7).
