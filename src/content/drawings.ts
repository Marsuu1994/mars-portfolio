/**
 * Every drawing on the site, by the key a case's content names it with. Each
 * key maps to the component that draws it (`src/components/site/drawings/`).
 */
export enum Drawing {
  // Decided drawings
  AgenticWorkflow = 'agentic-workflow',
  SpecBoundAutonomy = 'spec-bound-autonomy',
  McpPlanner = 'mcp-planner',
  FutureDirections = 'future-directions',
  Jarvis = 'jarvis',
  Email = 'email',
  CommerceCenter = 'commerce-center',
  DiaryToPaint = 'diary-to-paint',
  IdeaLibrary = 'idea-library',
  // Placeholder sketches, until each is drawn
  StackedSheets = 'stacked-sheets',
  CrossedCircle = 'crossed-circle',
  Portfolio = 'portfolio',
  LetsCook = 'lets-cook',
}
