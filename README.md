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

## Current State

<!--
How a session keeps this section:
- The section is one line and one table, high level only. Each row gives a part, its content and its status in a few words; the detail lives in the specs and the PRs.
- A part's row changes only when what it says is no longer true:
  - a part is added or removed;
  - its content changes;
  - its status moves, such as `v0 done - pending details` to `v0 done`.
- The status line changes when a version moves. A spec written but not built, a layout or style change, or a fix leaves both as they are.
-->

V0 is done; V1 is in progress.

| Part | Content | Status |
| --- | --- | --- |
| Skeleton | Header with the section links and the seal that switches paper and ink; the rail on desktop; pencil fireworks | v0 done |
| About | Name, punchline and role words | v0 done |
| Product | Demo video and highlights from Mars Workbench | v0 done - pending details |
| Projects | Four projects in display boxes | v0 done - pending details |
| Work | Three stages at WePay and JPMorgan Chase, each with a case and its complexity figure, and two earlier jobs | v0 done - pending details |
| Detail pages | A page at `/details/<slug>` for each of the eleven boxes: head, drawing and the section's other cases; text to come | skeleton |
| Contact | Email, LinkedIn and GitHub | v0 done |
