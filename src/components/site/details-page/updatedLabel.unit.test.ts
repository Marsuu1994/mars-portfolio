// Spec: design/specs/details-page.md
import {describe, expect, it} from 'vitest';
import {updatedLabel} from './updatedLabel';

describe('updatedLabel', () => {
  it('details-page:PG-3-1 the info line names the day the page was last updated, the same in every time zone', () => {
    expect(updatedLabel('2026-12-20')).toBe('Updated Dec 20, 2026');
    expect(updatedLabel('2027-01-05')).toBe('Updated Jan 5, 2027');
  });
});
