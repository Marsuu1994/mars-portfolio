import localFont from 'next/font/local';

/**
 * The two faces Diary to Paint's drawing sets its words in
 * (design/design-language/README.md › Type), each cut down to the words the
 * drawing writes, so a word added to the drawing needs its letters added to
 * the file too.
 */

/**
 * Noto Serif SC 500, a Song face, for the diary's three keywords. Cut down to
 * their characters; its licence, the SIL Open Font License 1.1, is
 * `public/fonts/Noto-Serif-SC-OFL.txt`.
 */
export const keywordFont = localFont({
  src: '../../../../../public/fonts/diary-keyword-glyphs.woff2',
  weight: '500',
  // The subset has only these characters: show nothing rather than another face
  display: 'block',
  fallback: ['Songti SC', 'STSong', 'serif'],
  adjustFontFallback: false,
});

/**
 * Source Serif 4 italic 400, with its optical sizes, for the diary's date
 * and the keywords' translations. Cut down to their letters; its licence,
 * the SIL Open Font License 1.1, is `public/fonts/Source-Serif-4-OFL.txt`.
 */
export const diaryItalicFont = localFont({
  src: '../../../../../public/fonts/source-serif-4-italic-subset.woff2',
  weight: '400',
  style: 'italic',
  // The subset has only these letters: show nothing rather than another face
  display: 'block',
  fallback: ['Georgia', 'serif'],
  adjustFontFallback: false,
});
