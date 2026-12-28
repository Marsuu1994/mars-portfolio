// Spec: design/specs/contact-section.md
import {beforeEach, describe, expect, it} from 'vitest';
import {page, userEvent} from 'vitest/browser';
import {SECTIONS} from '@/content/sections';
import {
  isPhone,
  motionsOn,
  nextFrames,
  renderHomePage,
  sectionOf,
  sectionTitle,
} from '../../../../test/component/homePage';

const [, , , , CONTACT] = SECTIONS;

/** The section's tagline and its three contact lines, as the spec writes them (Context, CT-2, CT-4) */
const TAGLINE = 'Write me a letter.';
const LINES = [
  {
    name: 'Email',
    address: 'cljmars@gmail.com',
    href: 'mailto:cljmars@gmail.com',
  },
  {
    name: 'LinkedIn',
    address: 'linkedin.com/in/liangjun-chu',
    href: 'https://www.linkedin.com/in/liangjun-chu/',
  },
  {
    name: 'GitHub',
    address: 'github.com/marsuu1994',
    href: 'https://github.com/marsuu1994',
  },
];

const contact = () => sectionOf(CONTACT);
const addressLink = (address: string) =>
  page.getByRole('link', {name: address, exact: true});
/** A contact line's name, found by its text inside Contact */
const lineName = (name: string) =>
  Array.from(contact().querySelectorAll('li *')).find(
    element => element.textContent === name && element.children.length === 0,
  )!;

describe('contact section', () => {
  beforeEach(async () => {
    await renderHomePage();
  });

  it('contact-section:CT-1 contact-section:CT-2 contact-section:CT-2-1 contact-section:CT-2-2 contact-section:CT-4 Contact shows its title, its line, then Email, LinkedIn and GitHub, each name above its address; in one row on desktop, one under the other on a phone', () => {
    const title = sectionTitle(CONTACT).element();
    const tagline = page.getByText(TAGLINE, {exact: true}).element();
    expect(tagline.closest('section')).toBe(contact());
    expect(title.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      tagline.getBoundingClientRect().top,
    );
    const names = LINES.map(({name}) => lineName(name));
    const addresses = LINES.map(({address}) => addressLink(address).element());
    for (const [index, name] of names.entries()) {
      const nameBox = name.getBoundingClientRect();
      const addressBox = addresses[index].getBoundingClientRect();
      expect(addresses[index].closest('section')).toBe(contact());
      expect(tagline.getBoundingClientRect().bottom).toBeLessThanOrEqual(
        nameBox.top,
      );
      // The name sits above its address, the two starting at the same left
      expect(nameBox.bottom).toBeLessThanOrEqual(addressBox.top);
      expect(Math.abs(nameBox.left - addressBox.left)).toBeLessThan(1);
    }
    const tops = names.map(name => name.getBoundingClientRect().top);
    const lefts = names.map(name => name.getBoundingClientRect().left);
    if (isPhone()) {
      expect(tops[0]).toBeLessThan(tops[1]);
      expect(tops[1]).toBeLessThan(tops[2]);
      expect(new Set(lefts.map(Math.round)).size).toBe(1);
    } else {
      expect(new Set(tops.map(Math.round)).size).toBe(1);
      expect(lefts[0]).toBeLessThan(lefts[1]);
      expect(lefts[1]).toBeLessThan(lefts[2]);
    }
  });

  it('contact-section:CT-3 Contact is at least 60% of the window tall, with its content halfway down it, and grows with taller content', async () => {
    const box = contact().getBoundingClientRect();
    expect(box.height).toBeGreaterThanOrEqual(window.innerHeight * 0.6 - 1);
    expect(box.height).toBeLessThan(window.innerHeight * 0.6 + 1);
    // Halfway down the room the section leaves its content, between its padding
    const {paddingTop, paddingBottom} = getComputedStyle(contact());
    const roomMiddle =
      (box.top +
        parseFloat(paddingTop) +
        box.bottom -
        parseFloat(paddingBottom)) /
      2;
    const content = contact().firstElementChild!.getBoundingClientRect();
    expect(
      Math.abs((content.top + content.bottom) / 2 - roomMiddle),
    ).toBeLessThan(2);
    const tall = document.createElement('div');
    tall.style.height = '1600px';
    contact().firstElementChild!.append(tall);
    await expect
      .poll(() => contact().getBoundingClientRect().height)
      .toBeGreaterThan(1600);
  });

  it('contact-section:CT-4 contact-section:A1 contact-section:A2 the Email address writes to Mars in the mail app, and LinkedIn and GitHub open in a new tab with the page staying in its own', () => {
    for (const {address, href} of LINES) {
      const link = addressLink(address).element() as HTMLAnchorElement;
      expect(link.textContent).toBe(address);
      expect(link.href).toBe(href);
    }
    const [email, ...profiles] = LINES.map(
      ({address}) => addressLink(address).element() as HTMLAnchorElement,
    );
    expect(email.target).toBe('');
    for (const profile of profiles) {
      expect(profile.target).toBe('_blank');
      expect(profile.relList.contains('noopener')).toBe(true);
    }
  });

  it('contact-section:A3 contact-section:MO-1 pointing at an address underlines it at once on desktop, and changes nothing on a phone', async () => {
    const link = addressLink(LINES[2].address);
    const underlined = () =>
      getComputedStyle(link.element()).textDecorationLine.includes('underline');
    expect(underlined()).toBe(false);
    await userEvent.hover(link);
    await nextFrames(2);
    expect(motionsOn(link.element())).toEqual([]);
    if (isPhone()) {
      await nextFrames(10);
      expect(underlined()).toBe(false);
      return;
    }
    expect(underlined()).toBe(true);
    await userEvent.unhover(link);
    await nextFrames(2);
    expect(motionsOn(link.element())).toEqual([]);
    expect(underlined()).toBe(false);
  });

  it('contact-section:R1 contact-section:R2 in Contact only the three addresses can be clicked, and an address is text you can select and copy', () => {
    const links = Array.from(contact().querySelectorAll('a'));
    expect(links.map(link => link.textContent)).toEqual(
      LINES.map(({address}) => address),
    );
    for (const {name, address} of LINES) {
      expect(lineName(name).closest('a, button')).toBeNull();
      const link = addressLink(address).element();
      expect(getComputedStyle(link).userSelect).not.toBe('none');
      const selection = window.getSelection()!;
      selection.selectAllChildren(link);
      expect(selection.toString()).toBe(address);
      selection.removeAllRanges();
    }
  });
});
