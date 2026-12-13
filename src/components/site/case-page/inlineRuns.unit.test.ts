// Spec: design/specs/product-case-page.md
import {describe, expect, it} from 'vitest';
import {InlineStyle, inlineRuns} from './inlineRuns';

describe('inline runs', () => {
  it('product-case-page:ART-5-4 a paragraph splits into plain words, words of code between backticks and words in bold between double asterisks, without the marks', () => {
    expect(inlineRuns('Run `npm test`, then **ship it** and rest')).toEqual([
      {style: InlineStyle.Plain, text: 'Run '},
      {style: InlineStyle.Code, text: 'npm test'},
      {style: InlineStyle.Plain, text: ', then '},
      {style: InlineStyle.Bold, text: 'ship it'},
      {style: InlineStyle.Plain, text: ' and rest'},
    ]);
    expect(inlineRuns('Nothing marked')).toEqual([
      {style: InlineStyle.Plain, text: 'Nothing marked'},
    ]);
  });
});
