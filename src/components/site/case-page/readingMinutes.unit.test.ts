// Spec: design/specs/product-case-page.md
import {describe, expect, it} from 'vitest';
import {type ArticleBlock, ArticleBlockKind} from '@/content/article';
import {WORDS_PER_MINUTE} from './constants';
import {readingMinutes} from './readingMinutes';

/** A paragraph of `count` words */
const paragraphOf = (count: number): ArticleBlock => ({
  kind: ArticleBlockKind.Paragraph,
  text: Array.from({length: count}, () => 'word').join(' '),
});

describe('reading time', () => {
  it('product-case-page:ART-3 the byline counts the whole minutes the body takes to read, rounded up, at least one', () => {
    expect(readingMinutes([paragraphOf(3)])).toBe(1);
    expect(readingMinutes([paragraphOf(WORDS_PER_MINUTE)])).toBe(1);
    expect(readingMinutes([paragraphOf(WORDS_PER_MINUTE + 1)])).toBe(2);
    // Every block's words count: a heading, a list, a caption and code too
    const blocks: ArticleBlock[] = [
      paragraphOf(WORDS_PER_MINUTE - 4),
      {kind: ArticleBlockKind.Heading, text: 'two words'},
      {kind: ArticleBlockKind.List, items: ['one', 'two']},
      {
        kind: ArticleBlockKind.Code,
        note: 'Terminal',
        code: '$ npm test',
      },
    ];
    expect(readingMinutes(blocks)).toBe(2);
  });
});
