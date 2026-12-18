/**
 * Component tests run in Chromium against the site's real stylesheet, so a
 * test reads what the reader sees (computed styles, layout, scrolling) rather
 * than class names. Each test starts with no theme picked, the system set to
 * light, motion allowed, the pointer resting in the window's top-left corner,
 * the window at the top, and at its project's screen:
 * a test that widened it to the wide desktop gets it back.
 */
import '@/app/globals.css';
import {afterEach, beforeEach} from 'vitest';
import {commands} from 'vitest/browser';
import {cleanup} from 'vitest-browser-react';
import {isWideDesktop, resizeToDesktop} from './wideDesktop';

beforeEach(async () => {
  document.documentElement.removeAttribute('data-theme');
  await commands.emulateMedia({
    colorScheme: 'light',
    reducedMotion: 'no-preference',
  });
  await commands.restPointer();
});

afterEach(async () => {
  await cleanup();
  document.documentElement.removeAttribute('data-theme');
  window.scrollTo({top: 0, behavior: 'instant'});
  if (isWideDesktop()) await resizeToDesktop();
});
