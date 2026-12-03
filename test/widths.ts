/**
 * Below this width the page is laid out for a phone (design language ›
 * Widths): the component and e2e tests both branch on it.
 */
const SHEET_WIDTH = 900;

export const isPhoneWidth = (width: number) => width < SHEET_WIDTH;

/**
 * The wide desktop (design language › Widths): at this width and up, some
 * sections sit two to a row. The same width as `wide:`
 * (`--breakpoint-wide` in globals.css). Only a test for an item that differs
 * there resizes its window to it (test/README.md › Wide desktop).
 */
export const WIDE_DESKTOP_SCREEN = {width: 1440, height: 900};
