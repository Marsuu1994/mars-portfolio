import localFont from 'next/font/local';

/**
 * Noto Serif SC Black, cut down to the seal's two characters, 墨 and 纸
 * (design/design-language/README.md › Type).
 */
export const sealFont = localFont({
  src: './seal-glyphs.woff2',
  weight: '900',
  display: 'swap',
  fallback: ['Songti SC', 'STSong', 'serif'],
  adjustFontFallback: false,
});
