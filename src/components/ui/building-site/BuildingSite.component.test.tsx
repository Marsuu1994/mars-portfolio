// Spec: design/specs/common/building-site.md
import {describe, expect, it} from 'vitest';
import {commands, userEvent} from 'vitest/browser';
import {render} from 'vitest-browser-react';
import {
  buildingSite,
  expectBuildingSitePaused,
  expectBuildingSitePlaying,
  showShareOfBuildingSite,
} from '../../../../test/component/buildingSite';
import {
  comeBackToWindow,
  leaveWindow,
} from '../../../../test/component/homePage';
import {Theme, pickTheme} from '../theme/currentTheme';
import {BuildingSite} from './BuildingSite';
import {readBuildingSiteClock} from './buildingSiteHost';

/** The building site with more than a window of page above and below it, all of it in the window */
const renderInWindow = async () => {
  await render(
    <div style={{padding: '120vh 16px'}}>
      <BuildingSite />
    </div>,
  );
  await showShareOfBuildingSite(1);
};

/** The most the clock moves on while a test waits for it to play again, in seconds */
const PLAYED_SINCE = 5;

/** It goes on from where it paused: neither from its beginning nor from where it would be by now */
const expectGoesOnFrom = async (pausedAt: number) => {
  await expectBuildingSitePlaying();
  const clock = await readBuildingSiteClock();
  expect(clock).toBeGreaterThan(pausedAt);
  expect(clock).toBeLessThan(pausedAt + PLAYED_SINCE);
};

/** Far enough into its play that a start over shows */
const WELL_INTO_PLAY = 30;

describe('BuildingSite', () => {
  it('building-site:MO-1 it plays while any part of it is in the window, pauses once all of it is out, and goes on from where it paused', async () => {
    await renderInWindow();
    await expectBuildingSitePlaying();
    await showShareOfBuildingSite(0.1);
    await expectBuildingSitePlaying();
    await readBuildingSiteClock(WELL_INTO_PLAY);

    await showShareOfBuildingSite(-0.1);
    const pausedAt = await expectBuildingSitePaused();
    expect(pausedAt).toBeGreaterThan(WELL_INTO_PLAY);

    await showShareOfBuildingSite(0.1);
    await expectGoesOnFrom(pausedAt);
  });

  it('building-site:MO-2 while the reader is in another window it pauses, and when they come back it goes on from where it paused', async () => {
    await renderInWindow();
    await expectBuildingSitePlaying();
    await readBuildingSiteClock(WELL_INTO_PLAY);

    await leaveWindow();
    const pausedAt = await expectBuildingSitePaused();
    expect(pausedAt).toBeGreaterThan(WELL_INTO_PLAY);

    await comeBackToWindow();
    await expectGoesOnFrom(pausedAt);
  });

  it('building-site:MO-3 it plays over and over: long after it began it still moves', async () => {
    await renderInWindow();
    await expectBuildingSitePlaying();
    for (const moveOn of [60, 3600]) {
      await readBuildingSiteClock(moveOn);
      await expectBuildingSitePlaying();
    }
  });

  it('building-site:MO-4 changing the theme neither stops it nor starts it over', async () => {
    await renderInWindow();
    await expectBuildingSitePlaying();
    const before = await readBuildingSiteClock(WELL_INTO_PLAY);
    pickTheme(Theme.Ink);
    await expectGoesOnFrom(before);
  });

  it('building-site:A1 building-site:A2 building-site:MO-1 building-site:MO-2 a click pauses it where it is, and it stays paused out of the window and back, and in another window and back, until a second click plays it on from there', async () => {
    await renderInWindow();
    await expectBuildingSitePlaying();
    await readBuildingSiteClock(WELL_INTO_PLAY);

    await userEvent.click(buildingSite());
    const pausedAt = await expectBuildingSitePaused();
    expect(pausedAt).toBeGreaterThan(WELL_INTO_PLAY);

    await showShareOfBuildingSite(-0.1);
    await expectBuildingSitePaused();
    await showShareOfBuildingSite(1);
    expect(await expectBuildingSitePaused()).toBe(pausedAt);
    await leaveWindow();
    await comeBackToWindow();
    expect(await expectBuildingSitePaused()).toBe(pausedAt);

    await userEvent.click(buildingSite());
    await expectGoesOnFrom(pausedAt);
  });

  it('building-site:MO-5 under reduced motion it stands still, and a click does nothing', async () => {
    await commands.emulateMedia({reducedMotion: 'reduce'});
    await renderInWindow();
    expect(await expectBuildingSitePaused()).toBe(0);
    await userEvent.click(buildingSite(), {force: true});
    expect(await expectBuildingSitePaused()).toBe(0);
    // Had the click paused it, it would stay paused once motion is allowed
    await commands.emulateMedia({reducedMotion: 'no-preference'});
    await expectBuildingSitePlaying();
  });
});
