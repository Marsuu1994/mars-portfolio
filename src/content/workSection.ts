import type {DisplayCase} from './displayCase';
import {Drawing} from './drawings';

/**
 * The Work section of the home page: the employer label, the tagline under
 * it, the three stages at WePay and JPMorgan Chase, each holding one case,
 * and the two earlier jobs (`design/specs/work-section.md`).
 *
 * The bios, the boxes' titles and descriptions, and the earlier jobs'
 * descriptions are the owner's own words. The words drawn in each figure
 * live with the figure.
 */

/** The three stages, in the order the section shows them, each named by the level of its case: an app, its systems, a platform */
export enum WorkCaseId {
  App = 'app',
  Systems = 'systems',
  Platform = 'platform',
}

export interface WorkStage {
  id: WorkCaseId;
  /** The title Mars held, in bold in the stage's head */
  role: string;
  /** The company the stage was at */
  company: string;
  team: string;
  /** The months the stage ran */
  months: string;
  /** The owner's short paragraph about the stage */
  bio: string;
  /** The case's name on its box's seal strip */
  name: string;
  /** What the box tells about: one case for now */
  cases: readonly DisplayCase[];
}

export interface EarlierJob {
  /** The company's name */
  name: string;
  years: string;
  role: string;
  description: string;
}

/** The employer label: the companies the stages were at, and the years Mars was there */
export interface WorkEmployer {
  /** The name after the Chase mark */
  name: string;
  years: string;
}

export const WORK_EMPLOYER: WorkEmployer = {
  name: 'JPMorgan Chase',
  years: '2021 – 2025',
};

export const WORK_TAGLINE = 'Three chapters in learning to zoom out.';

export const WORK_STAGES: readonly WorkStage[] = [
  {
    id: WorkCaseId.App,
    role: 'Junior Software Engineer',
    company: 'WePay',
    team: 'Internal Experience',
    months: 'Sep 2021 – Oct 2022',
    bio: "Built internal tools for support and engineering teams. Joined as the team's most junior engineer and grew into tech lead within a year.",
    name: 'App - Risk Dashboard',
    cases: [
      {
        slug: 'risk-dashboard',
        updated: '2026-12-20',
        title: 'Legacy, revived',
        description:
          'Untangled a haunted graveyard into something easy to work with. Features went from two weeks of dev and cross-team release work to three days end to end, with full ownership of the release.',
        drawing: Drawing.Jarvis,
        drawingLabel:
          'Before: ten-plus nested layers. After: a flat tree migrated from the leaves up',
      },
    ],
  },
  {
    id: WorkCaseId.Systems,
    role: 'Senior Software Engineer',
    company: 'WePay',
    team: 'Partner Experience',
    months: 'Oct 2022 – Aug 2023',
    bio: 'Evolved Partner Center, where payment partners run daily operations across transactions, payouts, and API logs. Balanced production stability with forward progress, taking on projects that stretched across multiple systems.',
    name: 'Systems - Email V2',
    cases: [
      {
        slug: 'email-v2',
        updated: '2026-12-20',
        title: 'From side quest to migration',
        description:
          'Turned one async download email into the first production use case on the new email service. It reduced future emails to config and business logic, advancing a broader migration off the monolith.',
        drawing: Drawing.Email,
        drawingLabel:
          'Before: an email flow spread across repos with no owner. After: one path and one schema',
      },
    ],
  },
  {
    id: WorkCaseId.Platform,
    role: 'Lead Software Engineer',
    company: 'Chase',
    team: 'Portal Experience',
    months: 'Aug 2023 – Oct 2025',
    bio: "Worked on Commerce Center, the merchant-facing portal built during a sprawling cross-org effort to absorb WePay into Chase's payment platform. It marked a shift from building on defined platforms to contributing key parts of the platform itself.",
    name: 'Platform - Commerce Center',
    cases: [
      {
        slug: 'commerce-center',
        updated: '2026-12-20',
        title: 'The groundwork behind a 0 → 1 platform',
        description:
          'Owned multiple critical parts during the initial build, delivering foundations that later teams relied on. Brought the portal from inception to its first live merchant in production.',
        drawing: Drawing.CommerceCenter,
        drawingLabel:
          'One shell that loads each part at runtime per merchant entitlement',
      },
    ],
  },
];

/** The small label above the earlier jobs */
export const EARLIER_LABEL = 'Earlier';

/** Mars's two jobs before WePay, the newer first */
export const EARLIER_JOBS: readonly EarlierJob[] = [
  {
    name: 'Cerner Corporation',
    years: '2021',
    role: 'Software Engineer',
    description:
      "Trained as a software apprentice in Cerner's DevAcademy, learning the software development life cycle (SDLC), including agile workflows and code review, then put it into practice on a task tracking system for internal teams.",
  },
  {
    name: 'Lexury Auto Collection',
    years: '2020 – 2021',
    role: 'Marketing Research Analyst',
    description:
      "Studied the used car market with data, from statistics to a machine learning model that predicted car prices. Then went beyond the analyst role, building the company's asset management and HR systems end to end.",
  },
];
