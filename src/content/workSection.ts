/**
 * The Work section of the home page: its tagline, its three cases, and the
 * words drawn in each case's complexity figure
 * (design/specs/work-section.md).
 *
 * The tagline, and each case's title and description, are placeholders until
 * the owner writes them. The case names and the figures' words are real.
 */

/** The three cases, in the order the section shows them: an app, its systems, a platform */
export enum WorkCaseId {
  App = 'app',
  Systems = 'systems',
  Platform = 'platform',
}

export interface WorkCase {
  id: WorkCaseId;
  /** The case's name on its box's seal strip */
  name: string;
  title: string;
  /** Any length: the box cuts it at two lines */
  description: string;
  /** What the case's complexity figure shows, for a reader who can't see it */
  figureLabel: string;
}

export const WORK_TAGLINE = 'Tagline placeholder';

const TITLE_PLACEHOLDER = 'Title placeholder';
const DESCRIPTION_PLACEHOLDER = 'Description placeholder';

export const WORK_CASES: readonly WorkCase[] = [
  {
    id: WorkCaseId.App,
    name: 'App - Jarvis',
    title: TITLE_PLACEHOLDER,
    description: DESCRIPTION_PLACEHOLDER,
    figureLabel:
      'Before: ten-plus nested layers. After: a flat tree migrated from the leaves up',
  },
  {
    id: WorkCaseId.Systems,
    name: 'Systems - Email V2 Migration',
    title: TITLE_PLACEHOLDER,
    description: DESCRIPTION_PLACEHOLDER,
    figureLabel:
      'Before: an email flow spread across repos with no owner. After: one path and one schema',
  },
  {
    id: WorkCaseId.Platform,
    name: 'Platform - Chase Commerce Center',
    title: TITLE_PLACEHOLDER,
    description: DESCRIPTION_PLACEHOLDER,
    figureLabel:
      'One shell that loads each part at runtime per merchant entitlement',
  },
];

/** The labels over a figure's two halves */
export const BEFORE_LABEL = 'BEFORE';
export const AFTER_LABEL = 'AFTER';

/**
 * A figure's closing line, the heaviest words in it: on one line on
 * desktop, and broken after its first part on a phone.
 */
type Caption = readonly [string, string];

/** Jarvis: ten-plus nested layers, migrated from the leaves up into a flat tree */
export const JARVIS_FIGURE = {
  innermost: 'panel',
  addPanelTitle: 'To add one panel:',
  addPanelSteps: [
    '· a backend config change',
    '· a production database script, run by SRE',
    '· new access rules in the backend',
  ],
  beforeCaption: [
    '10+ nested layers.',
    'Nobody wanted to touch it.',
  ] as Caption,
  root: 'App',
  branch: 'Dashboard',
  direction: 'leaves first',
  migrated: 'React',
  notYet: 'Angular, not yet',
  afterNote: [
    'Both run in one app. No downtime, no UX change,',
    'no API change: panels handed out in parallel.',
  ],
} as const;

/** Email V2 Migration: an email flow across repos with no owner, gathered into one path and one schema */
export const EMAIL_FIGURE = {
  scattered: [
    'Download service',
    'Partner service',
    'Monolith (retiring)',
    'Email code · repo A',
    'repo B',
    'repo C',
    'Third-party mailer',
  ],
  noOwner: 'owner?',
  beforeCaption: [
    'Three teams, several repos,',
    'one retiring monolith.',
  ] as Caption,
  path: [
    'A download request',
    'Download service',
    'One message, one schema',
    'Email service',
  ],
  addEmailTitle: 'To add an email',
  addEmailSteps: ['1  Configure it.', '2  Write its business logic.'],
  afterCaption: 'A new email became configuration.',
} as const;

/** Chase Commerce Center: one shell that loads each part at runtime per merchant entitlement */
export const COMMERCE_CENTER_FIGURE = {
  whoItServes: 'WHO IT SERVES',
  segments: ['Small business', 'Mid-market', 'Enterprise', 'Several countries'],
  shell: 'Shell',
  shellDoes: [
    'reads each merchant’s entitlements,',
    'loads each part at runtime',
  ],
  parts: ['Onboarding', 'Payments', 'Transactions', 'Dashboards', 'Users'],
  onboardingNote: [
    'Onboarding: one entry point that says',
    'where you stand and what to do next',
  ],
  componentLibrary: 'Shared component library and design tokens',
  backendForFrontend: 'Backend-for-frontend',
  caption: 'Domain services, across the payment stacks',
} as const;
