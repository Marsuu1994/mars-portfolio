// Spec: design/specs/about-section.md
import {afterEach, beforeEach, describe, expect, it} from 'vitest';
import {commands, userEvent} from 'vitest/browser';
import {SECTIONS} from '@/content/sections';
import {
  aboutName,
  aboutSection,
  contrast,
  gradientColours,
  hsl,
  lineCount,
  punchline,
  roleItems,
  roleList,
  roleWord,
  sheetColour,
} from '../../../../test/component/aboutSection';
import {
  comeBackToWindow,
  header,
  isPhone,
  leaveWindow,
  nextFrames,
  pageIsInk,
  renderHomePage,
  resolveColour,
  scrollToInstantly,
  seal,
  sectionTitle,
} from '../../../../test/component/homePage';
import {wait} from '../../../../test/component/productSection';
import {
  DESKTOP_SCREEN,
  PHONE_SCREEN,
} from '../../../../test/component/viewports';

const [, WORKBENCH] = SECTIONS;

/** The role words, in order, as the spec writes them (ROLE-1) */
const ROLE_WORDS = [
  'software engineer',
  'pragmatic perfectionist',
  'critical thinker',
  'code artist',
  'raver',
];
const [SOFTWARE, PERFECTIONIST, WASHED, GILDED, RAVER] = [0, 1, 2, 3, 4];
/** pragmatic perfectionist's two words, each lettered on its own */
const [PRAGMATIC_PART, PERFECTIONIST_PART] = [0, 1];

/** The least contrast the grey wash's patches keep on the sheet, so the letters under them still read */
const WASH_READABLE_CONTRAST = 2;

/** The least contrast a role word's colours have on the sheet, to read easily */
const READABLE_CONTRAST = 3.5;

/** An element's text as a screen reader reads it: what isn't hidden from it */
const spokenText = (element: Element) => {
  const copy = element.cloneNode(true) as Element;
  copy.querySelectorAll('[aria-hidden="true"]').forEach(hidden => {
    hidden.remove();
  });
  return copy.textContent;
};

/** About's three parts, top to bottom */
const parts = () => [aboutName(), punchline(), roleList()];

const centreX = (element: Element) => {
  const {left, width} = element.getBoundingClientRect();
  return left + width / 2;
};

/** The middle of the room an element gives its content, inside its padding */
const contentMiddle = (element: Element) => {
  const {left, width} = element.getBoundingClientRect();
  const {paddingLeft, paddingRight} = getComputedStyle(element);
  const start = left + parseFloat(paddingLeft);
  return (
    start + (width - parseFloat(paddingLeft) - parseFloat(paddingRight)) / 2
  );
};

/** A raver's rainbow: where it is now, sideways, in pixels */
const rainbowOffset = () =>
  parseFloat(getComputedStyle(roleWord(RAVER)).backgroundPositionX);

/** Record the rainbow's offset every frame for `durationMs`. */
const trackRainbow = (durationMs: number) =>
  new Promise<number[]>(resolve => {
    const samples = [rainbowOffset()];
    const start = performance.now();
    const sample = () => {
      samples.push(rainbowOffset());
      if (performance.now() - start < durationMs) {
        requestAnimationFrame(sample);
      } else {
        resolve(samples);
      }
    };
    requestAnimationFrame(sample);
  });

/** perfectionist, the word that sits on the guide lines */
const perfectionist = () => roleWord(PERFECTIONIST, PERFECTIONIST_PART);

/**
 * perfectionist's guide lines and their ticks, in page pixels: each line's
 * top, where the lines start and end, and the ticks' box
 */
const guideLines = () => {
  const word = perfectionist();
  const box = word.getBoundingClientRect();
  const lines = getComputedStyle(word, '::before');
  const ticks = getComputedStyle(word, '::after');
  const linesTop = box.top + parseFloat(lines.top);
  return {
    lines,
    ticks,
    tops: lines.backgroundPositionY
      .split(',')
      .map(offset => linesTop + parseFloat(offset)),
    thicknesses: lines.backgroundSize
      .split(',')
      .map(size => parseFloat(size.trim().split(' ')[1])),
    left: box.left + parseFloat(lines.left),
    right: box.right - parseFloat(lines.right),
    ticksLeft: box.left + parseFloat(ticks.left),
    ticksRight: box.right - parseFloat(ticks.right),
    ticksMiddle: box.top + parseFloat(ticks.top) + parseFloat(ticks.height) / 2,
  };
};

/** The grey wash's patches through critical thinker: where each is now, sideways */
const washOffsets = () =>
  getComputedStyle(roleWord(WASHED))
    .backgroundPositionX.split(',')
    .map(offset => parseFloat(offset));

/** The rainbow's flow and the grey wash's drifts */
const roleWordMotions = () =>
  [roleWord(RAVER), roleWord(WASHED)].flatMap(word => word.getAnimations());
/** Whether the rainbow and the grey wash all move, or all stand */
const roleWordsMove = () =>
  roleWordMotions().every(motion => motion.playState === 'running');
const roleWordsStand = () =>
  roleWordMotions().every(motion => motion.playState === 'paused');
/** Where the rainbow and the grey wash are now */
const roleWordLooks = () => JSON.stringify([rainbowOffset(), washOffsets()]);
/** Where the rainbow's flow is in its play, in milliseconds */
const flowTime = () => Number(roleWord(RAVER).getAnimations()[0].currentTime);

/** The colours a gradient is drawn in, leaving out where it fades to nothing */
const solidColours = (element: Element) =>
  gradientColours(element).filter(
    colour => !/rgba\([^)]*,\s*0\)$/.test(colour),
  );

/** Switch the page to ink with the seal, and wait for its fade to end. */
const switchToInk = async () => {
  await userEvent.click(seal());
  await expect.poll(pageIsInk).toBe(true);
  await wait(600);
};

/** Where an element sits inside another, in pixels from its top left corner, to a tenth */
const offsetIn = (element: Element, container: Element) => {
  const {left, top, width, height} = element.getBoundingClientRect();
  const {left: containerLeft, top: containerTop} =
    container.getBoundingClientRect();
  const tenth = (value: number) => Math.round(value * 10) / 10;
  return [left - containerLeft, top - containerTop, width, height].map(tenth);
};

/** How every element in About looks now, as a reader could tell */
const aboutLook = () =>
  Array.from(aboutSection().querySelectorAll('*')).map(element => {
    const style = getComputedStyle(element);
    return [
      style.color,
      style.backgroundColor,
      style.backgroundImage,
      style.transform,
      style.translate,
      style.rotate,
      style.scale,
      style.opacity,
      style.fontWeight,
      style.textDecorationLine,
      style.outlineStyle,
      // Where it sits in About
      JSON.stringify(offsetIn(element, aboutSection())),
    ].join(' ');
  });

describe('About section', () => {
  describe('with motion allowed', () => {
    beforeEach(async () => {
      await renderHomePage();
    });

    it('about-section:LAY-1 About shows the name, the punchline and the role words, top to bottom, each centred, with no section title', () => {
      const [name, line, roles] = parts();
      expect(name.getBoundingClientRect().bottom).toBeLessThanOrEqual(
        line.getBoundingClientRect().top,
      );
      expect(line.getBoundingClientRect().bottom).toBeLessThanOrEqual(
        roles.getBoundingClientRect().top,
      );
      // Each centred: on one centre line, the middle of the room About's content has
      const middle = contentMiddle(name.parentElement!);
      for (const part of parts()) {
        expect(Math.abs(centreX(part) - middle)).toBeLessThan(1);
        expect(getComputedStyle(part).textAlign).toBe('center');
      }
      if (isPhone()) {
        for (const item of roleItems()) {
          expect(Math.abs(centreX(item) - middle)).toBeLessThan(1);
        }
      }
      // No section title
      expect(aboutSection().querySelector('h2')).toBeNull();
      expect(aboutSection().textContent).not.toMatch(/^About/);
    });

    it('about-section:LAY-2 About is three fifths of the window tall, its content in the middle of the space below the header', () => {
      const {top, bottom, height} = aboutSection().getBoundingClientRect();
      expect(top).toBe(0);
      expect(Math.abs(height - window.innerHeight * 0.6)).toBeLessThanOrEqual(
        1,
      );
      const contentTop = aboutName().getBoundingClientRect().top;
      const contentBottom = roleList().getBoundingClientRect().bottom;
      const headerBottom = header().getBoundingClientRect().bottom;
      expect(
        Math.abs(
          (contentTop + contentBottom) / 2 - (headerBottom + bottom) / 2,
        ),
      ).toBeLessThan(2);
    });

    it('about-section:LAY-3 about-section:LAY-3-1 about-section:LAY-3-2 when the page opens, the Mars Workbench title shows in full in the window, below About', () => {
      expect(window.innerWidth).toBe(
        (isPhone() ? PHONE_SCREEN : DESKTOP_SCREEN).viewport.width,
      );
      const {top, bottom} = sectionTitle(WORKBENCH)
        .element()
        .getBoundingClientRect();
      expect(top).toBeGreaterThanOrEqual(
        aboutSection().getBoundingClientRect().bottom,
      );
      expect(bottom).toBeLessThanOrEqual(window.innerHeight);
    });

    it("about-section:LAY-4 about-section:LAY-4-1 about-section:LAY-4-2 desktop: About's content is centred on the sheet; phone: on the screen, between its margins", () => {
      if (isPhone()) {
        for (const part of parts()) {
          const {left, right} = part.getBoundingClientRect();
          expect(left).toBeGreaterThanOrEqual(16);
          expect(right).toBeLessThanOrEqual(window.innerWidth - 16);
          expect(Math.abs(centreX(part) - window.innerWidth / 2)).toBeLessThan(
            1,
          );
        }
      } else {
        const sheet = document.querySelector('main')!;
        for (const part of parts()) {
          expect(Math.abs(centreX(part) - centreX(sheet))).toBeLessThan(1);
        }
      }
    });

    it('about-section:NAME-1 the name is one line of small grey capitals with wide spacing', () => {
      const name = aboutName();
      expect(name.textContent).toBe('Liangjun (Mars) Chu');
      expect(lineCount(name)).toBe(1);
      const style = getComputedStyle(name);
      expect(style.textTransform).toBe('uppercase');
      expect(parseFloat(style.fontSize)).toBeLessThanOrEqual(13);
      expect(
        parseFloat(style.letterSpacing) / parseFloat(style.fontSize),
      ).toBeGreaterThanOrEqual(0.2);
      const {saturation, lightness} = hsl(style.color);
      expect(saturation).toBeLessThan(0.15);
      expect(lightness).toBeGreaterThan(0.25);
      expect(lightness).toBeLessThan(0.75);
    });

    it('about-section:PUN-1 the punchline reads its sentence, larger than the name and smaller than the section titles below', () => {
      const line = punchline();
      expect(line.textContent).toBe(
        'Crafting artifacts on an eternal journey of self exploration',
      );
      const size = parseFloat(getComputedStyle(line).fontSize);
      expect(size).toBeGreaterThan(
        parseFloat(getComputedStyle(aboutName()).fontSize),
      );
      expect(size).toBeLessThan(
        parseFloat(
          getComputedStyle(sectionTitle(WORKBENCH).element()).fontSize,
        ),
      );
    });

    it('about-section:ROLE-1 about-section:ROLE-1-1 about-section:ROLE-1-4 about-section:ROLE-1-5 about-section:ROLE-1-6 about-section:ROLE-1-7 the five role words, in order, each in its own lettering and colour, easy to read in both themes', async () => {
      expect(roleItems().map(spokenText)).toEqual(ROLE_WORDS);
      const sizeOf = (element: Element) =>
        parseFloat(getComputedStyle(element).fontSize);

      for (const theme of ['paper', 'ink']) {
        if (theme === 'ink') await switchToInk();
        const sheet = sheetColour();
        const ink = resolveColour('var(--ink)');

        // software engineer: square pixel letters, black in paper and white in ink
        const software = getComputedStyle(roleWord(SOFTWARE));
        expect(software.color).toBe(ink);
        expect(software.fontWeight).toBe('400');
        expect(sizeOf(roleWord(SOFTWARE))).toBe(18);

        // pragmatic perfectionist: two words, set unlike each other
        const pragmatic = getComputedStyle(
          roleWord(PERFECTIONIST, PRAGMATIC_PART),
        );
        // pragmatic: thin plain letters, in dark grey
        expect(pragmatic.fontWeight).toBe('300');
        expect(pragmatic.fontStyle).toBe('normal');
        expect(hsl(pragmatic.color).saturation).toBeLessThan(0.15);
        expect(pragmatic.color).not.toBe(ink);
        expect(contrast(pragmatic.color, sheet)).toBeGreaterThan(4.5);
        // perfectionist: Roman capitals of medium weight, black in paper and white in ink
        const carved = getComputedStyle(perfectionist());
        expect(carved.fontWeight).toBe('500');
        expect(carved.fontStyle).toBe('normal');
        expect(carved.color).toBe(ink);
        // It sits on two faint red guide lines, one above the other, a letter's height apart
        const {
          lines,
          ticks,
          tops,
          thicknesses,
          left: linesLeft,
          right: linesRight,
          ticksLeft,
          ticksRight,
          ticksMiddle,
        } = guideLines();
        const accent = resolveColour('var(--accent)');
        expect(lines.content).toBe('""');
        expect(lines.opacity).toBe('0.5');
        expect(gradientColours(perfectionist()).length).toBe(0);
        const lineColours = lines.backgroundImage.match(/rgba?\([^)]*\)/g);
        expect(new Set(lineColours)).toEqual(new Set([accent]));
        expect(lines.backgroundImage.match(/linear-gradient/g)).toHaveLength(2);
        expect(thicknesses).toEqual([1, 1]);
        const [upper, lower] = tops;
        const size = sizeOf(perfectionist());
        expect(lower - upper).toBeGreaterThan(0.4 * size);
        expect(lower - upper).toBeLessThan(0.8 * size);
        // The lines reach a little past the word at each end, without touching pragmatic
        const word = perfectionist().getBoundingClientRect();
        expect(linesLeft).toBeLessThan(word.left);
        expect(linesRight).toBeGreaterThan(word.right);
        expect(word.left - linesLeft).toBeLessThan(0.5 * size);
        expect(linesRight - word.right).toBeLessThan(0.5 * size);
        expect(linesLeft).toBeGreaterThan(
          roleWord(PERFECTIONIST, PRAGMATIC_PART).getBoundingClientRect().right,
        );
        // A small upright tick at each end of the lower line, inside the lines' ends
        expect(ticks.content).toBe('""');
        expect(ticks.opacity).toBe('0.5');
        for (const side of ['Left', 'Right'] as const) {
          expect(ticks[`border${side}Width`]).toBe('1px');
          expect(ticks[`border${side}Color`]).toBe(accent);
        }
        expect(ticks.borderTopWidth).toBe('0px');
        expect(ticks.borderBottomWidth).toBe('0px');
        expect(parseFloat(ticks.height)).toBeLessThan(0.4 * size);
        expect(Math.abs(ticksMiddle - lower)).toBeLessThan(1.5);
        expect(ticksLeft).toBeGreaterThan(linesLeft);
        expect(ticksLeft).toBeLessThan(word.left);
        expect(ticksRight).toBeLessThan(linesRight);
        expect(ticksRight).toBeGreaterThan(word.right);
        // Where a line meets a letter, the letter shows over it: the lines are drawn behind the word's letters
        expect(getComputedStyle(perfectionist()).isolation).toBe('isolate');
        expect(lines.zIndex).toBe('-1');
        expect(ticks.zIndex).toBe('-1');

        // critical thinker: plain bold letters, about as bold as raver's, black in paper and white in ink
        const washed = getComputedStyle(roleWord(WASHED));
        const raverWeight = Number(
          getComputedStyle(roleWord(RAVER)).fontWeight,
        );
        expect(
          Math.abs(Number(washed.fontWeight) - raverWeight),
        ).toBeLessThanOrEqual(100);
        expect(washed.fontStyle).toBe('normal');
        expect(washed.fontFamily).toBe(
          getComputedStyle(roleWord(RAVER)).fontFamily,
        );
        expect(washed.backgroundColor).toBe(ink);
        // Every layer shows only through the letters
        expect(new Set(washed.backgroundClip.split(', '))).toEqual(
          new Set(['text']),
        );
        expect(washed.webkitTextFillColor).toBe('rgba(0, 0, 0, 0)');
        // with a few soft patches of grey, fading the letters toward the colour of the page
        expect(
          washed.backgroundImage.match(/radial-gradient/g)?.length,
        ).toBeGreaterThanOrEqual(2);
        const greys = solidColours(roleWord(WASHED));
        expect(greys.length).toBeGreaterThanOrEqual(2);
        for (const grey of greys) {
          expect(hsl(grey).saturation).toBeLessThan(0.15);
          expect(contrast(grey, sheet)).toBeLessThan(contrast(ink, sheet));
          // and never so far that the letters fade into the page
          expect(contrast(grey, sheet)).toBeGreaterThan(WASH_READABLE_CONTRAST);
        }

        // code artist: an italic in a gold that shades from dark to light and back
        const gilded = getComputedStyle(roleWord(GILDED));
        expect(gilded.fontStyle).toBe('italic');
        expect(gilded.fontWeight).toBe('600');
        expect(gilded.backgroundClip).toBe('text');
        const golds = gradientColours(roleWord(GILDED));
        expect(golds.length).toBeGreaterThanOrEqual(3);
        for (const gold of golds) {
          const {hue, saturation} = hsl(gold);
          expect(hue).toBeGreaterThan(35);
          expect(hue).toBeLessThan(55);
          expect(saturation).toBeGreaterThan(0.4);
          expect(contrast(gold, sheet)).toBeGreaterThan(READABLE_CONTRAST);
        }
        const shades = golds.map(gold => hsl(gold).lightness);
        // Dark to light, then back to dark: lighter up to the lightest, darker after it
        const lightest = shades.indexOf(Math.max(...shades));
        expect(lightest).toBeGreaterThan(0);
        expect(lightest).toBeLessThan(shades.length - 1);
        shades.slice(1).forEach((shade, index) => {
          if (index < lightest) {
            expect(shade).toBeGreaterThan(shades[index]);
          } else {
            expect(shade).toBeLessThan(shades[index]);
          }
        });
        expect(shades[0]).toBe(shades.at(-1));

        // raver: bold spaced letters in the rainbow, one rainbow about as wide as the word
        const raver = getComputedStyle(roleWord(RAVER));
        expect(raver.fontWeight).toBe('700');
        expect(
          parseFloat(raver.letterSpacing) / parseFloat(raver.fontSize),
        ).toBeGreaterThanOrEqual(0.03);
        expect(raver.backgroundClip).toBe('text');
        const rainbow = gradientColours(roleWord(RAVER));
        const hues = rainbow.slice(0, 6).map(colour => hsl(colour).hue);
        // From pink to violet: pink, then up the hues from orange to violet
        expect(hues[0]).toBeGreaterThan(320);
        for (let index = 2; index < hues.length; index++) {
          expect(hues[index]).toBeGreaterThan(hues[index - 1]);
        }
        expect(hues[5]).toBeGreaterThan(240);
        expect(hues[5]).toBeLessThan(290);
        for (const colour of rainbow) {
          expect(contrast(colour, sheet)).toBeGreaterThan(READABLE_CONTRAST);
        }
        const rainbowWidth = parseFloat(raver.backgroundSize);
        const wordWidth = roleWord(RAVER).getBoundingClientRect().width;
        expect(rainbowWidth / wordWidth).toBeGreaterThan(0.75);
        expect(rainbowWidth / wordWidth).toBeLessThan(1.25);
      }
    });

    it('about-section:ROLE-2 about-section:ROLE-2-1 about-section:ROLE-2-2 desktop: the five role words on one line, a thin upright line between each two; phone: one to a line, with no lines', () => {
      const items = roleItems();
      expect(items).toHaveLength(5);
      const separators = items.map(
        item => getComputedStyle(item, '::before').content,
      );
      if (isPhone()) {
        expect(separators).toEqual(Array(5).fill('none'));
        items.slice(1).forEach((item, index) => {
          expect(item.getBoundingClientRect().top).toBeGreaterThanOrEqual(
            items[index].getBoundingClientRect().bottom - 1,
          );
        });
        return;
      }
      expect(separators).toEqual(['none', ...Array(4).fill('"｜"')]);
      for (const item of items.slice(1)) {
        const separator = getComputedStyle(item, '::before');
        expect(separator.fontWeight).toBe('300');
        expect(separator.color).toBe(resolveColour('var(--ink-faint)'));
      }
      const middles = items.map(item => {
        const {top, height} = item.getBoundingClientRect();
        return top + height / 2;
      });
      expect(Math.max(...middles) - Math.min(...middles)).toBeLessThan(8);
      items.slice(1).forEach((item, index) => {
        expect(item.getBoundingClientRect().left).toBeGreaterThanOrEqual(
          items[index].getBoundingClientRect().right - 1,
        );
      });
    });

    it('about-section:MO-1 the rainbow flows through raver from left to right from the moment the page opens, one rainbow about every 2.6 s, at an even pace, the word never changing size or place', async () => {
      const [flow, ...others] = roleWord(RAVER).getAnimations();
      expect(others).toEqual([]);
      const timing = flow.effect!.getComputedTiming();
      expect(timing.duration).toBe(2600);
      expect(timing.iterations).toBe(Infinity);
      expect(timing.easing).toBe('linear');
      expect(flow.playState).toBe('running');
      const word = JSON.stringify(roleWord(RAVER).getBoundingClientRect());

      const samples = await trackRainbow(500);
      const steps = samples
        .slice(1)
        .map((offset, index) => offset - samples[index])
        // A wrap back to the start, once a whole rainbow has passed
        .filter(step => step > -10);
      // Left to right, at an even pace
      expect(steps.every(step => step >= 0)).toBe(true);
      expect(samples.at(-1)).not.toBe(samples[0]);
      // One whole rainbow per 2.6 s: its width over the flow's length
      const rainbowWidth = parseFloat(
        getComputedStyle(roleWord(RAVER)).backgroundSize,
      );
      const at = (milliseconds: number) => {
        flow.currentTime = milliseconds;
        return rainbowOffset();
      };
      expect(at(650) - at(0)).toBeCloseTo(rainbowWidth / 4, 0);
      expect(at(1300) - at(650)).toBeCloseTo(rainbowWidth / 4, 0);
      expect(JSON.stringify(roleWord(RAVER).getBoundingClientRect())).toBe(
        word,
      );
    });

    it('about-section:MO-4 the grey wash drifts through critical thinker from the moment the page opens, each patch along the word and back in 6 to 12 s at a pace of its own, the word never changing size or place', async () => {
      const word = roleWord(WASHED);
      const drifts = word.getAnimations();
      expect(drifts.length).toBeGreaterThanOrEqual(2);
      const durations = drifts.map(drift => {
        const timing = drift.effect!.getComputedTiming();
        expect(drift.playState).toBe('running');
        expect(timing.iterations).toBe(Infinity);
        // As long to come back as to go along
        expect(timing.direction).toBe('alternate');
        expect(timing.duration).toBeGreaterThanOrEqual(6000);
        expect(timing.duration).toBeLessThanOrEqual(12000);
        return timing.duration as number;
      });
      // Each at a pace of its own, never falling into step: no two paces a whole number of times the other
      durations.forEach((first, index) => {
        for (const second of durations.slice(index + 1)) {
          const ratio = Math.max(first, second) / Math.min(first, second);
          expect(Math.abs(ratio - Math.round(ratio))).toBeGreaterThan(0.05);
        }
      });
      const place = JSON.stringify(word.getBoundingClientRect());
      // The wash moves while the page is open
      const before = washOffsets();
      await wait(400);
      expect(washOffsets()).not.toEqual(before);
      expect(JSON.stringify(word.getBoundingClientRect())).toBe(place);
      // Each patch goes along the word: from where it starts to where it turns, a good part of the word's width
      const width = word.getBoundingClientRect().width;
      const offsetsAt = (moment: 'start' | 'turn') => {
        for (const drift of drifts) {
          const {duration} = drift.effect!.getComputedTiming();
          drift.currentTime = moment === 'start' ? 0 : (duration as number) - 1;
        }
        return washOffsets();
      };
      const starts = offsetsAt('start');
      const turns = offsetsAt('turn');
      expect(starts).toHaveLength(drifts.length);
      starts.forEach((start, index) => {
        expect(Math.abs(turns[index] - start)).toBeGreaterThan(width / 3);
      });
      expect(JSON.stringify(word.getBoundingClientRect())).toBe(place);
    });

    it('about-section:MO-5 nothing in About moves but the rainbow and the grey wash: nothing comes in when the page opens, and perfectionist and its guide lines stay still', async () => {
      const moving = [roleWord(RAVER), roleWord(WASHED)];
      const othersMoving = () =>
        aboutSection()
          .getAnimations({subtree: true})
          .filter(animation => {
            const target = (animation.effect as KeyframeEffect).target;
            return !moving.includes(target as HTMLElement);
          });
      expect(othersMoving()).toEqual([]);
      const perfectionistLook = () =>
        JSON.stringify([perfectionist().getBoundingClientRect(), guideLines()]);
      const before = perfectionistLook();
      for (let check = 0; check < 5; check++) {
        await wait(200);
        expect(othersMoving()).toEqual([]);
      }
      expect(perfectionistLook()).toBe(before);
    });

    it('about-section:MO-7 about-section:MO-7-1 about-section:MO-7-2 scrolled out of the window, or with the reader in another window or app, the rainbow and the grey wash stand where they are, and go on from there once each is over', async () => {
      // The rainbow and the grey wash have started, and the page shows where they are
      await expect.poll(roleWordsMove).toBe(true);
      await nextFrames(2);
      // MO-7-1: the role words scrolled out of the window
      const {bottom} = roleList().getBoundingClientRect();
      await scrollToInstantly(window.scrollY + bottom + 10);
      await expect.poll(roleWordsStand).toBe(true);
      // Their look is read once the page has drawn them standing
      await nextFrames(2);
      const scrolledAway = roleWordLooks();
      const stoodAt = flowTime();
      await wait(400);
      expect(roleWordLooks()).toBe(scrolledAway);
      await scrollToInstantly(0);
      await expect.poll(roleWordsMove).toBe(true);
      await wait(200);
      expect(roleWordLooks()).not.toBe(scrolledAway);
      expect(flowTime()).toBeGreaterThan(stoodAt);
      expect(flowTime()).toBeLessThan(stoodAt + 1000);

      // MO-7-2: the reader in another window or app
      await leaveWindow();
      await expect.poll(roleWordsStand).toBe(true);
      await nextFrames(2);
      const leftFor = roleWordLooks();
      const leftAt = flowTime();
      await wait(400);
      expect(roleWordLooks()).toBe(leftFor);
      await comeBackToWindow();
      await expect.poll(roleWordsMove).toBe(true);
      await wait(200);
      expect(roleWordLooks()).not.toBe(leftFor);
      expect(flowTime()).toBeGreaterThan(leftAt);
      expect(flowTime()).toBeLessThan(leftAt + 1000);
    });

    it("about-section:MO-6 when the theme switches, About's colours change with the page, the grey wash takes the new theme's greys, and the rainbow and the grey wash both keep moving", async () => {
      const [flow] = roleWord(RAVER).getAnimations();
      const drifts = roleWord(WASHED).getAnimations();
      const colours = () => ({
        name: getComputedStyle(aboutName()).color,
        punchline: getComputedStyle(punchline()).color,
        gold: gradientColours(roleWord(GILDED)).join(),
        rainbow: gradientColours(roleWord(RAVER)).join(),
        washLetters: getComputedStyle(roleWord(WASHED)).backgroundColor,
        wash: solidColours(roleWord(WASHED)).join(),
      });
      const paper = colours();
      await userEvent.click(seal());
      // The name fades with the rest of the page (home.md MO-5)
      expect(
        aboutName()
          .getAnimations()
          .map(animation => (animation as CSSTransition).transitionProperty),
      ).toContain('color');
      await expect.poll(pageIsInk).toBe(true);
      await wait(600);
      const ink = colours();
      for (const key of Object.keys(paper) as (keyof typeof paper)[]) {
        expect(ink[key]).not.toBe(paper[key]);
      }
      // The wash's greys are ink's: darker than its letters, toward the page
      for (const grey of solidColours(roleWord(WASHED))) {
        expect(contrast(grey, sheetColour())).toBeLessThan(
          contrast(resolveColour('var(--ink)'), sheetColour()),
        );
      }
      expect(roleWord(RAVER).getAnimations()).toEqual([flow]);
      expect(flow.playState).toBe('running');
      expect(roleWord(WASHED).getAnimations()).toEqual(drifts);
      for (const drift of drifts) expect(drift.playState).toBe('running');
      const samples = await trackRainbow(300);
      expect(new Set(samples).size).toBeGreaterThan(1);
      const washBefore = washOffsets();
      await wait(300);
      expect(washOffsets()).not.toEqual(washBefore);
    });

    it('about-section:R1 nothing in About responds to the reader: pointing, clicking, tapping or pressing a key changes nothing', async () => {
      const focusable = aboutSection().querySelectorAll(
        'a, button, input, select, textarea, [tabindex], [contenteditable]',
      );
      expect(focusable).toHaveLength(0);
      const motions = aboutSection().getAnimations({subtree: true});
      // The rainbow and the grey wash held still, so the look compares at one moment
      for (const motion of motions) motion.pause();
      const before = aboutLook();
      for (const target of [aboutName(), punchline(), ...roleItems()]) {
        await userEvent.hover(target);
        await nextFrames(3);
        expect(aboutLook()).toEqual(before);
        await userEvent.click(target);
        await nextFrames(3);
        expect(aboutLook()).toEqual(before);
      }
      // Keys that move the page itself, such as the space bar, are the page's,
      // not About's. Tab comes last: it moves the focus past About, and Enter
      // there would follow the next link, such as a product card's View more
      for (const key of ['{Enter}', '{Escape}', 'a', '{Tab}']) {
        await userEvent.keyboard(key);
        await nextFrames(3);
        expect(aboutSection().contains(document.activeElement)).toBe(false);
        expect(aboutLook()).toEqual(before);
      }
      expect(aboutSection().getAnimations({subtree: true})).toEqual(motions);
    });
  });

  describe('under reduced motion', () => {
    beforeEach(async () => {
      await commands.emulateMedia({reducedMotion: 'reduce'});
      await renderHomePage();
    });

    afterEach(async () => {
      await commands.emulateMedia({reducedMotion: 'no-preference'});
    });

    it('about-section:MO-1-1 the rainbow stands still', async () => {
      expect(roleWord(RAVER).getAnimations()).toEqual([]);
      const samples = await trackRainbow(400);
      expect(new Set(samples).size).toBe(1);
      expect(gradientColours(roleWord(RAVER)).length).toBeGreaterThanOrEqual(6);
    });

    it('about-section:MO-4-1 the grey wash stands still where it starts', async () => {
      expect(roleWord(WASHED).getAnimations()).toEqual([]);
      const still = washOffsets();
      expect(solidColours(roleWord(WASHED)).length).toBeGreaterThanOrEqual(2);
      await wait(400);
      expect(washOffsets()).toEqual(still);
      // Where it starts: where the drift sets out from once motion is allowed
      await commands.emulateMedia({reducedMotion: 'no-preference'});
      await expect
        .poll(() => roleWord(WASHED).getAnimations().length)
        .toBeGreaterThan(0);
      for (const drift of roleWord(WASHED).getAnimations()) {
        drift.pause();
        drift.currentTime = 0;
      }
      expect(washOffsets()).toEqual(still);
    });
  });
});
