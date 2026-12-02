/**
 * Helpers for the About section's component tests: find its parts the way a
 * reader does, and read the colours they are drawn in.
 */
import {page} from 'vitest/browser';
import {ROLE_WORDS_LABEL} from '@/components/site/about-section/constants';
import {SECTIONS} from '@/content/sections';

const [ABOUT] = SECTIONS;

/** About's box: the first section, found by its address */
export const aboutSection = () =>
  document.getElementById(ABOUT.id) as HTMLElement;

export const aboutName = () => page.getByRole('heading', {level: 1}).element();

/** The punchline: the paragraph in About */
export const punchline = () => aboutSection().querySelector('p')!;

export const roleList = () =>
  page.getByRole('list', {name: ROLE_WORDS_LABEL}).element();

/** The role words' items, in order */
export const roleItems = () =>
  page
    .getByRole('list', {name: ROLE_WORDS_LABEL})
    .getByRole('listitem')
    .elements();

/** What draws a role word: the element its lettering is set on */
export const roleWord = (index: number) =>
  roleItems()[index].firstElementChild as HTMLElement;

/** The pieces the cracked word is drawn in: every copy of it a reader sees */
export const crackedPieces = () =>
  Array.from(roleWord(1).querySelectorAll('[aria-hidden="true"]')).filter(
    piece => getComputedStyle(piece).visibility !== 'hidden',
  ) as HTMLElement[];

/** An `rgb(…)` colour's red, green and blue, from 0 to 255 */
export const channels = (colour: string) =>
  (colour.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number);

const relativeLuminance = (colour: string) => {
  const [red, green, blue] = channels(colour).map(value => {
    const share = value / 255;
    return share <= 0.03928 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
};

/** The WCAG contrast ratio between two colours */
export const contrast = (first: string, second: string) => {
  const [lighter, darker] = [
    relativeLuminance(first),
    relativeLuminance(second),
  ].sort((a, b) => b - a);
  return (lighter + 0.05) / (darker + 0.05);
};

/** A colour's hue in degrees, its saturation and its lightness, each from 0 to 1 */
export const hsl = (colour: string) => {
  const [red, green, blue] = channels(colour).map(value => value / 255);
  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);
  const lightness = (max + min) / 2;
  const chroma = max - min;
  if (chroma === 0) return {hue: 0, saturation: 0, lightness};
  const saturation = chroma / (1 - Math.abs(2 * lightness - 1));
  const sector =
    max === red
      ? ((green - blue) / chroma + 6) % 6
      : max === green
        ? (blue - red) / chroma + 2
        : (red - green) / chroma + 4;
  return {hue: sector * 60, saturation, lightness};
};

/** The colours a gradient is drawn in, in order, as `rgb(…)` */
export const gradientColours = (element: Element) =>
  getComputedStyle(element).backgroundImage.match(/rgba?\([^)]*\)/g) ?? [];

/** The colour of the paper the sections sit on */
export const sheetColour = () => {
  const probe = document.createElement('i');
  probe.style.color = 'var(--sheet)';
  document.body.append(probe);
  const colour = getComputedStyle(probe).color;
  probe.remove();
  return colour;
};

/** How many lines a block of text takes, from where its words are drawn */
export const lineCount = (element: Element) => {
  const range = document.createRange();
  range.selectNodeContents(element);
  const tops = new Set(
    Array.from(range.getClientRects())
      .filter(({width}) => width > 0)
      .map(({top}) => Math.round(top)),
  );
  return tops.size;
};
