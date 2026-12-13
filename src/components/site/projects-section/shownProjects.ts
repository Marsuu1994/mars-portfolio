import type {Project} from '@/content/projectsSection';
import {MAX_SHOWN_PROJECTS, STAGE_SEPARATOR} from './constants';

/**
 * What the section shows of the projects there are: the first four, and
 * whether there are more, so View all shows (spec ALL-3, R2).
 */
export const shownProjects = (projects: readonly Project[]) => ({
  shown: projects.slice(0, MAX_SHOWN_PROJECTS),
  hasMore: projects.length > MAX_SHOWN_PROJECTS,
});

/** What a project's seal strip reads: its name, then its stage when it has one (spec SEC-2-5, SEC-2-6) */
export const sealNameOf = ({name, stage}: Pick<Project, 'name' | 'stage'>) =>
  stage ? `${name}${STAGE_SEPARATOR}${stage}` : name;
