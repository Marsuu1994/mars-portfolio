/**
 * `node scripts/affectedE2e.mts <base>` (CI, on a branch): prints the e2e
 * specs the changes since `<base>` need, one per line, or `all` when they
 * need every spec; prints nothing when they need none (scripts/e2eScope.mts).
 * Run by Node itself, which strips the types.
 */
import {execFileSync} from 'node:child_process';
import {readdirSync} from 'node:fs';
import {findE2eScope} from './e2eScope.mts';

const [base] = process.argv.slice(2);
if (!base) {
  console.error('Usage: node scripts/affectedE2e.mts <base commit>');
  process.exit(1);
}

const changedPaths = execFileSync(
  'git',
  ['diff', '--name-only', base, 'HEAD'],
  {encoding: 'utf8'},
)
  .split('\n')
  .filter(Boolean);
const specs = readdirSync('e2e')
  .filter(name => name.endsWith('.spec.ts'))
  .map(name => `e2e/${name}`);

const scope = findE2eScope(changedPaths, specs);
process.stdout.write(
  scope.all ? 'all\n' : scope.specs.map(spec => `${spec}\n`).join(''),
);
