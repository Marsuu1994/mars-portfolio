// Adapted from mars-workbench@3f741cc playwright.config.ts: no local stack, no
// sign-in, no Design Console project.
import {defineConfig, devices} from '@playwright/test';
import {preinstalledChromiumPath} from './test/preinstalledChromium';

const BASE_URL = 'http://localhost:3000';

const isCI = Boolean(process.env.CI);

const DESKTOP = {viewport: {width: 1280, height: 800}};
const MOBILE = {
  viewport: {width: 390, height: 844},
  isMobile: true,
  hasTouch: true,
};

/**
 * Chromium, the engine CI's other browser tests run in: every page at both
 * widths and in both themes.
 */
const CHROMIUM = {launchOptions: {executablePath: preinstalledChromiumPath}};
const chromiumProjects = [
  {name: 'chromium-desktop', use: {...CHROMIUM, ...DESKTOP}},
  {name: 'chromium-mobile', use: {...CHROMIUM, ...MOBILE}},
  {
    name: 'chromium-desktop-dark',
    use: {...CHROMIUM, ...DESKTOP, colorScheme: 'dark'},
  },
  {
    name: 'chromium-mobile-dark',
    use: {...CHROMIUM, ...MOBILE, colorScheme: 'dark'},
  },
] as const;

/**
 * WebKit, Safari's engine and the only one on an iPhone, so a page that
 * breaks in Safari fails CI too. Each width keeps Chromium's window, so a
 * test branches the same way, with Safari's own user agent and pixel ratio.
 */
const SAFARI_DESKTOP = {...devices['Desktop Safari'], ...DESKTOP};
const SAFARI_PHONE = {...devices['iPhone 14'], ...MOBILE};
const webkitProjects = [
  {name: 'webkit-desktop', use: SAFARI_DESKTOP},
  {name: 'webkit-mobile', use: SAFARI_PHONE},
  {name: 'webkit-desktop-dark', use: {...SAFARI_DESKTOP, colorScheme: 'dark'}},
  {name: 'webkit-mobile-dark', use: {...SAFARI_PHONE, colorScheme: 'dark'}},
] as const;

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: isCI,
  reporter: isCI ? [['github'], ['html', {open: 'never'}]] : 'list',
  use: {
    baseURL: BASE_URL,
    trace: 'retain-on-failure',
  },
  projects: [...chromiumProjects, ...webkitProjects],
  webServer: {
    // Locally, a running `npm run dev` is reused.
    command: isCI ? 'npm run build && npm run start' : 'npm run dev',
    url: BASE_URL,
    reuseExistingServer: !isCI,
    timeout: 300_000,
  },
});
