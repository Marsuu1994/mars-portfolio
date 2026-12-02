/**
 * The About section's copy: the name, the punchline and the role words
 * (design/specs/about-section.md).
 */

/** The name at the top of About, and the page's heading */
export const ABOUT_NAME = 'Liangjun (Mars) Chu';

export const ABOUT_PUNCHLINE =
  'Crafting artifacts on an eternal journey of self exploration';

/** How a role word is lettered: each word has its own (spec ROLE-1) */
export enum RoleLettering {
  /** Square pixel letters in a coding font */
  Pixel = 'pixel',
  /** Cracked into pieces that don't quite line up */
  Cracked = 'cracked',
  /** Thin plain letters */
  Plain = 'plain',
  /** An elegant serif italic in gold */
  Gilded = 'gilded',
  /** Bold spaced letters in a flowing rainbow */
  Rainbow = 'rainbow',
}

export interface RoleWord {
  text: string;
  lettering: RoleLettering;
}

export const ROLE_WORDS: readonly RoleWord[] = [
  {text: 'software engineer', lettering: RoleLettering.Pixel},
  {text: 'imperfect perfectionist', lettering: RoleLettering.Cracked},
  {text: 'pragmatic thinker', lettering: RoleLettering.Plain},
  {text: 'code artist', lettering: RoleLettering.Gilded},
  {text: 'raver', lettering: RoleLettering.Rainbow},
];
