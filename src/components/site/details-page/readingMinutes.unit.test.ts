// Spec: design/specs/details-page.md
import {describe, expect, it} from 'vitest';
import {
  ArticleBlockKind,
  heading,
  list,
  paragraph,
  quote,
} from '@/content/article';
import {Drawing} from '@/content/drawings';
import {WORDS_PER_MINUTE, readingMinutes} from './readingMinutes';

const words = (count: number) => Array(count).fill('word').join(' ');

describe('readingMinutes', () => {
  it('details-page:PG-3-2 counts whole minutes, rounded up, at least one', () => {
    expect(readingMinutes([paragraph('Hi')])).toBe(1);
    expect(readingMinutes([paragraph(words(WORDS_PER_MINUTE))])).toBe(1);
    expect(readingMinutes([paragraph(words(WORDS_PER_MINUTE + 1))])).toBe(2);
  });

  it('details-page:PG-3-2 counts the words of every block of text, captions and tables included, and leaves out the blocks of code', () => {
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
      {
        kind: ArticleBlockKind.Video,
        youtubeId: '',
        label: 'not counted',
        caption: 'one',
      } as const,
      {
        kind: ArticleBlockKind.Drawing,
        drawing: Drawing.Portfolio,
        label: 'not counted',
        caption: 'one',
      } as const,
      {
        kind: ArticleBlockKind.Table,
        columns: ['one'],
        rows: [['one']],
      } as const,
      {
        kind: ArticleBlockKind.Code,
        code: 'not counted',
        highlight: 'not',
      } as const,
    ];
    // Nine words outside the paragraph: the minute is full, and one more word starts the next
    const full = paragraph(words(WORDS_PER_MINUTE - 9));
    const over = paragraph(words(WORDS_PER_MINUTE - 8));
    expect(readingMinutes([full, ...others])).toBe(1);
    expect(readingMinutes([over, ...others])).toBe(2);
  });
});
