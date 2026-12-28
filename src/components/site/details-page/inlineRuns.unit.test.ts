// Spec: design/specs/details-page.md
import {describe, expect, it} from 'vitest';
import {InlineStyle, inlineRuns} from './inlineRuns';

describe('inlineRuns', () => {
  it('details-page:ART-3 splits a line into plain, bold, italic and linked words, without their marks', () => {
    expect(
      inlineRuns('**Dump:** a *place* in [the paper](https://doi.org/1), p. 5'),
    ).toEqual([
      {style: InlineStyle.Bold, text: 'Dump:'},
      {style: InlineStyle.Plain, text: ' a '},
      {style: InlineStyle.Italic, text: 'place'},
      {style: InlineStyle.Plain, text: ' in '},
      {style: InlineStyle.Link, text: 'the paper', href: 'https://doi.org/1'},
      {style: InlineStyle.Plain, text: ', p. 5'},
    ]);
    // Brackets with no address are words
    expect(inlineRuns('one […] if')).toEqual([
      {style: InlineStyle.Plain, text: 'one […] if'},
    ]);
  });
});
