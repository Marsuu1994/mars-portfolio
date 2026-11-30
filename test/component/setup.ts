/**
 * Component tests run in Chromium against the site's real stylesheet, so a
 * test reads what the reader sees (computed styles, layout, scrolling) rather
 * than class names. Each test starts with no theme picked, the system set to
 * light, motion allowed, and the window at the top.
 */
import '@/app/globals.css';
import {afterEach, beforeEach} from 'vitest';
import {commands} from 'vitest/browser';
import {cleanup} from 'vitest-browser-react';

beforeEach(async () => {
  document.documentElement.removeAttribute('data-theme');
  await commands.emulateMedia({
    colorScheme: 'light',
    reducedMotion: 'no-preference',
  });
});

afterEach(async () => {
  await cleanup();
  document.documentElement.removeAttribute('data-theme');
  window.scrollTo({top: 0, behavior: 'instant'});
});
