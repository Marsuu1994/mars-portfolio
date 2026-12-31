# Tests

The helpers the tests share, and the commands that run them. How a test is written: `.claude/rules/common/tests.md` and `.claude/rules/project/tests.md`.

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
  - `buildingSite.ts`: finds the building site (`design/specs/common/building-site.md`), scrolls it in and out of the window, and reads whether it plays.
  - `movingDrawing.ts`: scrolls any drawing that moves in and out of the window, and reads whether its clock moves on.
- `homePage.ts`: the home page's e2e fixture and helpers;
- `widths.ts`: the width below which a page is laid out for a phone, which both layers branch on, and the wide desktop's window;
- `fingerSwipe.ts`: a finger's sideways swipe on a touch screen, for the component tests' swipe command and the e2e journeys;
- `drawingPlayback.ts`: in an e2e journey, where a moving drawing's clock stands and whether it moves on;
- `memoryStorage.ts`: in-memory session storage for unit tests;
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
