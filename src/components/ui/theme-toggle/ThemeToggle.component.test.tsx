// Spec: design/specs/common/page-skeleton.md
// Spec: design/specs/common/reduced-motion.md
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
import {PICKED_THEME_KEY, THEME_ATTRIBUTE, Theme} from '../theme/currentTheme';
import {ThemeToggle} from './ThemeToggle';

const seal = () => page.getByRole('button');
/** The seal with room around it, so moving the pointer away leaves it */
const renderSeal = () =>
  render(
    <div className="p-40">
      <ThemeToggle />
    </div>,
  );
const face = () => seal().element().firstElementChild as HTMLElement;
const transformOf = (element: Element) => getComputedStyle(element).transform;

/** How much the seal's face is scaled, and turned in degrees, as drawn now */
const sealPose = () => {
  const [a, b] = new DOMMatrix(transformOf(face())).toFloat64Array();
  return {scale: Math.hypot(a, b), turn: (Math.atan2(b, a) * 180) / Math.PI};
};
const hintShown = () => tooltip(SEAL_HINT).elements().some(isShown);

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
  it('page-skeleton:ST-1 page-skeleton:ST-1-1 page-skeleton:ST-1-2 page-skeleton:TH-1 the page opens in the system theme, and the seal shows 墨 in paper and 纸 in ink', async () => {
    for (const theme of [Theme.Paper, Theme.Ink]) {
      await commands.emulateMedia({colorScheme: SCHEME[theme]});
      const {unmount} = await renderSeal();
      // The character is right before any effect runs
      expect(isShown(seal().getByText(SEAL_GLYPH[theme]).element())).toBe(true);
      await expectTheme(theme);
      await unmount();
    }
  });

  it('page-skeleton:ST-2 until a theme is picked, the page follows a change of the system setting', async () => {
    await renderSeal();
    await expectTheme(Theme.Paper);
    await commands.emulateMedia({colorScheme: 'dark'});
    await expectTheme(Theme.Ink);
    await commands.emulateMedia({colorScheme: 'light'});
    await expectTheme(Theme.Paper);
  });

  it('page-skeleton:ST-3 page-skeleton:TH-2 pressing the seal switches the page to the other theme, which stays when the system setting changes', async () => {
    await renderSeal();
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

  it('page-skeleton:ST-4-1 a page the browser’s Back brings back as it was takes the theme picked in the tab since', async () => {
    await renderSeal();
    await expectTheme(Theme.Paper);
    // Picked on a later page of the tab, then Back to this one
    sessionStorage.setItem(PICKED_THEME_KEY, Theme.Ink);
    window.dispatchEvent(
      new PageTransitionEvent('pageshow', {persisted: true}),
    );
    await expectTheme(Theme.Ink);
  });

  it('page-skeleton:ST-4 page-skeleton:ST-4-1 the theme picked with the seal stays with the tab: a page shown again takes it', async () => {
    await renderSeal();
    await userEvent.click(seal());
    await expectTheme(Theme.Ink);
    // The same tab shows a page that has no theme set yet
    document.documentElement.removeAttribute(THEME_ATTRIBUTE);
    await expectTheme(Theme.Paper);
    window.dispatchEvent(
      new PageTransitionEvent('pageshow', {persisted: true}),
    );
    await expectTheme(Theme.Ink);
    expect(sessionStorage.getItem(PICKED_THEME_KEY)).toBe(Theme.Ink);
  });

  it('page-skeleton:ST-4-2 a page the browser’s Back brings back as it was after a reload follows the system again', async () => {
    await renderSeal();
    await userEvent.click(seal());
    await expectTheme(Theme.Ink);
    // A later page of the tab was reloaded, which forgets the theme picked
    sessionStorage.removeItem(PICKED_THEME_KEY);
    window.dispatchEvent(
      new PageTransitionEvent('pageshow', {persisted: true}),
    );
    await expectTheme(Theme.Paper);
  });

  it('page-skeleton:TH-3 page-skeleton:TH-3-1 page-skeleton:TH-3-2 page-skeleton:A2 page-skeleton:MO-4 page-skeleton:MO-4-1 page-skeleton:MO-4-2 pointing at the seal shows its hint with no wait, and turns and grows the seal a little over about 0.25 s, then back when the pointer leaves, on desktop; a phone shows neither', async () => {
    await renderSeal();
    const atRest = sealPose();
    const {scale: scaleAtRest, turn: turnAtRest} = atRest;
    // Watched from before the pointer arrives: the turn lasts 0.25 s, and
    // could be over by the time a slow machine reports the hover
    const turning = isPhone()
      ? null
      : expectMotion(face, {name: 'transform', duration: 250});
    await userEvent.hover(seal());
    if (isPhone()) {
      await nextFrames(10);
      expect(sealPose()).toEqual(atRest);
      expect(hintShown()).toBe(false);
      return;
    }
    // No wait before the hint starts to show
    await nextFrames(3);
    expect(hintShown()).toBe(true);
    // It reads as written, not in capitals
    expect((tooltip(SEAL_HINT).element() as HTMLElement).innerText).toBe(
      SEAL_HINT,
    );
    await turning;
    await expect
      .poll(() => sealPose().scale)
      .toBeGreaterThan(scaleAtRest + 0.03);
    expect(Math.abs(sealPose().turn - turnAtRest)).toBeGreaterThan(1);
    // Leaving, it turns back over the same 0.25 s: the seal at rest carries
    // the transition, so the way back animates too
    await userEvent.unhover(seal());
    const {transitionProperty, transitionDuration} = getComputedStyle(face());
    expect(transitionProperty).toContain('transform');
    expect(transitionDuration.split(', ')).toContain('0.25s');
    await expect.poll(sealPose).toEqual(atRest);
  });

  it("page-skeleton:TH-3 page-skeleton:TH-3-1 page-skeleton:TH-3-2 the seal's hint shows when the seal has keyboard focus, on desktop; never on a phone", async () => {
    await renderSeal();
    await userEvent.tab();
    expect(document.activeElement).toBe(seal().element());
    await nextFrames(3);
    expect(hintShown()).toBe(!isPhone());
  });

  it('page-skeleton:MO-4 page-skeleton:MO-4-3 on both screens, the seal shrinks a little while pressed, and is back as it was once let go', async () => {
    await renderSeal();
    const atRest = sealPose();
    await commands.holdPointer('button');
    await expect.poll(() => sealPose().scale).toBeLessThan(atRest.scale - 0.03);
    await commands.releasePointer();
    await userEvent.unhover(seal());
    // Letting go presses the seal, so its stamp plays first (MO-3)
    await expect.poll(sealPose, {timeout: 2000}).toEqual(atRest);
  });

  it("page-skeleton:MO-6 the seal's hint fades in over about 0.2 s, and out the same way, on desktop", async () => {
    if (isPhone()) return;
    await renderSeal();
    await userEvent.hover(seal());
    await expectMotion(() => tooltip(SEAL_HINT).element(), {
      name: 'tooltip-in',
      duration: 200,
    });
    const hint = tooltip(SEAL_HINT).element();
    await userEvent.unhover(seal());
    await expectMotion(() => hint, {name: 'tooltip-out', duration: 200});
  });

  it('page-skeleton:MO-3 page-skeleton:A1 pressing the seal plays a stamp of about 0.4 s, then the seal is back as it was', async () => {
    await renderSeal();
    const atRest = transformOf(face());
    await userEvent.click(seal());
    await expectMotion(face, {name: 'stamp', duration: 420});
    await userEvent.unhover(seal());
    await expect.poll(() => motionsOn(face()).length, {timeout: 2000}).toBe(0);
    expect(transformOf(face())).toBe(atRest);
  });

  it('reduced-motion:RM-1-2 page-skeleton:MO-4-4 under reduced motion the seal plays no stamp, its hint shows and goes at once, and it still turns and grows when pointed at on desktop, and shrinks while pressed on both, without the animation', async () => {
    await commands.emulateMedia({reducedMotion: 'reduce'});
    await renderSeal();
    const {scale: scaleAtRest, turn: turnAtRest} = sealPose();
    await userEvent.hover(seal());
    await nextFrames();
    expect(motionsOn(face())).toEqual([]);
    expect(sealPose().scale > scaleAtRest + 0.03).toBe(!isPhone());
    expect(Math.abs(sealPose().turn - turnAtRest) > 1).toBe(!isPhone());
    expect(hintShown()).toBe(!isPhone());
    if (!isPhone()) {
      expect(motionsOn(tooltip(SEAL_HINT).element())).toEqual([]);
      await userEvent.unhover(seal());
      await nextFrames();
      expect(hintShown()).toBe(false);
    }
    // On both screens a press shrinks it at once
    await commands.holdPointer('button');
    await nextFrames();
    expect(sealPose().scale).toBeLessThan(scaleAtRest - 0.03);
    expect(motionsOn(face())).toEqual([]);
    await commands.releasePointer();
    // Letting go pressed the seal: the theme switches, with no stamp
    await nextFrames();
    expect(motionsOn(face())).toEqual([]);
    await expectTheme(Theme.Ink);
  });
});
