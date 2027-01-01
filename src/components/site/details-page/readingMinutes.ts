import {type ArticleBlock, ArticleBlockKind} from '@/content/article';

/**
 * How many English words a reader reads in a minute: the average over 190
 * studies (Brysbaert, 2019)
 */
export const WORDS_PER_MINUTE = 238;

/** The text a reader reads in one block; code and a drawing's own words don't count */
const textsOf = (block: ArticleBlock): readonly string[] => {
  switch (block.kind) {
    case ArticleBlockKind.Paragraph:
    case ArticleBlockKind.Heading:
    case ArticleBlockKind.Quote:
      return [block.text];
    case ArticleBlockKind.List:
      return block.items;
    case ArticleBlockKind.Picture:
    case ArticleBlockKind.Video:
      return [block.caption];
    case ArticleBlockKind.Table:
      return [...block.columns, ...block.rows.flat()];
    case ArticleBlockKind.Drawing:
      return block.caption ? [block.caption] : [];
    case ArticleBlockKind.Code:
      return [];
    default: {
      const unhandled: never = block;
      return unhandled;
    }
  }
};

const countWords = (text: string) => text.split(/\s+/).filter(Boolean).length;

/** How many minutes an article's body takes to read: whole minutes, rounded up, at least one */
export const readingMinutes = (body: readonly ArticleBlock[]) => {
  const words = body
    .flatMap(textsOf)
    .reduce((total, text) => total + countWords(text), 0);
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
};
