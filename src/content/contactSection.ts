/**
 * The Contact section of the home page: its tagline and the three ways to
 * reach Mars, in the order the section shows them
 * (`design/specs/contact-section.md › Section`).
 */

/** The line under the section's title */
export const CONTACT_TAGLINE = 'Write me a letter.';

export enum ContactLineId {
  Email = 'email',
  LinkedIn = 'linkedin',
  GitHub = 'github',
}

export interface ContactLine {
  id: ContactLineId;
  /** The line's name, shown above its address */
  name: string;
  /** The address as the section shows it */
  address: string;
  /** Where clicking the address leads */
  href: string;
  /** Whether the address opens in a new tab: a profile does, an email doesn't */
  opensInNewTab: boolean;
}

export const CONTACT_LINES: readonly ContactLine[] = [
  {
    id: ContactLineId.Email,
    name: 'Email',
    address: 'cljmars@gmail.com',
    href: 'mailto:cljmars@gmail.com',
    opensInNewTab: false,
  },
  {
    id: ContactLineId.LinkedIn,
    name: 'LinkedIn',
    address: 'linkedin.com/in/liangjun-chu',
    href: 'https://www.linkedin.com/in/liangjun-chu/',
    opensInNewTab: true,
  },
  {
    id: ContactLineId.GitHub,
    name: 'GitHub',
    address: 'github.com/marsuu1994',
    href: 'https://github.com/marsuu1994',
    opensInNewTab: true,
  },
];
