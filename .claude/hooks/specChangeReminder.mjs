/**
 * Reminds a session how a spec change is made, the first time it touches
 * `design/specs/`. `.claude/settings.json` wires this script as a PreToolUse
 * hook on file edits and shell commands: Claude Code runs it before each one,
 * with the call as JSON on standard input, and adds what the script prints
 * to the session's context.
 *
 * A session can change a spec from a task that names no skill, such as a
 * harness issue, and then skip the skill and both reviewers (AGENTS.md ›
 * Subagents). The reminder doesn't block anything: it puts the rule in front
 * of the session at the moment it starts on a spec. It fires once a session,
 * so the context doesn't fill with copies, and never in a subagent, whose
 * brief already says what to do.
 */
import {existsSync, readFileSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

/** Where the specs live, as a path or a shell command names them */
const SPECS_DIR = 'design/specs/';

/** The tools that edit a file, whose `file_path` names it */
const EDIT_TOOLS = ['Edit', 'Write', 'MultiEdit', 'NotebookEdit'];

const REMINDER = [
  `This touches ${SPECS_DIR}. A change to a spec's items goes through a skill:`,
  "`write-spec` then `implement-spec` when a decided mockup drives it, `change-spec` for anything else (the owner's words, a rule or a harness change).",
  'Before the push, both `write-spec-reviewer` and `implement-spec-reviewer` run on it, whatever the change (AGENTS.md › Subagents).',
  'Only reading a spec needs neither.',
].join(' ');

/** Whether the call touches the specs: edits a file in them, or names them in a shell command */
const touchesSpecs = (toolName, toolInput) => {
  if (EDIT_TOOLS.includes(toolName)) {
    return String(toolInput?.file_path ?? '').includes(SPECS_DIR);
  }
  if (toolName === 'Bash') {
    return String(toolInput?.command ?? '').includes(SPECS_DIR);
  }
  return false;
};

// `agent_type` is the calling subagent's name, and absent in a main session.
const {
  session_id: sessionId,
  tool_name: toolName,
  tool_input: toolInput,
  agent_type: agentType,
} = JSON.parse(readFileSync(0, 'utf8'));

/** A file whose presence says this session has had the reminder */
const remindedMark = join(tmpdir(), `spec-change-reminder-${sessionId}`);

if (
  !agentType &&
  touchesSpecs(toolName, toolInput) &&
  !existsSync(remindedMark)
) {
  writeFileSync(remindedMark, '');
  console.log(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: 'PreToolUse',
        additionalContext: REMINDER,
      },
    }),
  );
}
