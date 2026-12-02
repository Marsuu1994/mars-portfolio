// Spec: design/specs/about-section.md
import {afterEach, beforeEach, describe, expect, it} from 'vitest';
import {commands, userEvent} from 'vitest/browser';
import {SECTIONS} from '@/content/sections';
import {
  aboutName,
  aboutSection,
  contrast,
  crackedPieces,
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
  header,
  isPhone,
  nextFrames,
  pageIsInk,
  rail,
  renderHomePage,
  resolveColour,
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
  'imperfect perfectionist',
  'pragmatic thinker',
  'code artist',
  'raver',
];
const [SOFTWARE, CRACKED, PLAIN, GILDED, RAVER] = [0, 1, 2, 3, 4];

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

    it('LAY-1 About shows the name, the punchline and the role words, top to bottom, each centred, with no section title', () => {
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

    it('LAY-2 About is three fifths of the window tall, its content in the middle of the space below the header', () => {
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

    it('LAY-3 when the page opens, the Mars Workbench title shows in full in the window, below About', () => {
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

    it("LAY-4 desktop: About's content is centred on the sheet; phone: between the left margin and the rail, a little left of the middle", () => {
      if (isPhone()) {
        const railLeft = rail().element().getBoundingClientRect().left;
        for (const part of parts()) {
          const {left, right} = part.getBoundingClientRect();
          expect(left).toBeGreaterThanOrEqual(16);
          expect(right).toBeLessThanOrEqual(railLeft);
          const middle = window.innerWidth / 2;
          expect(centreX(part)).toBeLessThan(middle - 2);
          expect(centreX(part)).toBeGreaterThan(middle - 20);
        }
      } else {
        const sheet = document.querySelector('main')!;
        for (const part of parts()) {
          expect(Math.abs(centreX(part) - centreX(sheet))).toBeLessThan(1);
        }
      }
    });

    it('NAME-1 the name is one line of small grey capitals with wide spacing', () => {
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

    it('PUN-1 the punchline reads its sentence, larger than the name and smaller than the section titles below', () => {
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

    it('ROLE-1 the five role words, in order, each in its own lettering and colour, easy to read in both themes', async () => {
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

        // imperfect perfectionist: cracked into pieces that don't quite line up, one a shade lighter, no other colour
        const pieces = crackedPieces();
        expect(pieces.length).toBeGreaterThanOrEqual(3);
        const whole = roleWord(CRACKED).getBoundingClientRect();
        const placements = new Set<string>();
        for (const piece of pieces) {
          expect(piece.textContent).toBe(ROLE_WORDS[CRACKED]);
          const style = getComputedStyle(piece);
          expect(style.clipPath).toMatch(/^polygon/);
          placements.add(`${style.translate} ${style.rotate}`);
          const box = piece.getBoundingClientRect();
          expect(Math.abs(box.left - whole.left)).toBeLessThan(2);
          expect(Math.abs(box.top - whole.top)).toBeLessThan(2);
          expect(hsl(style.color).saturation).toBeLessThan(0.15);
        }
        expect(placements.size).toBe(pieces.length);
        const pieceColours = pieces.map(piece => getComputedStyle(piece).color);
        expect(pieceColours.filter(colour => colour === ink)).toHaveLength(
          pieces.length - 1,
        );
        const lighter = pieceColours.find(colour => colour !== ink)!;
        expect(contrast(lighter, sheet)).toBeLessThan(contrast(ink, sheet));
        expect(contrast(lighter, sheet)).toBeGreaterThan(READABLE_CONTRAST);
        expect(getComputedStyle(roleWord(CRACKED)).fontWeight).toBe('600');

        // pragmatic thinker: the plainest, thin plain letters in dark grey
        const plain = getComputedStyle(roleWord(PLAIN));
        expect(plain.fontWeight).toBe('300');
        expect(plain.fontStyle).toBe('normal');
        expect(hsl(plain.color).saturation).toBeLessThan(0.15);
        expect(plain.color).not.toBe(ink);
        expect(contrast(plain.color, sheet)).toBeGreaterThan(4.5);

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

    it('ROLE-2 desktop: the five role words on one line, a thin upright line between each two; phone: one to a line, with no lines', () => {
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

    it('MO-1 the rainbow flows through raver from left to right from the moment the page opens, one rainbow about every 2.6 s, at an even pace, the word never changing size or place', async () => {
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

    it('MO-2 nothing else in About moves: nothing comes in when the page opens, and the cracked word stays still', async () => {
      const raver = roleWord(RAVER);
      const othersMoving = () =>
        aboutSection()
          .getAnimations({subtree: true})
          .filter(animation => {
            const target = (animation.effect as KeyframeEffect).target;
            return target !== raver;
          });
      expect(othersMoving()).toEqual([]);
      const pieces = () =>
        crackedPieces().map(piece =>
          JSON.stringify(piece.getBoundingClientRect()),
        );
      const before = pieces();
      for (let check = 0; check < 5; check++) {
        await wait(200);
        expect(othersMoving()).toEqual([]);
      }
      expect(pieces()).toEqual(before);
    });

    it("MO-3 when the theme switches, About's colours change with the page and the rainbow keeps flowing", async () => {
      const [flow] = roleWord(RAVER).getAnimations();
      const colours = () => ({
        name: getComputedStyle(aboutName()).color,
        punchline: getComputedStyle(punchline()).color,
        gold: gradientColours(roleWord(GILDED)).join(),
        rainbow: gradientColours(roleWord(RAVER)).join(),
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
      expect(roleWord(RAVER).getAnimations()).toEqual([flow]);
      expect(flow.playState).toBe('running');
      const samples = await trackRainbow(300);
      expect(new Set(samples).size).toBeGreaterThan(1);
    });

    it('R1 nothing in About responds to the reader: pointing, clicking, tapping or pressing a key changes nothing', async () => {
      const focusable = aboutSection().querySelectorAll(
        'a, button, input, select, textarea, [tabindex], [contenteditable]',
      );
      expect(focusable).toHaveLength(0);
      const [flow] = roleWord(RAVER).getAnimations();
      // The rainbow held still, so the look compares at one moment
      flow.pause();
      const before = aboutLook();
      for (const target of [aboutName(), punchline(), ...roleItems()]) {
        await userEvent.hover(target);
        await nextFrames(3);
        expect(aboutLook()).toEqual(before);
        await userEvent.click(target);
        await nextFrames(3);
        expect(aboutLook()).toEqual(before);
      }
      // Keys that move the page itself, such as the space bar, are the page's, not About's
      for (const key of ['{Tab}', '{Enter}', '{Escape}', 'a']) {
        await userEvent.keyboard(key);
        await nextFrames(3);
        expect(aboutSection().contains(document.activeElement)).toBe(false);
        expect(aboutLook()).toEqual(before);
      }
      expect(
        aboutSection()
          .getAnimations({subtree: true})
          .filter(animation => animation !== flow),
      ).toEqual([]);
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

    it('MO-1 the rainbow stands still', async () => {
      expect(roleWord(RAVER).getAnimations()).toEqual([]);
      const samples = await trackRainbow(400);
      expect(new Set(samples).size).toBe(1);
      expect(gradientColours(roleWord(RAVER)).length).toBeGreaterThanOrEqual(6);
    });
  });
});
