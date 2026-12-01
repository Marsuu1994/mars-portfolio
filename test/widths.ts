/**
 * Below this width the page is laid out for a phone (design language ›
 * Widths): the component and e2e tests both branch on it.
 */
const SHEET_WIDTH = 900;

export const isPhoneWidth = (width: number) => width < SHEET_WIDTH;
