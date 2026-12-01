import path from 'node:path';
import {RuleTester} from 'eslint';
import tseslint from 'typescript-eslint';
import {describe, it} from 'vitest';
import {destructureData} from './destructureData.mts';

/**
 * The first case starts TypeScript and parses its DOM types, about 2 s on its
 * own and past Vitest's 5 s when `npm test` runs the component tests beside it.
 */
const TYPED_LINT_TIMEOUT_MS = 20_000;

RuleTester.describe = (name, run) =>
  describe(name, {timeout: TYPED_LINT_TIMEOUT_MS}, run);
RuleTester.it = it;

const ruleTester = new RuleTester({
  languageOptions: {
    parser: tseslint.parser,
    parserOptions: {
      // The fixture isn't a file on disk: the project service types it with
      // the repository's tsconfig (DOM types included).
      projectService: {
        allowDefaultProject: ['scripts/eslint/fixture.ts'],
        defaultProject: 'tsconfig.json',
      },
      tsconfigRootDir: path.resolve(import.meta.dirname, '../..'),
    },
  },
});

/** Where every test case's code is said to live */
const filename = path.resolve(import.meta.dirname, 'fixture.ts');

const POINT = 'interface Point { x: number; y: number }';

const valid: RuleTester.ValidTestCase[] = [
  {
    name: 'one property of our own object can stay a single read',
    code: `${POINT} export const right = (point: Point) => point.x + 1;`,
  },
  {
    name: 'the same property read twice is one property',
    code: `${POINT} export const doubled = (point: Point) => point.x + point.x;`,
  },
  {
    name: 'destructured reads pass',
    code: `${POINT} export const sum = ({x, y}: Point) => x + y;`,
  },
  {
    name: 'a library object is left alone: its values are live',
    code: `export const look = (link: Element) => {
        const after = getComputedStyle(link, '::after');
        return after.content !== 'none' && after.height !== '0px';
      };`,
  },
  {
    name: 'globals are left alone',
    code: 'export const area = () => window.innerWidth * window.innerHeight;',
  },
  {
    name: 'an enum is read by its full name',
    code: `enum Theme { Paper = 'paper', Ink = 'ink' }
        export const both = [Theme.Paper, Theme.Ink];`,
  },
  {
    name: 'an imported enum is read by its full name',
    code: `import {SectionId} from '../../src/content/sections';
      export const both = [SectionId.About, SectionId.Contact];`,
  },
  {
    name: 'a constant group named in capitals is read by its full name',
    code: `const SHAPE = {minRays: 6, extraRays: 4};
        export const rays = SHAPE.minRays + SHAPE.extraRays;`,
  },
  {
    name: 'a property only type narrowing allows is left alone',
    code: `type Shape = {kind: 'circle'; radius: number} | {kind: 'square'; side: number};
        export const size = (shape: Shape) =>
          shape.kind === 'circle' ? shape.radius : shape.side;`,
  },
  {
    name: 'method calls and writes are not reads',
    code: `interface Counter { count: number; total: number; reset: () => void; log: () => void }
        export const tick = (counter: Counter) => {
          counter.reset();
          counter.log();
          counter.count += 1;
          counter.total = 0;
        };`,
  },
  {
    name: 'a namespace import is read by its full name',
    code: `import * as sections from '../../src/content/sections';
      export const both = [sections.SECTIONS, sections.SectionId];`,
  },
  {
    name: 'a variable assigned again is left alone',
    code: `${POINT} export const walk = (points: Point[]) => {
        let point = points[0];
        const start = point.x;
        point = points[1];
        return start + point.y;
      };`,
  },
];

const invalid: RuleTester.InvalidTestCase[] = [
  {
    name: 'two properties of our own object',
    code: `${POINT} export const sum = (point: Point) => point.x + point.y;`,
    errors: [
      {messageId: 'destructure', data: {name: 'point', properties: '`x`, `y`'}},
    ],
  },
  {
    name: 'an object literal we wrote is our own',
    code: `const box = {left: 1, width: 2};
        export const right = box.left + box.width;`,
    errors: [{messageId: 'destructure'}],
  },
  {
    name: 'an optional object of ours, read after the check',
    code: `${POINT} export const sum = (point?: Point) =>
        point ? point.x + point.y : 0;`,
    errors: [{messageId: 'destructure'}],
  },
  {
    name: 'a property shared by every member of a union is a plain read',
    code: `type Shape = {kind: 'circle'; size: number} | {kind: 'square'; size: number};
        export const label = (shape: Shape) => shape.kind + shape.size;`,
    errors: [{messageId: 'destructure'}],
  },
];

ruleTester.run('destructure-data', destructureData, {
  valid: valid.map(testCase => ({...testCase, filename})),
  invalid: invalid.map(testCase => ({...testCase, filename})),
});
