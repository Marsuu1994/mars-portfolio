import {type CaseArticle, heading, list, paragraph, quote} from './article';
import {WorkCaseSlug} from './workSection';

/*
 * The Work cases' articles. Each tells only what the owner has told about the
 * case: his story of Jarvis, and the words in the Email and Commerce Center
 * figures. A fact the owner hasn't given, such as a year or a team's size, is
 * left out rather than guessed.
 */

const JARVIS: CaseArticle = {
  title: 'Moving Jarvis to React, with zero downtime',
  lede: 'The risk team’s dashboard was the code nobody wanted to touch. I moved it to React from the leaves up, while it kept running.',
  heroCaption:
    'Before: more than ten nested layers. After: a flat tree, moved over from the leaves up',
  body: [
    paragraph(
      'Jarvis was the risk team’s internal dashboard at WePay, the place where manual reviews happen. It was built in Angular, while the rest of the company had moved to React. Nobody wanted to touch it, and for a while nobody had to.',
    ),
    heading('Why nobody touched it'),
    paragraph(
      'The screen was more than ten layers of UI deep, nested inside each other. The real cost showed up whenever the risk team asked for something new. Adding one panel took three changes, none of them in the UI:',
    ),
    list(
      'a change to the backend’s configuration;',
      'a script run against the production database, by SRE;',
      'new access-control logic in the backend.',
    ),
    paragraph(
      'So a UI change was really a backend change, a database change and a hand-off to another team. Every new panel waited on all three.',
    ),
    heading('Not a rewrite'),
    paragraph(
      'Our previous tech lead had floated the idea of a React rewrite. I picked it up, and I kept pitching it. What made it possible to say yes to was that it wasn’t a rewrite at all: there was no big-bang switch, no freeze, and no day the old app went dark.',
    ),
    paragraph(
      'Instead, React ran inside the Angular app. Both stacks lived side by side, and Jarvis stayed up the whole time. The panels at the leaves of the tree moved first, one by one, and the move worked its way up from there.',
    ),
    quote('Leaves first, and the tree keeps running while it changes.'),
    heading('A flat tree'),
    paragraph(
      'On the way up, the tree got flatter. What was more than ten layers became three: the app, a dashboard, and its panels. Each panel’s configuration, and the rules for who can see it, moved out of the backend and into the frontend, next to the panel itself.',
    ),
    heading('Selling it'),
    paragraph(
      'To the product manager and the managers, the case was short: no change to what users see, no change to the API, and a rollout a panel at a time.',
    ),
    heading('What changed'),
    paragraph(
      'A change that only touched the UI no longer needed a script on the production database. The visibility rules ran in the frontend. And once there were docs, examples and a live proof of concept, the work could be handed out: teammates built more than twenty panels, in parallel.',
    ),
    paragraph(
      'That last part mattered most to me. I designed the framework and handed out the panels, and the panels themselves were built by my teammates, side by side.',
    ),
    quote(
      'A legacy system nobody wants to touch often hides a real opportunity.',
    ),
  ],
};

const EMAIL: CaseArticle = {
  title: 'Email V2: from many owners to one path',
  lede: 'Sending an email ran across three teams and several repos. The new path took one message and one schema, and a new email became configuration.',
  heroCaption:
    'Before: an email flow spread across repos with no clear owner. After: one path and one schema',
  body: [
    paragraph(
      'Take one email the product sends, the one that answers a download request. To follow it from the request to the inbox, you had to read code owned by three teams, in several repos, and part of it lived in a monolith that was being retired.',
    ),
    heading('Many owners is no owner'),
    paragraph(
      'The download service, the partner service and the old monolith each held a piece of the flow, and email code sat in more than one repo before anything reached the third-party mailer. When something went wrong, the first question wasn’t what broke. It was whose it was.',
    ),
    paragraph(
      'And the monolith that part of the flow leaned on was on its way out, so leaving the flow as it was wasn’t an option either.',
    ),
    heading('One message, one schema'),
    paragraph(
      'Email V2 put one path in place of the spread. A download request becomes one message, in one schema, and one email service takes it from there.',
    ),
    quote('One message, one schema, one service.'),
    heading('A new email became configuration'),
    paragraph(
      'The test of the new path was what it took to add an email. It came down to two steps:',
    ),
    list('Configure it.', 'Write its business logic.'),
    paragraph(
      'Everything else belonged to the email service. A new email stopped being a project across teams and repos, and became an entry in a configuration plus the logic that is really its own.',
    ),
  ],
};

const COMMERCE_CENTER: CaseArticle = {
  title: 'Chase Commerce Center: one shell, many parts',
  lede: 'A frontend platform for merchants of every size, built from zero: one shell that loads each part of the product at runtime, by what each merchant is entitled to.',
  heroCaption:
    'One shell that loads each part at runtime, by each merchant’s entitlements',
  body: [
    paragraph(
      'Chase Commerce Center serves merchants of very different sizes: small businesses, mid-market companies and enterprises, in several countries. A small business and an enterprise don’t need the same product, but they should get one front door.',
    ),
    heading('From zero'),
    paragraph(
      'I built the frontend platform from zero. Its centre is a shell: when a merchant signs in, the shell reads what that merchant is entitled to and loads each part of the product at runtime. The parts are separate frontends, micro-frontends, mounted into the shell when they are needed and not before.',
    ),
    list(
      '**Onboarding**: one entry point that says where you stand and what to do next.',
      '**Payments**',
      '**Transactions**',
      '**Dashboards**',
      '**Users**',
    ),
    paragraph(
      'The shell decides which parts a merchant sees, so the same platform serves a small business and an enterprise.',
    ),
    quote(
      'One front door, and each merchant sees the rooms they’re entitled to.',
    ),
    heading('How the parts load'),
    paragraph(
      'The shell mounts the parts with Webpack Module Federation. The configuration of the UI is stored in the database. Each part’s build files are deployed by CI/CD to S3 and served from a CDN.',
    ),
    heading('What sits underneath'),
    paragraph(
      'Under the parts there are three layers, each shared by all of them:',
    ),
    list(
      '**A shared component library and design tokens**, so separate parts still look like one product.',
      '**A backend-for-frontend**, a Spring Boot service on AWS ECS, that gives the frontends what they need in the shape they need it.',
      '**Domain services**, across the payment stacks, which the backend-for-frontend talks to.',
    ),
    paragraph(
      'The parts load on their own, while the shell, the components and the tokens keep the whole thing feeling like one place.',
    ),
  ],
};

/**
 * Each work case's article, by its slug (design/specs/case-page.md). The
 * drawing is the case's own, in `workSection.ts`.
 */
export const WORK_ARTICLES: Record<WorkCaseSlug, CaseArticle> = {
  [WorkCaseSlug.Jarvis]: JARVIS,
  [WorkCaseSlug.Email]: EMAIL,
  [WorkCaseSlug.CommerceCenter]: COMMERCE_CENTER,
};
