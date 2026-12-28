import localFont from 'next/font/local';

/**
 * Monocraft, a programming font drawn from Minecraft's lettering, for the
 * role word "software engineer" (`design/design-language/README.md › Type`).
 * Cut down to that phrase's letters; its licence, the SIL Open Font License
 * 1.1, is `public/fonts/Monocraft-OFL.txt`.
 */
export const monocraftFont = localFont({
  src: '../../../../public/fonts/monocraft-subset.woff2',
  weight: '400',
  // The subset has only these letters: show nothing rather than another face
  display: 'block',
  variable: '--font-monocraft',
  adjustFontFallback: false,
});
