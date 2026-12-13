/** The home page's address: /v1 until every section is built (#7) */
export const HOME_PATH = '/v1';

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
