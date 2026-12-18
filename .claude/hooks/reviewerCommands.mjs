/**
 * Holds the reviewer agents that only read, implement-spec-reviewer and
 * doc-reviewer, to reading. `.claude/settings.json`
 * wires this script as a PreToolUse hook: Claude Code runs it before every
 * shell command of every session in this repository, with the call as JSON
 * on standard input, and refuses the command when the script exits with 2.
 *
 * Every caller but the reviewer is let through at once. The reviewer may run
 * only the commands that show the change and the spec; anything else is
 * refused, with the list below as the reason, so it can't run a test, a
 * build or a browser.
 *
 * The hook lives in the project's settings, not in the reviewer's own
 * frontmatter: in a cloud session, Claude Code 2.1.333 never ran a hook
 * declared there.
 */
import {readFileSync} from 'node:fs';

/** The git commands that show a change, which every reviewer here may run */
const READ_GIT = ['git diff', 'git show', 'git log'];

/**
 * The subagents this hook holds, by the `name` in their definitions, and
 * what each may run, each command on its own, with any arguments.
 */
const ALLOWED_COMMANDS_BY_AGENT = {
  'implement-spec-reviewer': [...READ_GIT, 'npm run check:spec'],
  'doc-reviewer': [...READ_GIT, 'npm run check:docs'],
};

/**
 * Chaining, pipes, substitution and redirection would let a second command
 * ride along with an allowed one, so a command holding any of them is
 * refused whole.
 */
const SHELL_SYNTAX = /[;&|`$()<>\\\n]/;

/** git's `--output` writes a file, and the reviewer writes nothing. */
const WRITES_A_FILE = /(^|\s)--output(=|\s|$)/;

/** Why a command is refused, or null when the reviewer may run it. */
const refusal = (command, allowedCommands) => {
  const trimmed = command.trim();
  const isAllowed = allowedCommands.some(
    allowed => trimmed === allowed || trimmed.startsWith(`${allowed} `),
  );
  if (!isAllowed) return 'it is not one of the commands the reviewer may run';
  if (SHELL_SYNTAX.test(trimmed)) {
    return 'it chains, pipes, substitutes or redirects; run one plain command';
  }
  if (WRITES_A_FILE.test(trimmed)) return 'it writes a file';
  return null;
};

// `agent_type` is the calling subagent's name, and absent in a main session.
const {
  tool_name: toolName,
  tool_input: toolInput,
  agent_type: agentType,
} = JSON.parse(readFileSync(0, 'utf8'));

const allowedCommands = ALLOWED_COMMANDS_BY_AGENT[agentType];
const reason =
  allowedCommands && toolName === 'Bash'
    ? refusal(String(toolInput?.command ?? ''), allowedCommands)
    : null;

if (reason) {
  console.error(
    `Refused: ${reason}. The reviewer reads and runs no test: its shell runs only ${allowedCommands.map(command => `\`${command}\``).join(', ')}, each alone, with arguments. Read files with Read, Glob and Grep. When reading can't settle something, mark it UNSURE and name the check for the main session to run.`,
  );
  process.exit(2);
}
