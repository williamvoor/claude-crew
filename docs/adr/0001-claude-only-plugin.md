---
status: accepted
---

# Ship as a Claude Code plugin, Claude only

Supersedes lingua-franca ADR 0002.

`claude-crew` is the Claude Code-only descendant of `lingua-franca`. That repo rejected a Claude plugin (its ADR 0002) because it wanted one skill set for every harness and a plugin would be a second install path. With one harness the reason is gone, and a plugin gives what the CLI could not: skills and agents installed together, and auto-update.

## Consequences

Names are namespaced by the plugin name `crew` (`/crew:crew`, agent `crew:scout`), so skills refer to agents and other skills by qualified name. The plugin cannot be named `claude-crew`, since `claude plugin validate` rejects names starting with `claude-`; only the repo has that name. Agent files in `agents/` are authored directly, with no render step. Codex and Pi are not supported here; use `lingua-franca` for them.
