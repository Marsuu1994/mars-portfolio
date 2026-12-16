// Adapted from mars-workbench@368bed5 vitest.config.mts: unit and component
// tests only; the site has no database, so no integration layer.
import {fileURLToPath} from 'node:url';
import {playwright} from '@vitest/browser-playwright';
import {defineConfig} from 'vitest/config';
import {mediaCommands} from './test/component/mediaCommands';
import {pointerCommands} from './test/component/pointerCommands';
import {screenCommands} from './test/component/screenCommands';
import {DESKTOP_SCREEN, PHONE_SCREEN} from './test/component/viewports';
import {preinstalledChromiumPath} from './test/preinstalledChromium';

/**
 * Unit tests run in production's timezone (Vercel is UTC) and in the
 * owner's: date bugs hide in the gap between them. Component tests run in
 * Chromium, once on a desktop window and once on a phone's touch screen.
 */
const TIME_ZONES = {utc: 'UTC', la: 'America/Los_Angeles'};

const UNIT_TESTS = ['src/**/*.unit.test.ts', 'scripts/**/*.unit.test.ts'];
const COMPONENT_TESTS = 'src/**/*.component.test.tsx';

export default defineConfig({
  resolve: {tsconfigPaths: true},
  test: {
    projects: [
      ...Object.entries({desktop: DESKTOP_SCREEN, phone: PHONE_SCREEN}).map(
        ([width, {viewport, ...screen}]) => ({
          extends: true,
          // Next's client modules read build-time flags off process.env,
          // which next build inlines; the browser has none.
          define: {'process.env': JSON.stringify({NODE_ENV: 'test'})},
          resolve: {
            alias: {
              'next/font/local': fileURLToPath(
                new URL('./test/component/nextFontLocal.ts', import.meta.url),
              ),
            },
          },
          test: {
            name: `component-${width}`,
            include: [COMPONENT_TESTS],
            setupFiles: ['test/component/setup.ts'],
            browser: {
              enabled: true,
              provider: playwright({
                launchOptions: {executablePath: preinstalledChromiumPath},
                contextOptions: screen,
              }),
              headless: true,
              viewport,
              instances: [{browser: 'chromium' as const}],
              commands: {
                ...mediaCommands,
                ...pointerCommands,
                ...screenCommands,
              },
            },
          },
        }),
      ),
      ...Object.entries(TIME_ZONES).map(([suffix, timeZone]) => ({
        extends: true,
        test: {
          name: `unit-${suffix}`,
          include: UNIT_TESTS,
          env: {TZ: timeZone},
        },
      })),
    ],
  },
});
