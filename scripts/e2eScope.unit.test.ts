import {describe, expect, it} from 'vitest';
import {findE2eScope} from './e2eScope.mts';

const SPECS = [
  'e2e/about-section.spec.ts',
  'e2e/home.spec.ts',
  'e2e/idea-library-drawing.spec.ts',
  'e2e/product-section.spec.ts',
];

const only = (...specs: string[]) => ({all: false, specs: specs.sort()});

describe('findE2eScope', () => {
  it("a section's folder or content file needs its spec and home's", () => {
    expect(
      findE2eScope(
        ['src/components/site/product-section/demo/Demo.tsx'],
        SPECS,
      ),
    ).toEqual(only('e2e/product-section.spec.ts', 'e2e/home.spec.ts'));
    expect(findE2eScope(['src/content/aboutSection.ts'], SPECS)).toEqual(
      only('e2e/about-section.spec.ts', 'e2e/home.spec.ts'),
    );
  });

  it("a drawing's folder needs its spec and home's", () => {
    expect(
      findE2eScope(
        ['src/components/site/drawings/idea-library/IdeaLibrary.tsx'],
        SPECS,
      ),
    ).toEqual(only('e2e/idea-library-drawing.spec.ts', 'e2e/home.spec.ts'));
  });

  it('an e2e spec needs only itself', () => {
    expect(findE2eScope(['e2e/about-section.spec.ts'], SPECS)).toEqual(
      only('e2e/about-section.spec.ts'),
    );
  });

  it('docs, the harness and the lower layers need no spec', () => {
    expect(
      findE2eScope(
        [
          'design/specs/home.md',
          'reviews/146.md',
          'README.md',
          '.claude/skills/spec-and-build/SKILL.md',
          'src/components/ui/motion.unit.test.ts',
          'src/app/HomePage.component.test.tsx',
          'test/component/setup.ts',
          'scripts/checkSpec.mts',
          'eslint.config.mjs',
        ],
        SPECS,
      ),
    ).toEqual(only());
  });

  it('a shared part, a path it knows nothing of, or its own code needs every spec', () => {
    for (const path of [
      'src/app/globals.css',
      'src/components/ui/fireworks/fireworksHost.ts',
      'src/components/site/page-shell/Rail.tsx',
      'src/components/site/drawings/LetsCookDrawing.tsx',
      'src/content/sections.ts',
      'public/workbench-demo-desktop.mp4',
      'package-lock.json',
      'playwright.config.ts',
      'test/homePage.ts',
      '.github/workflows/ci.yml',
      'scripts/e2eScope.mts',
      'somewhere/new.ts',
    ]) {
      expect(
        findE2eScope(['src/content/aboutSection.ts', path], SPECS),
      ).toEqual({all: true});
    }
  });
});
