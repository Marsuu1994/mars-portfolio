// Spec: design/specs/details-page.md
import {describe, expect, it} from 'vitest';
import {
  ArticleBlockKind,
  heading,
  list,
  paragraph,
  quote,
} from '@/content/article';
import {WORDS_PER_MINUTE, readingMinutes} from './readingMinutes';

const words = (count: number) => Array(count).fill('word').join(' ');

describe('readingMinutes', () => {
  it('details-page:PG-3-2 counts whole minutes, rounded up, at least one', () => {
    expect(readingMinutes([paragraph('Hi')])).toBe(1);
    expect(readingMinutes([paragraph(words(WORDS_PER_MINUTE))])).toBe(1);
    expect(readingMinutes([paragraph(words(WORDS_PER_MINUTE + 1))])).toBe(2);
  });

  it('details-page:PG-3-2 counts the words of every block of text, captions included', () => {
    const others = [
      heading('one'),
      quote('one'),
      list('one', 'one'),
      {
        kind: ArticleBlockKind.Picture,
        src: '',
        width: 1,
        height: 1,
        label: 'not counted',
        caption: 'one',
      } as const,
    ];
    // Five words outside the paragraph: the minute is full, and one more word starts the next
    const full = paragraph(words(WORDS_PER_MINUTE - 5));
    const over = paragraph(words(WORDS_PER_MINUTE - 4));
    expect(readingMinutes([full, ...others])).toBe(1);
    expect(readingMinutes([over, ...others])).toBe(2);
  });
});
