// Spec: design/specs/projects-section.md
import {describe, expect, it} from 'vitest';
import {PROJECTS} from '@/content/projectsSection';
import {shownProjects} from './shownProjects';

/** As many projects as `count`, the four there are repeated, each with its own name */
const projectsOf = (count: number) =>
  Array.from({length: count}, (_, index) => ({
    ...PROJECTS[index % PROJECTS.length],
    name: `Project ${index + 1}`,
  }));

describe('shownProjects', () => {
  it('projects-section:ALL-3 projects-section:ALL-3-1 projects-section:ALL-3-2 projects-section:R2 shows every project and no View all up to four, and past four the first four with View all', () => {
    for (const count of [0, 1, 3, 4]) {
      const projects = projectsOf(count);
      expect(shownProjects(projects)).toEqual({
        shown: projects,
        hasMore: false,
      });
    }
    for (const count of [5, 9]) {
      const projects = projectsOf(count);
      expect(shownProjects(projects)).toEqual({
        shown: projects.slice(0, 4),
        hasMore: true,
      });
    }
  });
});
