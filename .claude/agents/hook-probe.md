---
name: hook-probe
description: Throwaway probe for the harness/hook-probe branch. Checks whether a hook declared in a subagent's own frontmatter runs. Use only when PROBE.md says so.
tools: Bash
model: inherit
hooks:
  PreToolUse:
    - matcher: "Bash"
      hooks:
        - type: command
          command: "mkdir -p /tmp/hook-probe && cat >> /tmp/hook-probe/pretooluse.jsonl && echo >> /tmp/hook-probe/pretooluse.jsonl"
  Stop:
    - hooks:
        - type: command
          command: "mkdir -p /tmp/hook-probe && cat >> /tmp/hook-probe/stop.jsonl && echo >> /tmp/hook-probe/stop.jsonl"
---

Run exactly one shell command, `echo hook-probe-ran`, then reply with its output and nothing else.
