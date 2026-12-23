/**
 * The About section's copy: the name, the punchline and the role words
 * (`design/specs/about-section.md`).
 */

/** The name at the top of About, and the page's heading */
export const ABOUT_NAME = 'Liangjun (Mars) Chu';

export const ABOUT_PUNCHLINE =
  'Crafting artifacts on an eternal journey of self exploration';

/** How a word of a role is lettered (spec ROLE-1) */
export enum RoleLettering {
  /** Square pixel letters in a coding font */
  Pixel = 'pixel',
  /** Thin plain letters in dark grey */
  Plain = 'plain',
  /** Carved Roman capitals on a type designer's guide lines */
  Carved = 'carved',
  /** Plain bold letters with a grey wash drifting through them */
  Washed = 'washed',
  /** An elegant serif italic in gold */
  Gilded = 'gilded',
  /** Bold spaced letters in a flowing rainbow */
  Rainbow = 'rainbow',
}

/** A run of a role word's text in one lettering */
export interface RolePart {
  text: string;
  lettering: RoleLettering;
}

/**
 * A role word: one phrase, in one lettering, or in a few set unlike each
 * other, as pragmatic perfectionist is
 */
export type RoleWord = readonly RolePart[];

export const ROLE_WORDS: readonly RoleWord[] = [
  [{text: 'software engineer', lettering: RoleLettering.Pixel}],
  [
    {text: 'pragmatic', lettering: RoleLettering.Plain},
    {text: 'perfectionist', lettering: RoleLettering.Carved},
  ],
  [{text: 'critical thinker', lettering: RoleLettering.Washed}],
  [{text: 'code artist', lettering: RoleLettering.Gilded}],
  [{text: 'raver', lettering: RoleLettering.Rainbow}],
];
