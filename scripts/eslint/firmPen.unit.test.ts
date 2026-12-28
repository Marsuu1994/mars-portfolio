import path from 'node:path';
import {RuleTester} from 'eslint';
import tseslint from 'typescript-eslint';
import {describe, it} from 'vitest';
import {firmPen} from './firmPen.mts';

RuleTester.describe = describe;
RuleTester.it = it;

const ruleTester = new RuleTester({
  languageOptions: {
    parser: tseslint.parser,
    parserOptions: {ecmaFeatures: {jsx: true}},
  },
});

/** Where every test case's code is said to live */
const filename = path.resolve(import.meta.dirname, 'fixture.tsx');

const valid: RuleTester.ValidTestCase[] = [
  {
    name: 'a firm colour in firmPen(...) passes',
    code: "export const line = firmPen('fill-none stroke-line', 1.3, '[stroke-linecap:round]');",
  },
  {
    name: 'a strong firm colour in firmPen(...) passes',
    code: "export const box = firmPen('fill-card stroke-line-strong', 0.9);",
  },
  {
    name: 'stroke-linecap and stroke-linejoin are not firm colours',
    code: "export const quiet = 'fill-none stroke-ink-faint [stroke-linecap:round] [stroke-linejoin:round]';",
  },
  {
    name: "the halo's own gold is not a firm colour",
    code: "export const halo = 'fill-none stroke-line-halo';",
  },
  {
    name: 'other colours pass anywhere',
    code: 'export const Dot = () => <circle className="fill-accent stroke-none" r={2} />;',
  },
];

const invalid: RuleTester.InvalidTestCase[] = [
  {
    name: 'a firm colour in a plain string',
    code: "export const line = 'fill-none stroke-line stroke-[1.3]';",
    errors: [{messageId: 'firmPen', data: {classes: '`stroke-line`'}}],
  },
  {
    name: 'a firm colour in a JSX attribute',
    code: 'export const Dot = () => <circle className="fill-line-strong" r={2} />;',
    errors: [{messageId: 'firmPen', data: {classes: '`fill-line-strong`'}}],
  },
  {
    name: 'a firm colour in a template',
    code: 'export const line = (extra: string) => `fill-none stroke-line ${extra}`;',
    errors: [{messageId: 'firmPen'}],
  },
  {
    name: 'a firm colour behind a variant',
    code: "export const line = 'ink:stroke-line';",
    errors: [{messageId: 'firmPen'}],
  },
  {
    name: "a firm colour in firmPen(...)'s other arguments",
    code: "export const line = firmPen('fill-none', 1, 'stroke-line');",
    errors: [{messageId: 'firmPen'}],
  },
  {
    name: 'a firm colour in a call of another name',
    code: "export const line = classNames('fill-none stroke-line');",
    errors: [{messageId: 'firmPen'}],
  },
];

ruleTester.run('firm-pen', firmPen, {
  valid: valid.map(testCase => ({...testCase, filename})),
  invalid: invalid.map(testCase => ({...testCase, filename})),
});
