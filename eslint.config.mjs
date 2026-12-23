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
  // Code style for production code (`scripts/README.md › ESLint`).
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
  // These rules read types, and run everywhere the repository has
  // TypeScript. One is the site's own destructuring rule
  // (`scripts/README.md › ESLint › Destructure`). The other requires every
  // promise to be awaited, so each Vitest userEvent and expect.poll runs
  // before its test ends. One that isn't awaited does nothing, and its
  // test passes whatever the code does.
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
