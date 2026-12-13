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

V0 is done; V1 is in progress. The page is at `/v1`, kept out of search engines, and moves to `/` once every section is done (#7); until then `/` serves a static stopgap, `public/home.html`.

| Part | Content | Status |
| --- | --- | --- |
| Skeleton | Header with the section links and the seal that switches paper and ink; the rail on desktop; pencil fireworks | v0 done |
| About | Name, punchline and role words | v0 done |
| Product | Demo video and highlights from Mars Workbench | v0 done - pending details |
| Projects | Four projects in display boxes, each with its title and description written: Diary to Paint and Idea Library drawn, Idea Library's drawing moving; the other two with concept sketches | v0 done - pending details |
| Work | Three cases from Mars's work, each with its complexity figure | v0 done - pending details |
| Contact | Email, LinkedIn and GitHub | v0 done |
