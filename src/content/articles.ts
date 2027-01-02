import type {Article} from './article';
import {AGENTIC_WORKFLOW_ARTICLE} from './articles/agenticWorkflow';
import {MARS_PORTFOLIO_ARTICLE} from './articles/marsPortfolio';
import {MCP_PLANNER_ARTICLE} from './articles/mcpPlanner';
import {SPEC_BOUND_AUTONOMY_ARTICLE} from './articles/specBoundAutonomy';

/**
 * The articles written so far, by their case's slug. They sit apart from the
 * cases, so the home page, which shows every case, doesn't carry their text.
 */
const ARTICLES: ReadonlyMap<string, Article> = new Map([
  ['agentic-workflow', AGENTIC_WORKFLOW_ARTICLE],
  ['spec-bound-autonomy', SPEC_BOUND_AUTONOMY_ARTICLE],
  ['mcp-planner', MCP_PLANNER_ARTICLE],
  ['mars-portfolio', MARS_PORTFOLIO_ARTICLE],
]);

/** A case's article, once it is written */
export const articleOf = (slug: string) => ARTICLES.get(slug);
