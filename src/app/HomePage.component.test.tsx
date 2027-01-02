// Spec: design/specs/home.md
// Spec: design/specs/common/page-skeleton.md
// Spec: design/specs/common/reduced-motion.md
import {THEME_FADING_CLASS} from '@/components/ui/theme-toggle/constants';
import {beforeEach, describe, expect, it} from 'vitest';
import {commands, userEvent} from 'vitest/browser';
import {CURRENT_SECTION_LINE} from '@/components/site/page-shell/constants';
import {PRODUCT_TAGLINE} from '@/content/productSection';
import {demoFrame} from '../../test/component/demoVideo';
import {ABOUT_NAME, ABOUT_PUNCHLINE, ROLE_WORDS} from '@/content/aboutSection';
import {CONTACT_TAGLINE} from '@/content/contactSection';
import {WORK_STAGES, WORK_TAGLINE} from '@/content/workSection';
import {
  PROJECTS as PROJECT_LIST,
  PROJECTS_TAGLINE,
} from '@/content/projectsSection';
import {type Section, SECTIONS} from '@/content/sections';
import {
  brand,
  clickAndTrackScroll,
  dotCircle,
  dotLooks,
  dotPosition,
  expectCurrent,
  expectMotion,
  expectSectionAtTop,
  fillShare,
  header,
  headerLinks,
  isPhone,
  isShown,
  linkLook,
  linkLooks,
  maxScroll,
  motionsOn,
  motionsOnPage,
  nextFrames,
  pageIsInk,
  paperLightness,
  rail,
  railDot,
  renderHomePage,
  scrollSectionTo,
  scrollToInstantly,
  seal,
  sectionOf,
  sectionTitle,
  tooltip,
  transitionsOnPage,
  transitionsStartedBy,
} from '../../test/component/homePage';

const [ABOUT, WORKBENCH, PROJECTS, WORK, CONTACT] = SECTIONS;
const LAST_INDEX = SECTIONS.length - 1;

/** The dots' names as the spec writes them (RL-5) */
const DOT_NAMES = [
  '01 About',
  '02 Mars Workbench',
  '03 Projects',
  '04 Work',
  '05 Contact',
];

/** A section card of the product section: a display box */
const SECTION_CARD_SELECTOR = '[role="region"]';

const scrollsSmoothly = (samples: number[], target: number) =>
  samples.some(
    scrollY =>
      Math.abs(scrollY - samples[0]) > 2 && Math.abs(scrollY - target) > 2,
  );

const jumpsAtOnce = (samples: number[], target: number) =>
  samples.every(
    scrollY =>
      Math.abs(scrollY - samples[0]) <= 2 || Math.abs(scrollY - target) <= 2,
  );

const expectNoSidewaysScroll = () =>
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(
    document.documentElement.clientWidth,
  );

describe('home page', () => {
  describe('with motion allowed', () => {
    beforeEach(async () => {
      await renderHomePage();
    });

    it('page-skeleton:HD-1 the header stays at the top while you scroll', async () => {
      expect(header().getBoundingClientRect().top).toBe(0);
      await scrollSectionTo(PROJECTS, 0.3);
      expect(window.scrollY).toBeGreaterThan(1000);
      expect(header().getBoundingClientRect().top).toBe(0);
    });

    it('page-skeleton:HD-2 page-skeleton:HD-2-1 page-skeleton:HD-2-2 page-skeleton:HD-2-3 home:HD-5 the header shows the brand, the five links and the seal, left to right; a phone shows only the brand red dot', async () => {
      // Left to right on screen, whatever their order in the page's markup
      const links = headerLinks()
        .elements()
        .sort(
          (a, b) =>
            a.getBoundingClientRect().left - b.getBoundingClientRect().left,
        );
      expect(links.map(link => link.textContent)).toEqual([
        'About',
        'Product',
        'Projects',
        'Work',
        'Contact',
      ]);
      links.slice(1).forEach((link, index) => {
        expect(link.getBoundingClientRect().left).toBeGreaterThanOrEqual(
          links[index].getBoundingClientRect().right,
        );
      });
      const brandBox = brand().element().getBoundingClientRect();
      const sealBox = seal().element().getBoundingClientRect();
      expect(brandBox.right).toBeLessThanOrEqual(
        links[0].getBoundingClientRect().left,
      );
      expect(links[4].getBoundingClientRect().right).toBeLessThanOrEqual(
        sealBox.left,
      );
      const [redDot, name] = Array.from(brand().element().children);
      expect(isShown(redDot)).toBe(true);
      expect(redDot.getBoundingClientRect().width).toBeGreaterThan(0);
      expect(getComputedStyle(redDot).backgroundColor).toBe(
        getComputedStyle(seal().element().firstElementChild!).backgroundColor,
      );
      expect(name.textContent).toBe('Mars');
      expect(isShown(name)).toBe(!isPhone());
      for (const element of [...links, seal().element()]) {
        const {right} = element.getBoundingClientRect();
        expect(right).toBeLessThanOrEqual(window.innerWidth);
      }
    });

    it('home:HD-3 only the current section link has darker text and a red underline', async () => {
      const looksFor = (index: number) =>
        SECTIONS.map((_, linkIndex) => ({
          dark: linkIndex === index,
          underlined: linkIndex === index,
        }));
      await expect.poll(linkLooks).toEqual(looksFor(0));
      await scrollSectionTo(WORK, 0);
      await expect.poll(linkLooks).toEqual(looksFor(3));
    });

    it('home:MO-7 home:HD-3 a link darkens over about 0.2 s when its section becomes current, and the last one lightens the same way', async () => {
      await expectCurrent(0);
      await scrollSectionTo(WORK, 0);
      const [about, , , work] = headerLinks().elements();
      await expectMotion(() => work, {name: 'color', duration: 200});
      await expectMotion(() => about, {name: 'color', duration: 200});
      await expect.poll(() => linkLook(work).dark).toBe(true);
      await expect.poll(() => linkLook(about).dark).toBe(false);
    });

    it('home:HD-4 home:HD-4-1 home:HD-4-2 home:MO-7 pointing at a link darkens its text over about 0.2 s on desktop, and changes nothing on a phone', async () => {
      const link = headerLinks().nth(2);
      await userEvent.hover(link);
      if (isPhone()) {
        await nextFrames(10);
        expect(linkLook(link.element()).dark).toBe(false);
        expect(motionsOn(link.element())).toEqual([]);
        return;
      }
      await expectMotion(() => link.element(), {name: 'color', duration: 200});
      await expect.poll(() => linkLook(link.element()).dark).toBe(true);
    });

    it('home:RL-1 home:RL-1-1 home:RL-1-2 desktop: the rail stays on the right, in the middle of the window, with a dot for each section from top to bottom; phone: there is no rail', async () => {
      if (isPhone()) {
        await nextFrames(2);
        expect(rail().query()).toBeNull();
        return;
      }
      const check = () => {
        const {top, bottom, right} = rail().element().getBoundingClientRect();
        expect(
          Math.abs((top + bottom) / 2 - window.innerHeight / 2),
        ).toBeLessThan(2);
        expect(right).toBeGreaterThan(window.innerWidth - 40);
        expect(right).toBeLessThanOrEqual(window.innerWidth);
      };
      check();
      const tops = SECTIONS.map(
        section => railDot(section).element().getBoundingClientRect().top,
      );
      expect(tops).toEqual([...tops].sort((a, b) => a - b));
      expect(new Set(tops).size).toBe(SECTIONS.length);
      await scrollSectionTo(PROJECTS, 0.5);
      check();
    });

    it('home:RL-2 home:A7 the fill is empty at the top of the page, grows as you scroll, and is full at the bottom, with the current section following', async () => {
      // A phone has no rail (RL-1): there, only the current section follows
      const desktop = !isPhone();
      if (desktop) await expect.poll(fillShare).toBe(0);
      await expectCurrent(0);
      await scrollToInstantly(maxScroll() / 2);
      if (desktop) await expect.poll(fillShare).toBeCloseTo(0.5, 1);
      // Halfway down, the current section is the last one to have reached the upper half (R1)
      const reachedUpperHalf = SECTIONS.filter(
        section =>
          sectionOf(section).getBoundingClientRect().top <=
          window.innerHeight * CURRENT_SECTION_LINE,
      );
      expect(reachedUpperHalf.length).toBeGreaterThan(1);
      expect(reachedUpperHalf.length).toBeLessThan(SECTIONS.length);
      await expectCurrent(reachedUpperHalf.length - 1);
      await scrollToInstantly(maxScroll());
      if (desktop) await expect.poll(fillShare).toBeCloseTo(1, 2);
      await expectCurrent(LAST_INDEX);
    });

    it('home:RL-3 each dot marks where its section starts: with that start at the top of the window, the fill reaches the dot', async () => {
      // A phone has no rail (RL-1)
      if (isPhone()) return;
      // Sections of different heights, so evenly spaced dots would miss
      sectionOf(WORKBENCH).style.minHeight = '170vh';
      sectionOf(WORK).style.minHeight = '130vh';
      await nextFrames(4);
      // Contact is shorter than the window, so its start never reaches the top
      for (const section of SECTIONS.filter(other => other !== CONTACT)) {
        await scrollSectionTo(section, 0);
        expect(
          Math.abs(sectionOf(section).getBoundingClientRect().top),
        ).toBeLessThan(2);
        await expect
          .poll(() =>
            Math.abs(fillShare() - dotPosition(railDot(section).element())),
          )
          .toBeLessThan(0.01);
      }
    });

    it('home:RL-4 home:RL-4-1 home:RL-4-2 home:RL-4-3 home:MO-8 dots before the current section are filled, the current one filled and bigger, the rest hollow, changing over about 0.25 s', async () => {
      // A phone has no rail (RL-1)
      if (isPhone()) return;
      await scrollSectionTo(PROJECTS, 0);
      await expectCurrent(2);
      await expect
        .poll(dotLooks)
        .toEqual(['filled 7', 'filled 7', 'filled 11', 'hollow 7', 'hollow 7']);

      // Moving on one section restyles the dot that becomes current, over 0.25 s
      await scrollSectionTo(WORK, 0);
      await expectMotion(() => dotCircle(WORK), {name: 'width', duration: 250});
      await expectMotion(() => dotCircle(WORK), {
        name: 'background-color',
        duration: 250,
      });
    });

    it('home:RL-5 home:MO-6 home:A5 pointing at a dot shows its number and title, fading in over about 0.2 s and out the same way', async () => {
      // A phone has no rail (RL-1)
      if (isPhone()) return;
      for (const [index, section] of SECTIONS.entries()) {
        await userEvent.hover(railDot(section));
        if (index === 0) {
          await expectMotion(() => tooltip(DOT_NAMES[0]).element(), {
            name: 'tooltip-in',
            duration: 200,
          });
        }
        await expect.element(tooltip(DOT_NAMES[index])).toBeVisible();
        if (index === 0) {
          // Pointing at the next dot, the first name fades out
          const firstName = tooltip(DOT_NAMES[0]).element();
          await userEvent.hover(railDot(SECTIONS[1]));
          await expectMotion(() => firstName, {
            name: 'tooltip-out',
            duration: 200,
          });
        }
      }
    });

    it('home:RL-6 when a section changes size, the dots move to match where the sections start', async () => {
      // A phone has no rail (RL-1)
      if (isPhone()) return;
      // Let the page settle into its layout first
      await nextFrames(4);
      const before = dotPosition(railDot(PROJECTS).element());
      sectionOf(WORKBENCH).style.minHeight = '1200vh';
      await expect
        .poll(() => dotPosition(railDot(PROJECTS).element()))
        .toBeGreaterThan(before + 0.05);
      for (const section of [WORKBENCH, PROJECTS, WORK]) {
        await scrollSectionTo(section, 0);
        await expect
          .poll(() =>
            Math.abs(fillShare() - dotPosition(railDot(section).element())),
          )
          .toBeLessThan(0.01);
      }
    });

    it('home:SEC-11 home:SEC-11-1 home:SEC-11-2 home:SEC-11-3 home:SEC-11-4 home:SEC-11-5 five sections, in order: About shows its content, and Mars Workbench, Projects, Work and Contact their title and their content', () => {
      const sections = Array.from(document.querySelectorAll('main section'));
      expect(sections.map(section => section.id)).toEqual([
        'about',
        'workbench',
        'projects',
        'work',
        'contact',
      ]);
      const [about, workbench, projects, work, contact] = sections;
      // About: its name, punchline and role words (`design/specs/about-section.md › LAY-1`), and no title
      expect(about.querySelector('h2')).toBeNull();
      expect(about.querySelector('h1')?.textContent).toBe(ABOUT_NAME);
      expect(about.textContent).toContain(ABOUT_PUNCHLINE);
      expect(about.querySelectorAll('li')).toHaveLength(ROLE_WORDS.length);
      // Mars Workbench, Work and Contact: their title, a tagline, and more below the title
      expect(workbench.querySelector('h2')?.textContent).toBe('Mars Workbench');
      expect(workbench.textContent).toContain(PRODUCT_TAGLINE);
      expect(projects.querySelector('h2')?.textContent).toBe('Projects');
      expect(projects.textContent).toContain(PROJECTS_TAGLINE);
      expect(projects.querySelectorAll('[role="region"]')).toHaveLength(
        PROJECT_LIST.length,
      );
      expect(work.querySelector('h2')?.textContent).toBe('Work');
      expect(work.textContent).toContain(WORK_TAGLINE);
      expect(work.querySelectorAll('[role="region"]')).toHaveLength(
        WORK_STAGES.length,
      );
      expect(contact.querySelector('h2')?.textContent).toBe('Contact');
      expect(contact.textContent).toContain(CONTACT_TAGLINE);
      for (const section of [workbench, projects, work, contact]) {
        // Content follows the title's header
        expect(
          section.querySelector('h2')?.closest('header')?.nextElementSibling,
        ).not.toBeNull();
      }
      for (const section of [WORKBENCH, PROJECTS, WORK, CONTACT]) {
        expect(sectionTitle(section).element().closest('section')).toBe(
          sectionOf(section),
        );
      }
    });

    it('home:SEC-12 each section is as tall as its content, except About and Contact, whose heights are their own', () => {
      // About is neither one window tall nor as short as its content
      const about = sectionOf(ABOUT).getBoundingClientRect().height;
      expect(about).toBeLessThan(window.innerHeight - 100);
      const aboutContent = sectionOf(ABOUT).firstElementChild!;
      expect(about).toBeGreaterThan(
        aboutContent.getBoundingClientRect().height + 100,
      );
      // Mars Workbench, Projects and Work end just below their content: a box, or Work's earlier jobs
      for (const section of [WORKBENCH, PROJECTS, WORK]) {
        const element = sectionOf(section);
        const content = element.firstElementChild!;
        expect(element.getBoundingClientRect().height).toBeGreaterThan(
          window.innerHeight,
        );
        expect(
          element.getBoundingClientRect().bottom -
            content.getBoundingClientRect().bottom,
        ).toBeLessThan(100);
      }
    });

    it('home:SEC-3 home:SEC-3-1 home:SEC-3-2 desktop: the sections sit on the lighter sheet, with darker paper either side; phone: across the full width, on one paper', () => {
      for (const section of SECTIONS) {
        const {left, width} = sectionOf(section).getBoundingClientRect();
        if (isPhone()) {
          expect(left).toBe(0);
          expect(width).toBe(window.innerWidth);
        } else {
          expect(left).toBeGreaterThan(100);
          expect(
            Math.abs(left + width / 2 - window.innerWidth / 2),
          ).toBeLessThan(1);
        }
      }
      const main = document.querySelector('main')!;
      if (isPhone()) {
        expect(getComputedStyle(main).backgroundColor).toBe('rgba(0, 0, 0, 0)');
      } else {
        const {desk, sheet} = paperLightness();
        expect(sheet).toBeGreaterThan(desk);
      }
    });

    it("home:SEC-6 home:SEC-6-1 home:SEC-6-2 a section's content sits across the sheet on desktop and across the screen on a phone, with the same margin on each side", () => {
      /** Asserts where a part of a section's content sits in its section. */
      const expectInPlace = (
        part: Element,
        section: Section,
        spans: boolean,
      ) => {
        const {left: sectionLeft, right: sectionRight} =
          sectionOf(section).getBoundingClientRect();
        const {left, right} = part.getBoundingClientRect();
        expect(left).toBeGreaterThan(sectionLeft);
        if (spans) {
          expect(sectionRight - right).toBeCloseTo(left - sectionLeft, 1);
        } else {
          expect(right).toBeLessThan(sectionRight);
        }
      };
      for (const section of [WORKBENCH, PROJECTS, WORK, CONTACT]) {
        // A block under the title is as wide as its section lets content be
        const block = document.createElement('div');
        sectionTitle(section).element().after(block);
        expectInPlace(block, section, true);
        block.remove();
      }
      // About has no title: a block stretched across the room its content is centred in spans it the same way
      const aboutBlock = document.createElement('div');
      aboutBlock.style.alignSelf = 'stretch';
      sectionOf(ABOUT).firstElementChild!.append(aboutBlock);
      expectInPlace(aboutBlock, ABOUT, true);
      aboutBlock.remove();
      // What the product section holds: its demo video and its cards span
      // it, and every button on a card keeps inside
      const workbench = sectionOf(WORKBENCH);
      const cards = workbench.querySelectorAll(SECTION_CARD_SELECTOR);
      expect(cards).toHaveLength(4);
      for (const part of [demoFrame(), ...cards]) {
        expectInPlace(part, WORKBENCH, true);
      }
      for (const button of workbench.querySelectorAll('button')) {
        expectInPlace(button, WORKBENCH, false);
      }
    });

    it('home:MO-1 home:A1 home:A2 home:A3 a header link, the brand and a dot scroll smoothly to their section', async () => {
      const toProjects = await clickAndTrackScroll(
        headerLinks().nth(2).element() as HTMLElement,
        1500,
      );
      await expectSectionAtTop(PROJECTS);
      await expectCurrent(2);
      expect(scrollsSmoothly(toProjects, window.scrollY)).toBe(true);

      // A phone has no rail (RL-1), so it goes to Work by its header link
      const toWork = await clickAndTrackScroll(
        (isPhone()
          ? headerLinks().nth(3)
          : railDot(WORK)
        ).element() as HTMLElement,
        1500,
      );
      await expectSectionAtTop(WORK);
      await expectCurrent(3);
      expect(scrollsSmoothly(toWork, window.scrollY)).toBe(true);

      const toTop = await clickAndTrackScroll(
        brand().element() as HTMLElement,
        1500,
      );
      await expect.poll(() => window.scrollY).toBe(0);
      await expectCurrent(0);
      if (!isPhone()) await expect.poll(fillShare).toBe(0);
      expect(scrollsSmoothly(toTop, 0)).toBe(true);
    });

    it('page-skeleton:MO-5 pressing the seal fades every colour to the new theme together over about 0.45 s', async () => {
      // Only while the page fades: a dot of the rail changes on its own time
      const fades = (
        await transitionsStartedBy(
          () => userEvent.click(seal()),
          document.documentElement,
          () => document.documentElement.classList.contains(THEME_FADING_CLASS),
        )
      ).filter(({name}) => name === 'background-color' || name === 'color');
      expect(fades.length).toBeGreaterThan(5);
      expect(new Set(fades.map(({duration}) => duration))).toEqual(
        new Set([450]),
      );
      await expect.poll(pageIsInk).toBe(true);
    });

    it('page-skeleton:MO-5-2 a change of the system setting switches every colour at once, with no fade', async () => {
      await commands.emulateMedia({colorScheme: 'dark'});
      await expect.poll(pageIsInk).toBe(true);
      await nextFrames();
      expect(transitionsOnPage()).toEqual([]);
    });

    it('home:R1 a section becomes current when it reaches the upper half of the window; at the bottom the last section is current', async () => {
      await scrollSectionTo(PROJECTS, CURRENT_SECTION_LINE + 0.15);
      await expectCurrent(1);
      await scrollSectionTo(PROJECTS, CURRENT_SECTION_LINE - 0.15);
      await expectCurrent(2);

      // A short last section never reaches the upper half, but is current at the bottom
      sectionOf(CONTACT).style.minHeight = '30vh';
      await nextFrames(4);
      await scrollToInstantly(maxScroll());
      await expectCurrent(LAST_INDEX);
    });

    it('home:R2 the page only scrolls up and down, never sideways', async () => {
      expectNoSidewaysScroll();
      window.scrollTo({left: 200, top: 0, behavior: 'instant'});
      await nextFrames();
      expect(window.scrollX).toBe(0);
    });

    it('home:R3 the page stops wherever you stop scrolling, never pulled to the start of a section', async () => {
      for (const share of [0.3, 0.55, 0.8]) {
        await scrollSectionTo(PROJECTS, share);
        const stopped = window.scrollY;
        await new Promise(resolve => setTimeout(resolve, 500));
        expect(window.scrollY).toBe(stopped);
      }
    });
  });

  describe('under reduced motion', () => {
    beforeEach(async () => {
      await commands.emulateMedia({reducedMotion: 'reduce'});
      await renderHomePage();
    });

    it('reduced-motion:RM-1-2 a header link, the brand and a dot jump to their section at once', async () => {
      // A phone has no rail (RL-1), so it goes to Work by its header link
      const toWork = isPhone() ? headerLinks().nth(3) : railDot(WORK);
      for (const [target, section] of [
        [headerLinks().nth(2).element(), PROJECTS],
        [toWork.element(), WORK],
        [brand().element(), ABOUT],
      ] as const) {
        const samples = await clickAndTrackScroll(target as HTMLElement, 600);
        await expectSectionAtTop(section);
        expect(jumpsAtOnce(samples, window.scrollY)).toBe(true);
      }
    });

    it('page-skeleton:TH-2 reduced-motion:RM-1 reduced-motion:RM-1-2 pressing the seal switches the whole page at once', async () => {
      await userEvent.click(seal());
      expect(motionsOnPage()).toEqual([]);
      expect(pageIsInk()).toBe(true);
    });

    it('reduced-motion:RM-1-2 a dot name coming and going, a link darkening and a dot change all happen at once', async () => {
      if (!isPhone()) {
        await userEvent.hover(railDot(PROJECTS));
        await expect.element(tooltip(DOT_NAMES[2])).toBeVisible();
        const name = tooltip(DOT_NAMES[2]).element();
        expect(motionsOn(name)).toEqual([]);
        await userEvent.hover(railDot(WORK));
        await nextFrames();
        expect(isShown(name) && name.isConnected).toBe(false);
        const link = headerLinks().nth(3);
        await userEvent.hover(link);
        await nextFrames();
        expect(motionsOn(link.element())).toEqual([]);
        expect(linkLook(link.element()).dark).toBe(true);
        await userEvent.unhover(link);
      }
      await scrollSectionTo(WORKBENCH, 0);
      await expectCurrent(1);
      expect(motionsOn(headerLinks().elements()[1])).toEqual([]);
      // A phone has no rail (RL-1)
      if (isPhone()) return;
      expect(motionsOn(dotCircle(WORKBENCH))).toEqual([]);
      expect(dotLooks()[1]).toBe('filled 11');
    });
  });
});
