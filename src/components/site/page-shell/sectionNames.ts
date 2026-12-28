import type {Section} from '@/content/sections';

/** A dot's name on the rail: the section's number and title, `01 About`. */
export const railName = (index: number, {title}: Section) =>
  `${String(index + 1).padStart(2, '0')} ${title}`;

/** A dot's accessible name */
export const railDotLabel = ({title}: Section) => `Go to ${title}`;

/** The page's address for a section: `#about` */
export const sectionHref = ({id}: Section) => `#${id}`;
