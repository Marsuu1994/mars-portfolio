// Spec: design/specs/home.md
import {describe, expect, it} from 'vitest';
import {SECTIONS} from '@/content/sections';
import {railName} from './sectionNames';

describe('sectionNames', () => {
  it('home:RL-5 each dot is named by its section number and title', () => {
    expect(SECTIONS.map((section, index) => railName(index, section))).toEqual([
      '01 About',
      '02 Mars Workbench',
      '03 Projects',
      '04 Work',
      '05 Contact',
    ]);
  });
});
