import type {Project} from '@/content/projectsSection';
import {MAX_SHOWN_PROJECTS} from './constants';

/**
 * What the section shows of the projects there are: the first four, and
 * whether there are more, so View all shows (spec ALL-3, R2).
 */
export const shownProjects = (projects: readonly Project[]) => ({
  shown: projects.slice(0, MAX_SHOWN_PROJECTS),
  hasMore: projects.length > MAX_SHOWN_PROJECTS,
});
