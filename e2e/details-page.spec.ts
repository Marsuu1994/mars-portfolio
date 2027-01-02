// Spec: design/specs/details-page.md
// Spec: design/specs/common/page-skeleton.md
// Spec: design/specs/home.md
//
// The detail pages' journeys, plus what only a real page load shows: each
// case's address, one no case has, the page's tab, where the way back and the
// brand land on the home page, the spot left in another tab, and the home page
// opening at the spot left before React's scripts run. Everything else is held
// by the component and unit tests (.claude/rules/common/tests.md › Which layer).
import {type Locator, type Page, expect} from '@playwright/test';
import {SECTION_CARDS} from '../src/content/productSection';
import {PROJECTS} from '../src/content/projectsSection';
import {SECTIONS, SectionId, type Section} from '../src/content/sections';
import {WORK_STAGES} from '../src/content/workSection';
import {BACK_TO} from '../src/components/site/details-page/constants';
import {VIEW_MORE_LABEL} from '../src/components/ui/display-box/constants';
import {
  AUTHOR_NAME,
  HOME_LINK_LABEL,
} from '../src/components/site/page-shell/constants';
import {SITE_LABEL} from '../src/components/ui/building-site/constants';
import {ROLE_WORDS} from '../src/content/aboutSection';
import {ROLE_WORDS_LABEL} from '../src/components/site/about-section/constants';
import {ArticleBlockKind} from '../src/content/article';
import {DETAIL_GROUPS, detailHref, detailPageOf} from '../src/content/details';
import {
  HOME_PATH,
  openHomePage,
  pageIsInk,
  sectionTitle,
  test,
} from '../test/homePage';

/** Work's detail pages, and the section the way back leads to */
const [, , WORK_GROUP] = DETAIL_GROUPS;
const WORK = SECTIONS.find(({id}) => id === WORK_GROUP.section)!;

const [WORKBENCH_GROUP, PROJECTS_GROUP] = DETAIL_GROUPS;
const sectionOf = (id: SectionId) =>
  SECTIONS.find(section => section.id === id)!;
const WORKBENCH = sectionOf(SectionId.Workbench);
const PROJECT_SECTION = sectionOf(SectionId.Projects);

/** The boxes the journeys open, read off the sections' content. The first card's article is written and links to another card's case. In Projects and Work it is the second box. */
const [FIRST_CARD, , LINKED_CARD] = SECTION_CARDS;
const LAST_CARD = SECTION_CARDS.at(-1)!;
const [, SECOND_PROJECT] = PROJECTS;
const [FIRST_STAGE, SECOND_STAGE] = WORK_STAGES;

/** Every case a display box shows, read off the sections' content */
const BOX_CASES = [SECTION_CARDS, PROJECTS, WORK_STAGES].flatMap(boxes =>
  boxes.flatMap(({cases}) => cases),
);

/** A case whose article names About's roles */
const ROLES_SLUG = 'mars-portfolio';
/** A case whose article has a video, and the video */
const VIDEO_SLUG = 'mars-portfolio';
const VIDEO = detailPageOf(VIDEO_SLUG)!.article!.body.find(
  block => block.kind === ArticleBlockKind.Video,
)!;
/** What the page that stands in for YouTube's player says */
const PLAYER_STAND_IN = 'Playing';

/** Open a case's detail page, and wait until its title is in place */
const openDetailPage = async (page: Page, slug: string, title: string) => {
  await page.goto(detailHref(slug));
  await expect(
    page.getByRole('heading', {level: 1, name: title}),
  ).toBeVisible();
};

test('details-page:ADDR-1 each case has its page at /details/<slug>', async ({
  page,
}) => {
  for (const {slug, title} of BOX_CASES) {
    await openDetailPage(page, slug, title);
    expect(new URL(page.url()).pathname).toBe(`/details/${slug}`);
  }
});

test.describe('a missing page', () => {
  // The browser notes the 404 in the console: this test checks it instead
  test.use({expectedConsoleErrors: [/status of 404/]});

  test('details-page:ADDR-3 an address under /details/ that no case has shows the Not found page', async ({
    page,
  }) => {
    const response = await page.goto(detailHref('no-such-case'));
    expect(response!.status()).toBe(404);
    await expect(page.getByText('This page could not be found.')).toBeVisible();
  });
});

test('details-page:ADDR-4 a detail page’s tab shows the case’s title, then a dot and the author’s full name', async ({
  page,
}) => {
  const [{slug, title}] = FIRST_STAGE.cases;
  await page.goto(detailHref(slug));
  await expect(page).toHaveTitle(`${title} · ${AUTHOR_NAME}`);
});

test('details-page:A1 details-page:A3 with no spot left, either way back opens the home page with the case’s section’s title just below the header, and the brand opens it at its top', async ({
  page,
}) => {
  const [{slug, title}] = FIRST_STAGE.cases;
  const {backLabel} = WORK_GROUP;
  const wayBacks = [
    page.getByRole('banner').getByRole('link', {name: backLabel, exact: true}),
    page.getByRole('link', {name: `${BACK_TO} ${backLabel}`, exact: true}),
  ];
  for (const wayBack of wayBacks) {
    await openDetailPage(page, slug, title);
    await wayBack.click();
    await expect(page).toHaveURL(`${HOME_PATH}#${WORK.id}`);
    // The section's title just below the header (home.md › SEC-9-3)
    await expect
      .poll(async () => {
        const header = await page.getByRole('banner').boundingBox();
        const heading = await sectionTitle(page, WORK).boundingBox();
        const gap = heading!.y - (header!.y + header!.height);
        return gap > 0 && gap < 80;
      })
      .toBe(true);
  }
  await openDetailPage(page, slug, title);
  // Down the page first, so a way home that kept the scroll would show
  await page.evaluate(() =>
    window.scrollTo({top: document.body.scrollHeight, behavior: 'instant'}),
  );
  await expect
    .poll(() => page.evaluate(() => window.scrollY))
    .toBeGreaterThan(0);
  await page.getByRole('link', {name: HOME_LINK_LABEL}).click();
  await expect(page).toHaveURL(HOME_PATH);
  await settle(page);
  expect(await scrollTop(page)).toBe(0);
});

/** The way back in the header, by its words without the arrow (BACK-1-1) */
const wayBack = (page: Page, label: string) =>
  page.getByRole('banner').getByRole('link', {name: label, exact: true});
/** The way back at the page's end (BACK-1-2) */
const wayBackAtEnd = (page: Page, label: string) =>
  page.getByRole('link', {name: `${BACK_TO} ${label}`, exact: true});
/** More from, by its heading (MORE-1) */
const moreFrom = (page: Page, heading: string) =>
  page.getByRole('navigation', {name: heading});

/** How far down the page is scrolled */
const scrollTop = (page: Page) => page.evaluate(() => window.scrollY);

/** Wait until a page has loaded its scripts and fonts, and painted twice */
const settle = async (page: Page) => {
  await page.waitForLoadState('load');
  await page.evaluate(async () => {
    await document.fonts.ready;
    for (let frame = 0; frame < 2; frame++)
      await new Promise(requestAnimationFrame);
  });
};

/**
 * Wait until React has taken over the page, so a click now runs its script: a
 * way back goes to the spot left, View more keeps the spot. A click before
 * that only follows a link. The page shows no sign of it, so this reads the
 * marker React leaves on a link.
 */
const waitUntilRunning = (page: Page) =>
  page.waitForFunction(() => {
    const link = document.querySelector('main a');
    return (
      link !== null &&
      Object.keys(link).some(key => key.startsWith('__reactProps'))
    );
  });

const openRunningHomePage = async (page: Page) => {
  await openHomePage(page);
  await waitUntilRunning(page);
};

/** Wait until a case's page is open at its top, its hero above its head, and running */
const expectOpenedAtTop = async (
  page: Page,
  {slug, title}: {slug: string; title: string},
) => {
  await expect(page).toHaveURL(detailHref(slug));
  const heading = page.getByRole('heading', {level: 1, name: title});
  await expect(heading).toBeVisible();
  // The hero above the head, once the page is laid out
  const hero = page.getByRole('main').getByRole('figure').first();
  await expect
    .poll(async () => {
      const heroBox = await hero.boundingBox();
      const headBox = await heading.boundingBox();
      return heroBox!.y + heroBox!.height <= headBox!.y;
    })
    .toBe(true);
  // At its top once React runs too, so a scroll its scripts make shows
  await waitUntilRunning(page);
  await settle(page);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
};

/** Wait until the home page is open at the spot left */
const expectAtSpot = async (page: Page, spot: number) => {
  await expect(page).toHaveURL(HOME_PATH);
  await expect
    .poll(() => page.evaluate(() => window.scrollY))
    .toBeCloseTo(spot, -1);
};

/** Wait until a section's title sits just below the header (home.md › SEC-9-3) */
const expectSectionBelowHeader = async (page: Page, section: Section) => {
  await expect(page).toHaveURL(`${HOME_PATH}#${section.id}`);
  await expect
    .poll(async () => {
      const header = await page.getByRole('banner').boundingBox();
      const heading = await sectionTitle(page, section).boundingBox();
      const gap = heading!.y - (header!.y + header!.height);
      return gap > 0 && gap < 80;
    })
    .toBe(true);
};

/** View more on a box of the home page, by the box's name */
const viewMoreOf = (page: Page, name: string) =>
  page
    .getByRole('region', {name, exact: true})
    .getByRole('link', {name: VIEW_MORE_LABEL});

/** Scroll to a section and press View more on one of its boxes; returns the spot left */
const openFromBox = async (page: Page, section: Section, name: string) => {
  await sectionTitle(page, section).scrollIntoViewIfNeeded();
  const viewMore = viewMoreOf(page, name);
  await viewMore.scrollIntoViewIfNeeded();
  const spot = await scrollTop(page);
  await viewMore.click();
  return spot;
};

test('details-page:J1 details-page:J1-1 details-page:J1-2 details-page:J1-3 details-page:J1-4 details-page:J1-5 details-page:J1-6 details-page:J1-7 details-page:J1-8 details-page:J2 reading the cases: from a box to its page, across its section, and back to where you left', async ({
  page,
}) => {
  await openRunningHomePage(page);
  let spot = 0;
  await test.step('details-page:PG-5 details-page:PG-5-1 click View more on the first card: its case’s page opens at its top, the hero above the head and the article below it', async () => {
    spot = await openFromBox(page, WORKBENCH, FIRST_CARD.name);
    expect(spot).toBeGreaterThan(0);
    await expectOpenedAtTop(page, FIRST_CARD.cases[0]);
    await expect(
      page.getByRole('article').getByRole('heading', {level: 2}).first(),
    ).toBeVisible();
  });
  await test.step('details-page:A6 details-page:PG-5 details-page:PG-5-3 click the article’s link to another case: that case’s page opens at its top', async () => {
    const [linkedCase] = LINKED_CARD.cases;
    await page
      .getByRole('article')
      .getByRole('link', {name: linkedCase.title})
      .click();
    await expectOpenedAtTop(page, linkedCase);
  });
  await test.step('scroll to the end: more from shows the other three cases, under its heading for the product section', async () => {
    const more = moreFrom(page, WORKBENCH_GROUP.moreHeading);
    await more.scrollIntoViewIfNeeded();
    await expect(more.getByRole('link')).toHaveCount(SECTION_CARDS.length - 1);
  });
  await test.step('details-page:A2 details-page:PG-5 details-page:PG-5-2 click the last case under more from: its page opens at its top', async () => {
    await moreFrom(page, WORKBENCH_GROUP.moreHeading)
      .getByRole('link')
      .last()
      .click();
    await expectOpenedAtTop(page, LAST_CARD.cases[0]);
  });
  await test.step('details-page:A1 details-page:R1 click the way back in the header: the home page opens at the spot left, though another case came between', async () => {
    await wayBack(page, WORKBENCH_GROUP.backLabel).click();
    await expectAtSpot(page, spot);
  });
  await test.step('click View more on the second project’s box: its page opens, the building site in the article’s place, with the other three projects', async () => {
    await waitUntilRunning(page);
    spot = await openFromBox(page, PROJECT_SECTION, SECOND_PROJECT.name);
    await expectOpenedAtTop(page, SECOND_PROJECT.cases[0]);
    await expect(
      page.getByRole('article').getByRole('button', {name: SITE_LABEL}),
    ).toBeVisible();
    await expect(
      moreFrom(page, PROJECTS_GROUP.moreHeading).getByRole('link'),
    ).toHaveCount(PROJECTS.length - 1);
  });
  await test.step('details-page:A1 click the way back at the page’s end: the home page opens at the spot left; then View more on Work’s second box: its page opens, with Work’s other two cases', async () => {
    await wayBackAtEnd(page, PROJECTS_GROUP.backLabel).click();
    await expectAtSpot(page, spot);
    await waitUntilRunning(page);
    await openFromBox(page, WORK, SECOND_STAGE.name);
    await expectOpenedAtTop(page, SECOND_STAGE.cases[0]);
    await expect(
      moreFrom(page, WORK_GROUP.moreHeading).getByRole('link'),
    ).toHaveCount(WORK_STAGES.length - 1);
  });
  await test.step('details-page:A3 click the brand: the home page opens at its top', async () => {
    await page.getByRole('link', {name: HOME_LINK_LABEL}).click();
    await expect(page).toHaveURL(HOME_PATH);
    await settle(page);
    expect(await scrollTop(page)).toBe(0);
  });
  // The brand's visit forgot the spot from Work's box (home:R5), so this way back has none
  await test.step('details-page:A1 home:R5 open a Work case’s page from its address and click the way back: the home page opens with Work’s title just below the header', async () => {
    await page.goto(detailHref(FIRST_STAGE.cases[0].slug));
    await waitUntilRunning(page);
    await wayBack(page, WORK_GROUP.backLabel).click();
    await expectSectionBelowHeader(page, WORK);
  });
});

test('details-page:J5 details-page:J5-1 details-page:J5-2 details-page:J6 playing a video in an article: it shows its cover until its Play button is clicked, then it plays in the cover’s place', async ({
  page,
}) => {
  // YouTube's player is stood in for here, its covers in every test (`test/homePage.ts`)
  const playerRequests: string[] = [];
  await page.route(/youtube-nocookie\.com/, route => {
    playerRequests.push(route.request().url());
    return route.fulfill({contentType: 'text/html', body: PLAYER_STAND_IN});
  });
  const play = page.getByRole('button', {name: 'Play', exact: true});
  const cover = page.getByRole('img', {name: VIDEO.label, exact: true});

  await test.step('details-page:VID-2 open the page and scroll to the video: it shows its cover and its Play button', async () => {
    await page.goto(detailHref(VIDEO_SLUG));
    await play.scrollIntoViewIfNeeded();
    await expect(play).toBeVisible();
    await expect
      .poll(() =>
        cover.evaluate((image: HTMLImageElement) => image.naturalWidth),
      )
      .toBeGreaterThan(0);
    expect(playerRequests).toEqual([]);
  });

  await test.step('details-page:A8 click the Play button: the video plays in the cover’s place', async () => {
    await play.click();
    await expect(
      page.frameLocator('iframe').getByText(PLAYER_STAND_IN),
    ).toBeVisible();
    await expect(cover).toHaveCount(0);
    await expect(play).toHaveCount(0);
    expect(playerRequests).toHaveLength(1);
    expect(playerRequests[0]).toContain(`/${VIDEO.youtubeId}?autoplay=1`);
  });
});

test('details-page:TEXT-4 a role in an article is in the same face as in About, as the build serves it', async ({
  page,
}) => {
  /** Each part of each role, with its face and whether the page has it loaded */
  const facesIn = (place: Locator) =>
    Promise.all(
      ROLE_WORDS.flat().map(({text}) =>
        place
          .getByText(text, {exact: true})
          .first()
          .evaluate(element => {
            const {fontFamily, fontStyle, fontWeight, fontSize} =
              getComputedStyle(element);
            const face = fontFamily.split(',')[0].trim();
            return {
              face,
              loaded: document.fonts.check(
                `${fontStyle} ${fontWeight} ${fontSize} ${face}`,
                element.textContent ?? '',
              ),
            };
          }),
      ),
    );
  await openHomePage(page);
  const inAbout = await facesIn(
    page.getByRole('list', {name: ROLE_WORDS_LABEL}),
  );
  await page.goto(detailHref(ROLES_SLUG));
  await page.getByText(ROLE_WORDS[0][0].text).first().scrollIntoViewIfNeeded();
  await expect
    .poll(() => facesIn(page.locator('p')))
    .toEqual(inAbout.map(({face}) => ({face, loaded: true})));
});

test('details-page:R2 a detail page opened in another tab has no spot left, from its address or from a link: its way back leads to the section', async ({
  page,
  context,
}) => {
  await openRunningHomePage(page);
  expect(await openFromBox(page, WORK, SECOND_STAGE.name)).toBeGreaterThan(0);
  await expectOpenedAtTop(page, SECOND_STAGE.cases[0]);
  // From its address
  const typedTab = await context.newPage();
  await typedTab.goto(detailHref(SECOND_STAGE.cases[0].slug));
  await waitUntilRunning(typedTab);
  await wayBack(typedTab, WORK_GROUP.backLabel).click();
  await expectSectionBelowHeader(typedTab, WORK);
  // From a case under more from, opened in a new tab
  const [linkedTab] = await Promise.all([
    context.waitForEvent('page'),
    moreFrom(page, WORK_GROUP.moreHeading)
      .getByRole('link')
      .first()
      .click({modifiers: ['ControlOrMeta']}),
  ]);
  await waitUntilRunning(linkedTab);
  await wayBack(linkedTab, WORK_GROUP.backLabel).click();
  await expectSectionBelowHeader(linkedTab, WORK);
});

test('details-page:A5 the browser’s Back on a page View more opened brings the home page back where it was', async ({
  page,
}) => {
  await openRunningHomePage(page);
  const spot = await openFromBox(page, PROJECT_SECTION, SECOND_PROJECT.name);
  expect(spot).toBeGreaterThan(0);
  await expectOpenedAtTop(page, SECOND_PROJECT.cases[0]);
  await page.goBack();
  await expectAtSpot(page, spot);
});

test.describe('the home page before React runs', () => {
  // The test refuses React's script files, the fireworks' worker among them,
  // so the browser logs each refusal in the console, and this test checks the
  // spot instead
  test.use({expectedConsoleErrors: [/Failed to load resource|importScripts/]});

  test('details-page:A1 the way back opens the home page at the spot left at once, before React’s scripts run', async ({
    page,
  }) => {
    await openRunningHomePage(page);
    const spot = await openFromBox(page, PROJECT_SECTION, SECOND_PROJECT.name);
    expect(spot).toBeGreaterThan(0);
    await expectOpenedAtTop(page, SECOND_PROJECT.cases[0]);
    // From here on React's script files never reach the browser: only the
    // page's own inline script can open it at the spot. The script below
    // stores where the page is once the page is read, before any smooth
    // scroll could get there.
    await page.route('**/_next/static/**/*.js', route => route.abort());
    await page.addInitScript(() => {
      document.addEventListener('DOMContentLoaded', () => {
        sessionStorage.setItem('scroll-when-read', String(window.scrollY));
      });
    });
    await wayBack(page, PROJECTS_GROUP.backLabel).click();
    await expect(page).toHaveURL(HOME_PATH);
    await page.waitForLoadState('domcontentloaded');
    const scrollWhenRead = await page.evaluate(() =>
      Number(sessionStorage.getItem('scroll-when-read')),
    );
    expect(scrollWhenRead).toBeCloseTo(spot, -1);
  });
});

test.describe('the theme picked, before React runs', () => {
  // The test refuses React's script files, the fireworks' worker among them,
  // so the browser logs each refusal in the console, and this test checks the
  // theme instead
  test.use({expectedConsoleErrors: [/Failed to load resource|importScripts/]});

  test('details-page:J3 details-page:J3-1 details-page:J3-2 details-page:J3-3 details-page:J3-4 details-page:J4 page-skeleton:ST-4 page-skeleton:ST-4-1 page-skeleton:ST-4-2 a theme picked on the home page stays on the pages the tab opens next, from their first paint, until a reload', async ({
    page,
  }) => {
    await page.emulateMedia({colorScheme: 'light'});
    await openRunningHomePage(page);
    await test.step('page-skeleton:A1 click the seal: the page is in ink', async () => {
      await page.getByRole('banner').getByRole('button').click();
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'ink');
    });
    // From here on React's script files never reach the browser: only the
    // page's own head script can set its theme. The script below stores, in
    // the tab's session storage, the theme each page has once the page is read.
    await page.route('**/_next/static/**/*.js', route => route.abort());
    await page.addInitScript(() => {
      document.addEventListener('DOMContentLoaded', () => {
        sessionStorage.setItem(
          'theme-when-read',
          document.documentElement.getAttribute('data-theme') ?? 'system',
        );
      });
    });
    const themeWhenRead = async () => {
      await page.waitForLoadState('domcontentloaded');
      return page.evaluate(() => sessionStorage.getItem('theme-when-read'));
    };
    await test.step('page-skeleton:ST-4-1 click View more on Work’s second box: its case’s page is in ink from its first paint', async () => {
      await openFromBox(page, WORK, SECOND_STAGE.name);
      await expect(page).toHaveURL(detailHref(SECOND_STAGE.cases[0].slug));
      expect(await themeWhenRead()).toBe('ink');
      expect(await pageIsInk(page)).toBe(true);
    });
    await test.step('details-page:A1 click the way back in the header: the home page is in ink', async () => {
      await wayBack(page, WORK_GROUP.backLabel).click();
      await expect(page).toHaveURL(`${HOME_PATH}#${WORK.id}`);
      expect(await themeWhenRead()).toBe('ink');
      expect(await pageIsInk(page)).toBe(true);
    });
    await test.step('reload: the page follows the system again', async () => {
      await page.reload();
      expect(await themeWhenRead()).toBe('system');
      expect(await pageIsInk(page)).toBe(false);
    });
  });
});

test('page-skeleton:ST-4-2 a page opened in a new tab follows the system, though a theme was picked in the tab it came from', async ({
  page,
  context,
}) => {
  await page.emulateMedia({colorScheme: 'light'});
  await openRunningHomePage(page);
  await page.getByRole('banner').getByRole('button').click();
  await expect.poll(() => pageIsInk(page)).toBe(true);
  await sectionTitle(page, WORK).scrollIntoViewIfNeeded();
  const [newTab] = await Promise.all([
    context.waitForEvent('page'),
    viewMoreOf(page, SECOND_STAGE.name).click({modifiers: ['ControlOrMeta']}),
  ]);
  await newTab.emulateMedia({colorScheme: 'light'});
  await expectOpenedAtTop(newTab, SECOND_STAGE.cases[0]);
  expect(await pageIsInk(newTab)).toBe(false);
});
