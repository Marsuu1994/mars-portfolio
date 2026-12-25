// Spec: design/specs/contact-section.md
//
// The Contact section's journey, on the home page. Everything else is held
// by the component tests (`.claude/rules/common/tests.md › Which layer`).
import {expect} from '@playwright/test';
import {
  HOME_PATH,
  expectAtBottom,
  headerLinks,
  isPhone,
  openHomePage,
  test,
} from '../test/homePage';

/** Two of the addresses, as the spec writes them (CT-4) */
const EMAIL_ADDRESS = 'cljmars@gmail.com';
const GITHUB_ADDRESS = 'github.com/marsuu1994';
const GITHUB_URL = 'https://github.com/marsuu1994';

test('contact-section:J1 contact-section:J1-1 contact-section:J1-2 contact-section:J1-3 contact-section:J1-4 contact-section:J2 contact-section:J2-1 reaching Mars: to Contact, point at GitHub, open it in a new tab, then write an email', async ({
  page,
}) => {
  await openHomePage(page);

  await test.step('click Contact in the header: the page scrolls to the bottom, to Contact', async () => {
    await headerLinks(page).getByText('Contact', {exact: true}).click();
    await expectAtBottom(page);
  });

  const github = page.getByRole('link', {name: GITHUB_ADDRESS, exact: true});
  await test.step('contact-section:A3 point at the GitHub address: it is underlined on desktop, and nothing changes on a phone', async () => {
    await github.hover();
    await expect(github).toHaveCSS(
      'text-decoration-line',
      isPhone(page) ? 'none' : 'underline',
    );
  });

  await test.step('contact-section:A2 click the GitHub address: GitHub opens in a new tab, and the page stays where it was', async () => {
    // GitHub itself is stood in for, so the journey never leaves the test
    await page.context().route(GITHUB_URL, route =>
      route.fulfill({
        contentType: 'text/html',
        body: '<title>GitHub</title>',
      }),
    );
    const scrollBefore = await page.evaluate(() => window.scrollY);
    const [newTab] = await Promise.all([
      page.context().waitForEvent('page'),
      github.click(),
    ]);
    await newTab.waitForLoadState();
    expect(newTab.url()).toBe(GITHUB_URL);
    await newTab.close();
    expect(new URL(page.url()).pathname).toBe(HOME_PATH);
    expect(await page.evaluate(() => window.scrollY)).toBe(scrollBefore);
  });

  await test.step('contact-section:A1 click the Email address: the browser hands a new email to Mars to the mail app', async () => {
    // The mail app is outside the browser: what reaches it is the mailto: navigation
    const handedOff = page.evaluate(
      () =>
        new Promise<string>(resolve =>
          document.addEventListener(
            'click',
            event => {
              const link = (event.target as Element).closest('a');
              event.preventDefault();
              resolve(link?.href ?? '');
            },
            {once: true},
          ),
        ),
    );
    await page.getByRole('link', {name: EMAIL_ADDRESS, exact: true}).click();
    expect(await handedOff).toBe(`mailto:${EMAIL_ADDRESS}`);
  });
});
