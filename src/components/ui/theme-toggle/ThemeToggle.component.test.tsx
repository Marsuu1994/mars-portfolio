// Spec: design/specs/home.md
import {describe, expect, it} from 'vitest';
import {commands, page, userEvent} from 'vitest/browser';
import {render} from 'vitest-browser-react';
import {
  expectMotion,
  isPhone,
  isShown,
  motionsOn,
  nextFrames,
  pageIsInk,
  tooltip,
} from '../../../../test/component/homePage';
import {Theme} from '../theme/currentTheme';
import {ThemeToggle} from './ThemeToggle';

const seal = () => page.getByRole('button');
const face = () => seal().element().firstElementChild as HTMLElement;
const transformOf = (element: Element) => getComputedStyle(element).transform;

/** What the seal says in each theme, as the spec writes it (TH-1) */
const SEAL_GLYPH: Record<Theme, string> = {
  [Theme.Paper]: '墨',
  [Theme.Ink]: '纸',
};
/** The seal's hint, as the spec writes it (TH-3) */
const SEAL_HINT = 'Switch paper and ink';

const SCHEME: Record<Theme, 'light' | 'dark'> = {
  [Theme.Paper]: 'light',
  [Theme.Ink]: 'dark',
};
const otherTheme = (theme: Theme) =>
  theme === Theme.Ink ? Theme.Paper : Theme.Ink;

/** The page shows `theme`, and the seal says so with its one character. */
const expectTheme = async (theme: Theme) => {
  await expect.poll(pageIsInk).toBe(theme === Theme.Ink);
  await expect.element(seal().getByText(SEAL_GLYPH[theme])).toBeVisible();
  expect(
    isShown(seal().getByText(SEAL_GLYPH[otherTheme(theme)]).element()),
  ).toBe(false);
};

describe('ThemeToggle', () => {
  it('ST-1 TH-1 the page opens in the system theme, and the seal shows 墨 in paper and 纸 in ink', async () => {
    for (const theme of [Theme.Paper, Theme.Ink]) {
      await commands.emulateMedia({colorScheme: SCHEME[theme]});
      const {unmount} = await render(<ThemeToggle />);
      // The character is right before any effect runs
      expect(isShown(seal().getByText(SEAL_GLYPH[theme]).element())).toBe(true);
      await expectTheme(theme);
      await unmount();
    }
  });

  it('ST-2 until the seal is pressed, the page follows a change of the system setting', async () => {
    await render(<ThemeToggle />);
    await expectTheme(Theme.Paper);
    await commands.emulateMedia({colorScheme: 'dark'});
    await expectTheme(Theme.Ink);
    await commands.emulateMedia({colorScheme: 'light'});
    await expectTheme(Theme.Paper);
  });

  it('ST-3 TH-2 pressing the seal switches the page to the other theme, which stays when the system setting changes', async () => {
    await render(<ThemeToggle />);
    await userEvent.click(seal());
    await expectTheme(Theme.Ink);
    for (const scheme of ['dark', 'light'] as const) {
      await commands.emulateMedia({colorScheme: scheme});
      await nextFrames();
      await expectTheme(Theme.Ink);
    }
    await userEvent.click(seal());
    await expectTheme(Theme.Paper);
  });

  it('TH-3 A6 MO-4 pointing at the seal shows its hint and tilts it over a moment on desktop; a phone shows neither', async () => {
    await render(<ThemeToggle />);
    const atRest = transformOf(face());
    await userEvent.hover(seal());
    if (isPhone()) {
      await nextFrames(10);
      expect(transformOf(face())).toBe(atRest);
      expect(page.getByText(SEAL_HINT).elements().some(isShown)).toBe(false);
      return;
    }
    await expectMotion(face, {name: 'transform', duration: 250});
    await expect.element(tooltip(SEAL_HINT)).toBeVisible();
    // It reads as written, not in capitals
    expect((tooltip(SEAL_HINT).element() as HTMLElement).innerText).toBe(
      SEAL_HINT,
    );
    await expect.poll(() => transformOf(face())).not.toBe(atRest);
  });

  it('MO-3 A4 pressing the seal plays a stamp of about 0.4 s, then the seal is back as it was', async () => {
    await render(<ThemeToggle />);
    const atRest = transformOf(face());
    await userEvent.click(seal());
    await expectMotion(face, {name: 'stamp', duration: 420});
    await userEvent.unhover(seal());
    await expect.poll(() => motionsOn(face()).length, {timeout: 2000}).toBe(0);
    expect(transformOf(face())).toBe(atRest);
  });

  it('MO-3 MO-4 under reduced motion the seal plays no stamp, and on desktop still tilts when pointed at, without the animation', async () => {
    await commands.emulateMedia({reducedMotion: 'reduce'});
    await render(<ThemeToggle />);
    const atRest = transformOf(face());
    await userEvent.hover(seal());
    await nextFrames();
    expect(motionsOn(face())).toEqual([]);
    expect(transformOf(face()) !== atRest).toBe(!isPhone());
    await userEvent.click(seal());
    await nextFrames();
    expect(motionsOn(face())).toEqual([]);
    await expectTheme(Theme.Ink);
  });
});
