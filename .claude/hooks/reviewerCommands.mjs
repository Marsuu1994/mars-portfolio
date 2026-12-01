/**
 * The implement-spec-reviewer agent's PreToolUse hook (its frontmatter in
 * .claude/agents/implement-spec-reviewer.md). Claude Code runs it before
 * every shell command the reviewer asks for, with the call as JSON on
 * standard input, and refuses the command when this script exits with 2.
 *
 * The reviewer reads: the only commands it may run are the ones that show
 * the change and the spec. Anything else is refused, with the list below as
 * the reason, so it can't run a test, a build or a browser.
 */
import {readFileSync} from 'node:fs';

/** What the reviewer may run, each on its own, with any arguments */
const ALLOWED_COMMANDS = [
  'git diff',
  'git show',
  'git log',
  'npm run check:spec',
];

/**
 * Chaining, pipes, substitution and redirection would let a second command
 * ride along with an allowed one, so a command holding any of them is
 * refused whole.
 */
const SHELL_SYNTAX = /[;&|`$()<>\\\n]/;

/** git's `--output` writes a file, and the reviewer writes nothing. */
const WRITES_A_FILE = /(^|\s)--output(=|\s|$)/;

/** Why a command is refused, or null when the reviewer may run it. */
const refusal = command => {
  const trimmed = command.trim();
  const isAllowed = ALLOWED_COMMANDS.some(
    allowed => trimmed === allowed || trimmed.startsWith(`${allowed} `),
  );
  if (!isAllowed) return 'it is not one of the commands the reviewer may run';
  if (SHELL_SYNTAX.test(trimmed)) {
    return 'it chains, pipes, substitutes or redirects; run one plain command';
  }
  if (WRITES_A_FILE.test(trimmed)) return 'it writes a file';
  return null;
};

const {tool_name: toolName, tool_input: toolInput} = JSON.parse(
  readFileSync(0, 'utf8'),
);
const reason =
  toolName === 'Bash' ? refusal(String(toolInput?.command ?? '')) : null;

if (reason) {
  console.error(
    `Refused: ${reason}. The reviewer reads and runs no test: its shell runs only ${ALLOWED_COMMANDS.map(command => `\`${command}\``).join(', ')}, each alone, with arguments. Read files with Read, Glob and Grep. When reading can't settle an item, mark it UNSURE and name the check for the main session to run.`,
  );
  process.exit(2);
}
