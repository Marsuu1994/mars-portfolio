/**
 * Joins groups of Tailwind classes into one `className`, so a long list can be
 * written one group a line, each with a comment saying what it is for.
 */
export const classNames = (...groups: string[]) =>
  groups.filter(Boolean).join(' ');
