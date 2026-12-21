# Hook probe (throwaway branch, delete after use)

Question: in a fresh cloud Claude Code session, does a hook declared in a subagent's own frontmatter run? `.claude/agents/hook-probe.md` declares two: a PreToolUse hook on Bash, and a Stop hook, each appending its input to a file under `/tmp/hook-probe/`.

Steps for the session started on this branch:

1. Run `claude --version` and `rm -rf /tmp/hook-probe`.
2. Spawn the `hook-probe` subagent once (Agent tool, subagent_type `hook-probe`, prompt "Run the probe.").
3. Run `ls -la /tmp/hook-probe/ && cat /tmp/hook-probe/*.jsonl`.
4. Report: the Claude Code version; whether `pretooluse.jsonl` exists (the PreToolUse hook fired) and whether its JSON names `hook-probe` as the agent; whether `stop.jsonl` exists (the Stop hook fired, as SubagentStop). No file at all means frontmatter hooks did not fire.

Change no file and open no PR.
