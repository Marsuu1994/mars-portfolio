// Spec: design/specs/product-case-page.md
import {beforeEach, describe, expect, it} from 'vitest';
import {userEvent} from 'vitest/browser';
import {ProductCaseSlug} from '@/content/productSection';
import {HOME_PATH, SectionId} from '@/content/sections';
import {
  article,
  articleBody,
  articleHead,
  articleTitle,
  backToSection,
  caseBrand,
  casePageOf,
  hero,
  moreCaseLinks,
  moreCases,
  renderCasePage,
} from '../../../../test/component/casePage';
import {
  drawnPixels,
  header,
  isPhone,
  nextFrames,
  pageIsInk,
  resolveColour,
  scrollToInstantly,
  seal,
} from '../../../../test/component/homePage';
import {readingTimeLabel} from './constants';
import {readingMinutes} from './readingMinutes';

/** The case whose page most tests open: its body holds every kind of block */
const ENGINEERING = ProductCaseSlug.SpecBoundAutonomy;

const boxOf = (element: Element) => element.getBoundingClientRect();
const styleOf = (element: Element) => getComputedStyle(element);
const fontSizeOf = (element: Element) => parseFloat(styleOf(element).fontSize);
/** The font family a theme variable names, as the browser resolves it */
const familyOf = (variable: string) => {
  const probe = document.createElement('i');
  probe.style.fontFamily = `var(${variable})`;
  document.body.append(probe);
  const family = getComputedStyle(probe).fontFamily;
  probe.remove();
  return family;
};

/** Whether an element is set in the page's serif, sans or mono */
const isSetIn = (element: Element, face: 'serif' | 'sans' | 'mono') =>
  styleOf(element).fontFamily === familyOf(`--font-${face}`);

/** The first element in the body that `selector` finds */
const inBody = (selector: string) =>
  articleBody().querySelector(selector) as HTMLElement;

describe('product case page', () => {
  describe('with motion allowed', () => {
    beforeEach(async () => {
      await renderCasePage(ENGINEERING);
    });

    it('product-case-page:HD-1 product-case-page:HD-2 product-case-page:HD-2-1 product-case-page:HD-2-2 product-case-page:A3 the header stays at the top: the brand leading home, the way back to the section, the seal', async () => {
      const bar = header();
      const parts = [
        caseBrand().element(),
        backToSection().element(),
        seal().element(),
      ];
      for (const part of parts) expect(bar.contains(part)).toBe(true);
      for (let i = 1; i < parts.length; i++) {
        expect(boxOf(parts[i]).left).toBeGreaterThanOrEqual(
          boxOf(parts[i - 1]).right,
        );
      }
      expect(caseBrand().element().getAttribute('href')).toBe(HOME_PATH);
      expect(backToSection().element().getAttribute('href')).toBe(
        `${HOME_PATH}#${SectionId.Workbench}`,
      );
      // A red dot, with Mars beside it on desktop only
      const [dot, name] = Array.from(caseBrand().element().children);
      expect(styleOf(dot).backgroundColor).toBe(resolveColour('var(--accent)'));
      expect(name.textContent).toBe('Mars');
      expect(name.getClientRects().length > 0).toBe(!isPhone());

      await scrollToInstantly(1500);
      expect(window.scrollY).toBeGreaterThan(1000);
      expect(Math.abs(boxOf(bar).top)).toBeLessThan(1);
    });

    it('product-case-page:HD-2-3 pressing the seal switches the whole page to the other theme', async () => {
      expect(pageIsInk()).toBe(false);
      await userEvent.click(seal());
      await expect.poll(() => pageIsInk()).toBe(true);
    });

    it('product-case-page:ART-1 product-case-page:ART-3 the page shows the head, the hero, the body and more cases, from top to bottom; the head is the card name after a red dot, the title in the largest text, the lede and the byline', () => {
      const {entry, article: caseArticle} = casePageOf(ENGINEERING);
      const {
        card,
        productCase: {title: caseTitle, description},
      } = entry;
      const parts = [
        articleHead(),
        hero(),
        articleBody(),
        moreCases().element(),
      ];
      for (let i = 1; i < parts.length; i++) {
        expect(boxOf(parts[i]).top).toBeGreaterThanOrEqual(
          boxOf(parts[i - 1]).bottom,
        );
      }
      const [kicker, title, lede, byline] = Array.from(articleHead().children);
      expect(kicker.textContent).toBe(card.name);
      expect(styleOf(kicker.firstElementChild!).backgroundColor).toBe(
        resolveColour('var(--accent)'),
      );
      expect(title).toBe(articleTitle().element());
      expect(title.textContent).toBe(caseTitle);
      expect(lede.textContent).toBe(description);
      // The title is the largest text on the page
      const titleSize = fontSizeOf(title);
      for (const text of document.querySelectorAll('p, h2, li, blockquote')) {
        expect(fontSizeOf(text)).toBeLessThan(titleSize);
      }
      const [avatar] = Array.from(byline.children);
      expect(styleOf(avatar).backgroundColor).toBe(
        resolveColour('var(--accent)'),
      );
      expect(byline.textContent).toContain('Mars Chu');
      expect(byline.textContent).toContain(
        readingTimeLabel(readingMinutes(caseArticle.body)),
      );
      expect(byline.textContent).toMatch(/\d+ min read$/);
    });

    it('product-case-page:ART-2 product-case-page:ART-2-1 product-case-page:ART-2-2 the article sits in one column in the middle of the sheet on desktop, narrower than the sheet, and across a phone screen with the same margin on each side', () => {
      const column = boxOf(article());
      const sheet = boxOf(document.querySelector('main')!);
      const leftMargin = column.left - sheet.left;
      const rightMargin = sheet.right - column.right;
      expect(leftMargin).toBeGreaterThan(0);
      expect(Math.abs(leftMargin - rightMargin)).toBeLessThan(1);
      if (isPhone()) {
        expect(leftMargin).toBeLessThan(30);
      } else {
        expect(column.width).toBeLessThan(sheet.width - 120);
      }
    });

    it('product-case-page:ART-4 product-case-page:ART-5-3 the hero, figures and pictures are as wide as the text, framed, with their captions centred under them', () => {
      const {
        entry: {productCase},
      } = casePageOf(ENGINEERING);
      const heroDrawing = hero().querySelector('svg[role="img"]')!;
      expect(heroDrawing.getAttribute('aria-label')).toBe(
        productCase.drawingLabel,
      );
      const figures = [
        hero(),
        ...Array.from(articleBody().querySelectorAll(':scope > figure')).filter(
          figure => figure.querySelector('svg, img'),
        ),
      ];
      expect(figures.length).toBeGreaterThan(1);
      const textWidth = boxOf(articleBody().querySelector('p')!).width;
      for (const figure of figures) {
        const [frame, caption] = Array.from(figure.children);
        expect(Math.abs(boxOf(frame).width - textWidth)).toBeLessThan(1);
        expect(parseFloat(styleOf(frame).borderTopWidth)).toBeGreaterThan(0);
        expect(caption.tagName).toBe('FIGCAPTION');
        expect(styleOf(caption).textAlign).toBe('center');
        expect(boxOf(caption).top).toBeGreaterThanOrEqual(boxOf(frame).bottom);
      }
    });

    it('product-case-page:ART-5 product-case-page:ART-5-1 product-case-page:ART-5-2 product-case-page:ART-5-4 body text in a large serif, headings in bold sans, quotes in italic behind a red rule, code in mono on a tint', () => {
      const paragraph = inBody('p');
      const textSize = fontSizeOf(paragraph);
      expect(isSetIn(paragraph, 'serif')).toBe(true);
      expect(textSize).toBeGreaterThan(fontSizeOf(document.body));

      const heading = inBody('h2');
      expect(isSetIn(heading, 'sans')).toBe(true);
      expect(Number(styleOf(heading).fontWeight)).toBeGreaterThanOrEqual(600);
      expect(fontSizeOf(heading)).toBeGreaterThan(textSize);

      const quote = inBody('blockquote');
      expect(styleOf(quote).fontStyle).toBe('italic');
      expect(fontSizeOf(quote)).toBeGreaterThan(textSize);
      expect(parseFloat(styleOf(quote).borderLeftWidth)).toBeGreaterThan(1);
      expect(styleOf(quote).borderLeftColor).toBe(
        resolveColour('var(--accent)'),
      );

      const tint = resolveColour('var(--tint)');
      const code = inBody('pre');
      const codeBlock = code.parentElement!;
      const note = codeBlock.querySelector('figcaption')!;
      expect(isSetIn(code, 'mono')).toBe(true);
      expect(styleOf(codeBlock).backgroundColor).toBe(tint);
      expect(boxOf(note).bottom).toBeLessThanOrEqual(boxOf(code).top);

      const word = inBody('p code');
      expect(isSetIn(word, 'mono')).toBe(true);
      expect(styleOf(word).backgroundColor).toBe(tint);
      const bold = inBody('p strong');
      expect(Number(styleOf(bold).fontWeight)).toBeGreaterThanOrEqual(600);
      // In the text, the marks themselves don't show
      for (const text of articleBody().querySelectorAll('p, li')) {
        expect(text.textContent).not.toMatch(/`|\*\*/);
      }
    });

    it('product-case-page:MORE-1 product-case-page:MORE-1-1 product-case-page:MORE-1-2 product-case-page:MORE-2 More from Mars Workbench shows the other three cases in the section order, each with its drawing, card name, title and description: three in a row on desktop, one under the other on a phone; each leads to its page', () => {
      const {others} = casePageOf(ENGINEERING);
      const links = moreCaseLinks();
      expect(links).toHaveLength(3);
      expect(links.map(link => link.getAttribute('href'))).toEqual(
        others.map(({productCase}) => productCase.href),
      );
      expect(others.map(({card}) => card.name)).toEqual([
        'Design',
        'Product',
        'Future',
      ]);
      links.forEach((link, index) => {
        const {
          card,
          productCase: {title, description},
        } = others[index];
        expect(link.querySelector('svg[role="img"]')).not.toBeNull();
        for (const text of [card.name, title, description]) {
          expect(link.textContent).toContain(text);
        }
      });
      const boxes = links.map(boxOf);
      for (let i = 1; i < boxes.length; i++) {
        if (isPhone()) {
          expect(boxes[i].top).toBeGreaterThanOrEqual(boxes[i - 1].bottom);
        } else {
          expect(boxes[i].top).toBe(boxes[0].top);
          expect(boxes[i].left).toBeGreaterThan(boxes[i - 1].right);
        }
      }
    });

    it('product-case-page:FW-1 product-case-page:FW-1-1 product-case-page:FW-1-2 fireworks go off: on desktop only in the margins beside the sheet; on a phone at the top, but never on the hero, the body, more cases or the header', async () => {
      await expect.poll(() => drawnPixels()).toBeGreaterThan(0);
      const keptOff = () => [hero(), articleBody(), moreCases().element()];
      const drawnOnKeptOff = () =>
        keptOff().reduce((total, part) => total + drawnPixels(boxOf(part)), 0);
      if (!isPhone()) {
        const sheet = boxOf(document.querySelector('main')!);
        let inMargins = 0;
        for (let frame = 0; frame < 30; frame++) {
          await nextFrames(3);
          const column = {
            left: sheet.left,
            top: 0,
            width: sheet.width,
            height: window.innerHeight,
          };
          expect(drawnPixels(column)).toBe(0);
          inMargins += drawnPixels({...column, left: 0, width: sheet.left});
        }
        expect(inMargins).toBeGreaterThan(0);
        return;
      }
      for (const top of [0, 900, 2000]) {
        await scrollToInstantly(top);
        for (let frame = 0; frame < 30; frame++) {
          await nextFrames(3);
          expect(drawnPixels(boxOf(header()))).toBe(0);
          expect(drawnOnKeptOff()).toBe(0);
        }
      }
    });
  });
});
