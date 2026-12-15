/** How a run of an article's text is set */
export enum InlineStyle {
  Plain = 'plain',
  Code = 'code',
  Bold = 'bold',
}

export interface InlineRun {
  style: InlineStyle;
  text: string;
}

/** A run in `code` between backticks, or in **bold** between double asterisks */
const MARKED_RUN = /(`[^`]+`|\*\*[^*]+\*\*)/;

/**
 * An article's line of text, split into the runs it sets: plain words,
 * words in `code` between backticks, and words in **bold** between double
 * asterisks. The marks themselves don't show.
 */
export const inlineRuns = (text: string): InlineRun[] =>
  text
    .split(MARKED_RUN)
    .filter(part => part.length > 0)
    .map(part => {
      if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
        return {style: InlineStyle.Code, text: part.slice(1, -1)};
      }
      if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
        return {style: InlineStyle.Bold, text: part.slice(2, -2)};
      }
      return {style: InlineStyle.Plain, text: part};
    });
