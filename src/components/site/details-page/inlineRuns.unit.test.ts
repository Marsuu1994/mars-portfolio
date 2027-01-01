// Spec: design/specs/details-page.md
import {describe, expect, it} from 'vitest';
import {RoleLettering} from '@/content/aboutSection';
import {InlineStyle, inlineRuns} from './inlineRuns';

describe('inlineRuns', () => {
  it('details-page:TEXT-1 details-page:TEXT-4 splits a line into plain, bold, italic, code and linked words and roles, without their marks', () => {
    expect(
      inlineRuns(
        '**Dump:** a *place* in [the paper](https://doi.org/1), p. 5, `run *`',
      ),
    ).toEqual([
      {style: InlineStyle.Bold, text: 'Dump:'},
      {style: InlineStyle.Plain, text: ' a '},
      {style: InlineStyle.Italic, text: 'place'},
      {style: InlineStyle.Plain, text: ' in '},
      {style: InlineStyle.Link, text: 'the paper', href: 'https://doi.org/1'},
      {style: InlineStyle.Plain, text: ', p. 5, '},
      // A mark inside code is code
      {style: InlineStyle.Code, text: 'run *'},
    ]);
    // A role keeps how About letters it
    expect(inlineRuns('a {raver}.')).toEqual([
      {style: InlineStyle.Plain, text: 'a '},
      {
        style: InlineStyle.Role,
        text: 'raver',
        role: [{text: 'raver', lettering: RoleLettering.Rainbow}],
      },
      {style: InlineStyle.Plain, text: '.'},
    ]);
    expect(() => inlineRuns('a {pilot}')).toThrow('pilot');
    // Brackets with no address are words
    expect(inlineRuns('one […] if')).toEqual([
      {style: InlineStyle.Plain, text: 'one […] if'},
    ]);
  });
});
