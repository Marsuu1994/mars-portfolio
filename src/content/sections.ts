/** The home page's address: the site's root */
export const HOME_PATH = '/';

/** The home page's five sections, in the order the page shows them. */
export enum SectionId {
  About = 'about',
  Workbench = 'workbench',
  Projects = 'projects',
  Work = 'work',
  Contact = 'contact',
}

export interface Section {
  /** The section's anchor: the page's address followed by `#id` */
  id: SectionId;
  /** The section's title, and its name on the rail */
  title: string;
  /** The section's link in the header */
  navLabel: string;
}

export const SECTIONS: readonly Section[] = [
  {id: SectionId.About, title: 'About', navLabel: 'About'},
  {id: SectionId.Workbench, title: 'Mars Workbench', navLabel: 'Product'},
  {id: SectionId.Projects, title: 'Projects', navLabel: 'Projects'},
  {id: SectionId.Work, title: 'Work', navLabel: 'Work'},
  {id: SectionId.Contact, title: 'Contact', navLabel: 'Contact'},
];

/** A case's own page: under the home page, named for its section, then the case */
export const casePath = (section: SectionId, slug: string) =>
  `${HOME_PATH}${section}/${slug}`;
