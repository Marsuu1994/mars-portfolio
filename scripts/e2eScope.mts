/**
 * Which e2e specs a change needs, read off the paths it changes. A branch
 * runs only these, and main runs every spec (`.claude/rules/project/tests.md › e2e`). The
 * command is scripts/affectedE2e.mts.
 *
 * The site is one page, so every spec opens all of it, and a change can only
 * be placed by where it is:
 * - a section's folder or content file: that section's spec, and home's,
 *   whose journeys scroll through every section;
 * - a drawing's folder: that drawing's spec, and home's;
 * - one e2e spec: that spec alone;
 * - docs, reviews, the harness's own files, and unit and component tests:
 *   no spec;
 * - anything else, or a path none of these names: every spec, so a path
 *   this file doesn't know about is never left untested.
 */

/** Every spec, or only the ones listed (none at all when it is empty) */
export type E2eScope = {all: true} | {all: false; specs: string[]};

const E2E_DIR = 'e2e/';
const SPEC_SUFFIX = '.spec.ts';
const HOME_SPEC = `${E2E_DIR}home${SPEC_SUFFIX}`;
const SECTIONS_DIR = 'src/components/site/';
const DRAWINGS_DIR = `${SECTIONS_DIR}drawings/`;
const CONTENT_DIR = 'src/content/';
const DRAWING_SPEC_SUFFIX = `-drawing${SPEC_SUFFIX}`;

/** Paths that no e2e spec can see change */
const NO_E2E = [
  /^design\//,
  /^reviews\//,
  /^\.claude\//,
  /\.md$/,
  /\.unit\.test\.ts$/,
  /\.component\.test\.tsx$/,
  /^test\/component\//,
  /^scripts\/(?!e2eScope|affectedE2e)/,
  /^(vitest\.config\.mts|eslint\.config\.mjs|knip\.jsonc|\.prettierrc\.json|\.prettierignore)$/,
];

/** about-section → aboutSection, the name of its content file */
const camelCase = (kebab: string) =>
  kebab.replace(/-(\w)/g, (_match, letter: string) => letter.toUpperCase());

/** The specs one changed path needs, or null when it needs every spec */
const specsForPath = (path: string, specs: string[]): string[] | null => {
  if (NO_E2E.some(pattern => pattern.test(path))) return [];
  if (specs.includes(path)) return [path];
  for (const spec of specs) {
    const name = spec.slice(E2E_DIR.length, -SPEC_SUFFIX.length);
    const isSection =
      path.startsWith(`${SECTIONS_DIR}${name}/`) ||
      path === `${CONTENT_DIR}${camelCase(name)}.ts`;
    const drawing = spec.endsWith(DRAWING_SPEC_SUFFIX)
      ? spec.slice(E2E_DIR.length, -DRAWING_SPEC_SUFFIX.length)
      : undefined;
    const isDrawing =
      drawing !== undefined && path.startsWith(`${DRAWINGS_DIR}${drawing}/`);
    if (isSection || isDrawing) return [spec, HOME_SPEC];
  }
  return null;
};

/**
 * The e2e specs that `changedPaths` need, out of `specs` (every e2e spec's
 * path, such as `e2e/home.spec.ts`).
 */
export const findE2eScope = (
  changedPaths: string[],
  specs: string[],
): E2eScope => {
  const needed = new Set<string>();
  for (const path of changedPaths) {
    const specsForChange = specsForPath(path, specs);
    if (specsForChange === null) return {all: true};
    for (const spec of specsForChange) needed.add(spec);
  }
  return {all: false, specs: [...needed].sort()};
};
