---
paths:
  - "**/*.test.{ts,tsx}"
  - "e2e/**"
  - "test/**"
---

# Project tests

What only this site's tests follow. How a test is written in any project is in `.claude/rules/common/tests.md`. In every layer, `npm run lint` catches a promise a test doesn't await.

Three layers, each where it pays:

| Layer | Runner | Lives in | Talks to |
| --- | --- | --- | --- |
| unit | Vitest | `src/**/x.unit.test.ts`, next to the module | nothing — pure functions (the scroll math, the fireworks' geometry, content helpers) |
| component | Vitest browser mode, in Chromium | `src/**/X.component.test.tsx`, next to the component | a component, or a whole page, rendered against the site's real stylesheet |
| e2e | Playwright, in Chromium and WebKit | `e2e/`, one spec per spec doc | the production build, at desktop and phone width, in both themes |

## Displayed objects

A displayed object (`.claude/rules/project/specs.md › This project's displayed objects`) is tested for its behaviour and its performance only.

- **Behaviour**: whether it plays, read off its clock or its running animations, never off what a frame shows. A test may scroll it, leave and come back to the window, switch the theme, emulate reduced motion, and click it. The clocks and animations a test reads:
  - a moving drawing's Web Animations and their `currentTime`;
  - a video's `paused` and `currentTime`;
  - `getAnimations()`;
  - whether a canvas's pixels change at all.
- **Performance**: a check CI holds steadily on any machine, such as that a moving drawing's animations are compositor-only. The check is never a measure of main-thread milliseconds, which swings from run to run.
  - Compositor-only: `transform` and `opacity` on HTML elements, with no SMIL and no frame loop on the main thread.
- **Never its content**: no test reads what the object shows, as `.claude/rules/common/specs.md › Displayed objects` lists it, or films it frame by frame. No helper exists to read it. The owner checks those by eye on the Vercel preview.
  - Where on the page a motion goes off, and how many show at once, is behaviour: a test may read the canvas's pixels for it.

## Unit

- **Both timezones**: every unit project runs once in `UTC` (Vercel) and once in `America/Los_Angeles` (the owner's machine).

## Component

- **Two screens**: every component test runs in `component-desktop` (a 1280 × 800 window) and in `component-phone` (390 × 844, a touch screen that can't hover). A test branches on the width where the spec's item does (`isPhone()`), so it is written once.
- **The real stylesheet**: `test/component/setup.ts` loads `globals.css`. A test changes the system's setting or reduced motion with `commands.emulateMedia`, before it renders when the component reads it once on mount. `test/component/setup.ts` starts each test with:
  - no theme picked, and the system set to light;
  - motion allowed;
  - the pointer resting in the window's top-left corner;
  - the window at the top.
- **Render the whole page when an item needs the page**: the rail needs the sections it tracks, and the fireworks need the sheet and the parts they keep off. `renderHomePage()` renders `/` as the route does.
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
  - Playwright's `webkit` on Linux, which CI runs, is WebKit's Linux port, not Safari. It draws, plays video and crashes in its own ways, so the session traces a WebKit-only failure to its cause before it scopes the check to one engine.
- **Any console error fails a test**, and so does a page that scrolls sideways (`test/homePage.ts`).
- **Locate by role and visible text**, the way a reader finds things.
- **A step the spec gives for one width only** runs on that width alone, with a comment naming the journey step that leaves it out: `// On a phone there is no rail to look at or point at (J2-1, J2-3)` (`e2e/home.spec.ts`).

## Wide desktop

A window 1440 px wide or wider is the wide desktop, where some sections sit two to a row (`.claude/rules/project/design.md › Widths`). It isn't a screen or a project of its own: every test keeps running on the two component screens and in the eight e2e projects.

- **Only an item that differs at 1440 is tested there**: one whose spec gives the wide desktop a bullet of its own. Its test runs on the two screens as every test does, and on the desktop screen it also resizes the window to 1440 and asserts the wide desktop's bullet. Every other test stays as it is.
- **Component**: a test in `component-desktop` calls `resizeToWideDesktop()` (`test/component/wideDesktop.ts`), and `resizeToDesktop()` to cross back. The setup puts the window back at 1280 after the test.
- **e2e**: a journey step in a desktop project, in either engine, calls `resizeToWideDesktop(page)` (`test/homePage.ts`). The page then stays at 1440 for the rest of its test, so the step comes last.
