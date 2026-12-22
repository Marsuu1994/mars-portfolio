// Adapted from mars-workbench@3f741cc eslint.config.mjs: no server-only or
// read-through-actions boundaries (the site has no data layer).
import {defineConfig, globalIgnores} from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';
import prettier from 'eslint-config-prettier';
import {destructureData} from './scripts/eslint/destructureData.mts';
import {firmPen} from './scripts/eslint/firmPen.mts';

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // No leftover console.log; console.error / warn report real failures.
  // Scripts under scripts/ print freely.
  {
    files: ['src/**'],
    rules: {
      'no-console': ['error', {allow: ['error', 'warn']}],
    },
  },
  // Code style for production code (`AGENTS.md › Tooling`).
  {
    files: ['src/**/*.{ts,tsx}'],
    rules: {
      'import/no-default-export': 'error',
      'react/function-component-definition': [
        'error',
        {
          namedComponents: 'arrow-function',
          unnamedComponents: 'arrow-function',
        },
      ],
      'react/no-multi-comp': ['error', {ignoreStateless: false}],
      'id-length': [
        'error',
        {
          min: 2,
          properties: 'never',
          // _ an unused parameter, i / j index loops, a / b sort
          // comparators, T / K / V type parameters.
          exceptions: ['_', 'i', 'j', 'a', 'b', 'T', 'K', 'V'],
        },
      ],
    },
  },
  // Rules that read types, everywhere the repository has TypeScript: the
  // site's own destructuring rule (`AGENTS.md › Coding Conventions`), and
  // every promise awaited, since a Vitest userEvent or expect.poll that isn't
  // does nothing and lets its test pass whatever the code does.
  {
    files: ['**/*.{ts,tsx,mts}'],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    plugins: {
      site: {rules: {'destructure-data': destructureData, 'firm-pen': firmPen}},
    },
    rules: {
      'site/destructure-data': 'error',
      '@typescript-eslint/no-floating-promises': 'error',
    },
  },
  // A drawing's firm line colour is written only in firmPen(...), which
  // gives the line its gold halo
  // (`src/components/site/drawings/README.md › Lines`).
  {
    files: ['src/**/*.{ts,tsx}'],
    rules: {'site/firm-pen': 'error'},
  },
  // Next.js convention files must default export, and are written as
  // function declarations.
  {
    files: [
      'src/app/**/{page,layout,loading,not-found,error,global-error,template,default,route}.{ts,tsx}',
    ],
    rules: {
      'import/no-default-export': 'off',
      'react/function-component-definition': 'off',
    },
  },
  // Disable ESLint rules that conflict with Prettier formatting.
  // Keep this last so it overrides stylistic rules from the configs above.
  prettier,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    '.next/**',
    'out/**',
    'build/**',
    'next-env.d.ts',
    // Test reports (gitignored)
    'coverage/**',
    'playwright-report/**',
    'test-results/**',
  ]),
]);

export default eslintConfig;
