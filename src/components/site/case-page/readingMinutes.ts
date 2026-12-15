import {type ArticleBlock, ArticleBlockKind} from '@/content/article';
import {WORDS_PER_MINUTE} from './constants';

/** The words a reader reads in one block: its text, a figure's caption, a list's items */
const wordsOf = (block: ArticleBlock): string[] => {
  switch (block.kind) {
    case ArticleBlockKind.Paragraph:
    case ArticleBlockKind.Heading:
    case ArticleBlockKind.Quote:
      return [block.text];
    case ArticleBlockKind.Figure:
    case ArticleBlockKind.Picture:
      return [block.caption];
    case ArticleBlockKind.List:
      return [...block.items];
    case ArticleBlockKind.Code:
      return [block.code];
    default: {
      const unhandled: never = block;
      throw new Error(`No words for ${JSON.stringify(unhandled)}`);
    }
  }
};

const countWords = (text: string) =>
  text.split(/\s+/).filter(word => word.length > 0).length;

/** How many minutes an article's body takes to read: whole minutes, rounded up, at least one */
export const readingMinutes = (blocks: readonly ArticleBlock[]) => {
  const words = blocks
    .flatMap(wordsOf)
    .reduce((total, text) => total + countWords(text), 0);
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
};
