/**
 * Helpers for the display box's component tests: find a box's parts the way
 * a reader does, wherever the box shows, and the Coming soon banner they
 * share.
 */
import {page} from 'vitest/browser';
import {cardLabel} from '@/components/site/product-section/constants';
import {SECTION_CARDS} from '@/content/productSection';
import {WORK_CASES} from '@/content/workSection';

/** A display box, by its accessible name */
export const displayBox = (label: string) =>
  page.getByRole('region', {name: label, exact: true});

/** Every display box on the home page, by accessible name and by the name on its seal strip */
export const HOME_BOXES = [
  ...SECTION_CARDS.map(({name}) => ({label: cardLabel(name), name})),
  ...WORK_CASES.map(({name}) => ({label: name, name})),
];

/** A box's three parts, top to bottom: the seal strip, the picture and the text */
export const boxParts = (label: string) =>
  Array.from(displayBox(label).element().children) as HTMLElement[];

/** The title of the text a box shows now */
export const boxTitle = (label: string) =>
  displayBox(label).getByRole('heading');

/** The text a box shows now: its title's row and its description */
export const boxText = (label: string) =>
  boxTitle(label).element().parentElement?.parentElement as HTMLElement;

/** The description a box shows now */
export const boxDescription = (label: string) =>
  boxText(label).querySelector('p') as HTMLElement;

/** View more on the text a box shows now: a button until the thing has a page, then a link */
export const viewMore = (label: string) =>
  boxText(label).querySelector('button, a') as HTMLElement;

/**
 * Presses View more at once, without the pointer moving there first, so a
 * test can time what follows from the press itself.
 */
export const pressViewMore = (label: string) => viewMore(label).click();

/** The Coming soon banner, by what the spec says it reads (BOX-9) */
export const banners = () =>
  page.getByText('Coming soon', {exact: true}).elements() as HTMLElement[];

/** The banner's box: what fades in and out */
export const bannerBox = () => banners()[0].closest('li') as HTMLElement;
