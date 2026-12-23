import localFont from 'next/font/local';

/**
 * The site's four faces, served from `public/fonts/` with their licences
 * (`design/design-language/README.md › Type`). Each sets a CSS variable that
 * `globals.css` names its font utility after. Each file holds the Latin
 * letters only.
 */

/** Geist, every weight: the body, the header, the section titles */
export const geistSans = localFont({
  src: '../../public/fonts/geist-latin.woff2',
  weight: '100 900',
  variable: '--font-geist-sans',
});

/** Geist Mono, every weight: what is measured or labelled */
export const geistMono = localFont({
  src: '../../public/fonts/geist-mono-latin.woff2',
  weight: '100 900',
  variable: '--font-geist-mono',
});

/** Source Serif 4, every weight and optical size: About's punchline */
export const sourceSerif = localFont({
  src: '../../public/fonts/source-serif-4-latin.woff2',
  weight: '200 900',
  variable: '--font-source-serif',
  adjustFontFallback: 'Times New Roman',
});

/** Cormorant Garamond italic 600: only About's role word "code artist" */
export const cormorant = localFont({
  src: '../../public/fonts/cormorant-garamond-latin-600-italic.woff2',
  weight: '600',
  style: 'italic',
  variable: '--font-cormorant',
  adjustFontFallback: 'Times New Roman',
});
