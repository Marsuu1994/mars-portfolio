import localFont from 'next/font/local';

/**
 * Cinzel 500, carved Roman capitals whose lower case is drawn as small
 * capitals, for "perfectionist" in the role word "pragmatic perfectionist"
 * (`design/design-language/README.md › Type`). Cut down to that word's
 * letters; its licence, the SIL Open Font License 1.1, is
 * `public/fonts/Cinzel-OFL.txt`.
 */
export const cinzelFont = localFont({
  src: '../../../../public/fonts/cinzel-500-subset.woff2',
  weight: '500',
  // The subset has only these letters: show nothing rather than another face
  display: 'block',
  variable: '--font-cinzel',
  adjustFontFallback: false,
});
