# Tests

> Adapted from `mars-workbench`@`368bed5` `test/README.md`: the site has no database, so no integration layer, no factories and no signed-in users; the component layer runs on two screens, a desktop window and a phone's touch screen.

Three layers, each where it pays. This file is the one home of the rules for writing a test. The `implement-spec` skill and the `implement-spec-reviewer` agent point here rather than restate them (`.claude/rules/doc-style.md › HOME-1`).

| Layer | Runner | Lives in | Talks to |
| --- | --- | --- | --- |
| unit | Vitest | `src/**/x.unit.test.ts`, next to the module | nothing — pure functions (the scroll math, the fireworks' geometry, content helpers) |
| component | Vitest browser mode, in Chromium | `src/**/X.component.test.tsx`, next to the component | a component, or a whole page, rendered against the site's real stylesheet |
| e2e | Playwright, in Chromium and WebKit | `e2e/`, one spec per spec doc | the production build, at desktop and phone width, in both themes |

Shared helpers live here in `test/`:

- `component/`: the component tests' helpers.
  - `setup.ts`: the stylesheet, and what every test starts with: the theme, motion and the pointer.
  - The two screens (`viewports.ts`); `wideDesktop.ts`, which resizes the desktop to the wide desktop and back; and `resizeWindow.ts`, which every resize goes through.
  - The browser commands the tests call:
    - `mediaCommands.ts`: the system's light or dark setting, and reduced motion;
    - `pointerCommands.ts`: holding the mouse button down, resting the pointer in a corner, and a sideways swipe with a finger or on a trackpad;
    - `screenCommands.ts`: putting back the page's zoom after a resize.
  - Each page's helpers for finding and measuring its parts.
  - `carouselCards.tsx`: the section cards with three cases each that a box with more than one case is tested on, since no box on the site holds more than one.
  - `movingDrawing.ts`: scrolls any drawing that moves in and out of the window, and reads whether its clock moves on.
- `homePage.ts`: the home page's e2e fixture and helpers;
- `widths.ts`: the width below which a page is laid out for a phone, which both layers branch on, and the wide desktop's window;
- `fingerSwipe.ts`: a finger's sideways swipe on a touch screen, which the component tests' swipe command and the e2e journeys both use;
- `drawingPlayback.ts`: how a drawing that moves is playing in an e2e journey, where its clock stands and whether it moves on;
- `preinstalledChromium.ts`: the Chromium a cloud container ships, which Vitest and Playwright launch when it is there.

## Commands

```bash
npm test               # every Vitest layer: unit in UTC and Los Angeles time, component in Chromium on both screens
npm run test:unit      # unit only
npm run test:component # component only
npm run test:e2e       # Playwright: every page, both widths, both themes, in Chromium and WebKit; reuses a running npm run dev
npx vitest run src/app/HomePage.component.test.tsx --project component-phone  # one file on one screen
npx playwright test e2e/home.spec.ts --project=chromium-mobile  # one spec in one project
npx playwright test --project='webkit-*'                        # every spec in one engine, as each CI job runs it
```

## Which layer

A behaviour is tested in the layer its logic lives in:

- a derivation in a pure helper: unit;
- what a component or a page shows, and what it does when the reader acts on it: component. That covers its parts and their look, layout and scrolling, hover, the theme, every motion and reduced motion. A displayed object is held only as `› Displayed objects` says;
- a journey: e2e.

What a unit or component test can hold is held there, never by e2e alone. e2e is the high-level check, and holds only two things:

- **that a journey is wired end to end**: one test per journey, each action a `test.step` named by its ID, asserting that the action lands and the page shows it;
- **what only a real page load shows**: the page as the server sends it, before any script runs; an address opened on a new document; what's still there after a reload.

A journey step may assert more as it passes, but it holds nothing a lower layer could. A break that only e2e catches is a lower-layer test missing.

Each item's layer is decided before it is built. When none of the three fits an item, stop and raise it with the owner, who decides whether a new layer comes first.

## Every test

- **Assert the outcome, not how the code reaches it**: what the reader sees — text, roles, computed styles, layout measurements, the canvas's pixels — not class names or internal calls.
- **See it fail**: a bug fix starts with a test that fails, in the lowest layer that reproduces it, and a test for behaviour not built yet fails before the code lands. A test for behaviour that already exists is checked by breaking the code once: the test must turn red, then the code goes back.
- **Await every promise a test starts**: a `userEvent` action, `expect.poll` or `expect.element` that isn't awaited never runs, and the assertion after it passes whatever the code does. `npm run lint` catches one left floating.
- **Wait for the change before asserting**: an assertion runs only once the page has had its chance to change — after a frame, after a transition, with `expect.poll`. This matters most for an assertion that is already true before anything happens ("it stays", "nothing moves"): run too early, it passes whether the code works or not.
- **Never wait for what should already be there**: some items hold from the moment the page opens, such as a motion that runs or a state shown first. A test asserts each one straight after the render. A wait for one, in the test or a shared `beforeEach`, passes however late it comes.
  - What the page shows before its script runs is the first state of each client component, which only a real page load shows (`› Which layer`).

## Displayed objects

A displayed object (`design/specs/README.md › Displayed objects`: a drawing, the demo video, the fireworks, About's rainbow and grey wash) is tested for its behaviour and its performance only.

- **Behaviour**: whether it plays, read off its clock or its running animations (a moving drawing's Web Animations and their `currentTime`, a video's `paused` and `currentTime`, `getAnimations()`, or whether a canvas's pixels change at all), never off what a frame shows. A test may scroll it, leave and come back to the window, switch the theme, emulate reduced motion, and click it.
- **Performance**: a check CI holds steadily on any machine, such as that a moving drawing's animations are compositor-only (`transform` and `opacity` on HTML elements, with no SMIL and no frame loop on the main thread). Never a measure of main-thread milliseconds, which swings from run to run.
- **Never its content**: no test reads its parts or where they sit within it, its colours, its words, its pixels (a firework's shape, colour or size), or films it frame by frame, and no helper exists to read them. Where on the page a motion goes off, and how many of it show, is behaviour, and a test may read the canvas's pixels for it. The owner checks those by eye on the Vercel preview.

## Unit

- **Both timezones**: every unit project runs once in `UTC` (Vercel) and once in `America/Los_Angeles` (the owner's machine).

## Component

- **Two screens**: every component test runs in `component-desktop` (a 1280 × 800 window) and in `component-phone` (390 × 844, a touch screen that can't hover). A test branches on the width where the spec's item does (`isPhone()`), so it is written once.
- **The real stylesheet**: `test/component/setup.ts` loads `globals.css` and starts each test with no theme picked, the system set to light, motion allowed, the pointer resting in the window's top-left corner, and the window at the top. A test changes the system's setting or reduced motion with `commands.emulateMedia`, before it renders when the component reads it once on mount.
- **Render the whole page when an item needs the page**: the rail needs the sections it tracks, and the fireworks need the sheet and the parts they keep off; `renderHomePage()` renders `/` as the route does.
- **`next/font` has no build step here**: a component that loads a font gets its fallback (`test/component/nextFontLocal.ts`).
- **Read what the reader sees**: computed styles, positions, scrolling, the transitions and animations playing (`getAnimations()`), the canvas's pixels. Read the DOM and retry with `expect.poll`.

## e2e

- **Every page in eight projects** (`playwright.config.ts`): `desktop`, `mobile`, `desktop-dark` and `mobile-dark`, once in each engine:
  - Chromium: `chromium-desktop` and so on.
  - WebKit, Safari's engine and the only one on an iPhone: `webkit-desktop` and so on. Each keeps its Chromium twin's window, with Safari's user agent, so a test branches the same way in both. A local run needs `npx playwright install webkit` once (with `--with-deps` on Linux).
  - CI runs each engine's four in a job of its own, side by side.
- **A branch runs the specs its changes need; main runs them all** (`scripts/e2eScope.mts`, whose unit test lists the cases). On a branch, CI looks at the changes since main:
  - a section's or a drawing's folder or content file: its own spec and home's;
  - one e2e spec: that spec;
  - docs, the harness and the lower layers' tests: no spec;
  - anything shared, or a path the script doesn't know: every spec.
  - A push to main, or a CI run started by hand from the Actions tab, runs every spec.
- **A check one engine can't hold runs in the other alone**:
  - It sits behind `browserName`, with a `Workaround (<whose>):` comment saying what goes wrong.
  - Its item stays held in Chromium and in the lower layers, and the test's title keeps naming it, since the Chromium projects prove it.
  - Playwright's `webkit` on Linux, which CI runs, is WebKit's Linux port, not Safari: it draws, plays video and crashes in its own ways, so a WebKit-only failure is traced to its cause before it is scoped.
- **Any console error fails a test**, and so does a page that scrolls sideways (`test/homePage.ts`).
- **Locate by role and visible text**, the way a reader finds things.
- **A step the spec gives for one width only** runs on that width alone, quoting the journey (J2 leaves out pointing at a dot).

## Wide desktop

A window 1440 px wide or wider is the wide desktop, where some sections sit two to a row (`design/design-language/README.md › Widths`). It isn't a screen or a project of its own: every test keeps running on the two component screens and in the eight e2e projects.

- **Only an item that differs at 1440 is tested there**: one whose spec gives the wide desktop a bullet of its own. Its test runs on the two screens as every test does, and on the desktop screen it also resizes the window to 1440 and asserts the wide desktop's bullet. Every other test stays as it is.
- **Component**: a test in `component-desktop` calls `resizeToWideDesktop()` (`test/component/wideDesktop.ts`), and `resizeToDesktop()` to cross back; the setup puts the window back at 1280 after the test.
- **e2e**: a journey step in a desktop project, in either engine, calls `resizeToWideDesktop(page)` (`test/homePage.ts`), and the page stays at 1440 for the rest of its test, so the step comes last.

## Copy

- **Copy comes from the code**: a test reads a string the page shows from the same constant or content file the page does, so a copy edit doesn't break it. A fixed UI word an item quotes (`design/specs/README.md › Content`), such as a dot's number and title, is the exception: the test writes it as the spec does.

## Spec IDs

A page with a spec (`design/specs/README.md`) has an ID on every item and a sub-ID on every bullet, one level only (`design/specs/README.md › Items and IDs › Sub-IDs`). A test names the items it holds at the start of its title, each by its full ID: its spec's file name without `.md`, a colon and its ID (`home:RL-4`).

Every spec numbers its items from 1, so a short ID (`SEC-1`, `A8`) can stand for an item in several specs. The full ID stands for one, wherever it is written: `it('home:RL-4 home:MO-8 …')`, `test('home:J1 home:J1-1 home:J1-2 …')`, a journey's `test.step('home:A1 …')`.

- **Name the spec** on the test file's first line: `// Spec: design/specs/home.md`. A file that holds items of two specs names both, a line each, and its titles name each item by its full ID, so an ID both specs have (`product-section:A8`, `display-box:A8`) is never in doubt.
- **Write it from the item's text**: the assertions are the outcomes the item states — its counts, caps, order and what is absent — read off the item, not off the code under test.
- **Write tests sparingly**: the IDs one scenario can assert together share one test; split only when the layer differs or the scenario needs its own setup.
- **A title names only what the test proves**: for each ID in its title, the test has an assertion that fails when that item breaks. A journey step that only reaches a state names no ID.
- **`npm run check:spec`** (CI) fails when an item no test holds, a `(bug)` item no `it.fails` holds, a title naming an ID without its spec, an ID its spec doesn't have, one still pending or a spec its file doesn't name, two specs with the same file name, an item that isn't a `(bug)` held only by an `it.fails`, an ID used twice, a sub-ID more than one level down (`ROLE-1-1-1`, `J1-1-1`) or without its item, or a doc in `design/specs/` with no IDs. A skipped or commented-out test holds nothing, and a `describe.skip` fails the check, since the tests inside would still count.
- **`npm run check:spec -- --list <page>`** prints the page's items, each with where it stands (held, pending, removing, bug) and the tests holding it. CI writes the same list for every spec into the job summary.
