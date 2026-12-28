/** How a run of an article's text is set */
export enum InlineStyle {
  Plain = 'plain',
  Bold = 'bold',
  Italic = 'italic',
  Link = 'link',
}

interface TextRun {
  style: InlineStyle.Plain | InlineStyle.Bold | InlineStyle.Italic;
  text: string;
}

interface LinkRun {
  style: InlineStyle.Link;
  text: string;
  href: string;
}

export type InlineRun = TextRun | LinkRun;

/** A marked run: **bold**, *italic*, or a link, `[its words](its address)` */
const MARKED_RUN = /(\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/;
const LINK = /^\[([^\]]+)\]\(([^)]+)\)$/;

/**
 * An article's text split into the runs it sets: plain words, words in bold
 * or in italic, and links. The marks themselves don't show.
 */
export const inlineRuns = (text: string): InlineRun[] =>
  text
    .split(MARKED_RUN)
    .filter(part => part.length > 0)
    .map((part): InlineRun => {
      const link = LINK.exec(part);
      if (link) return {style: InlineStyle.Link, text: link[1], href: link[2]};
      if (!MARKED_RUN.test(part)) return {style: InlineStyle.Plain, text: part};
      return part.startsWith('**')
        ? {style: InlineStyle.Bold, text: part.slice(2, -2)}
        : {style: InlineStyle.Italic, text: part.slice(1, -1)};
    });
