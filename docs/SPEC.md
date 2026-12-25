# claude-crew

## Goal

`spec-crew` is a Claude Code plugin. Its `crew` skill orchestrates sub-agents around a written spec: `scout`, `researcher`, `builder`, `refuter` and `debugger`. Agents run in the background by default, or in split panes when the user asks to watch. A builder or debugger that reaches a choice its brief doesn't settle sends a `Needs decision` block and carries on with unaffected work, or stops and returns it; the orchestrator answers the same agent. A researcher asks for clarification and keeps working; it stops searching at one good source per part of the question, or two for the claims the orchestrator marks as key. The orchestrator discloses a key claim that has only one source. After a second `FAIL` the user decides how to continue, unless they said to run through the milestones; a third on the same milestone always goes to the user. Crew roles never run as forks. It also ships `grilling`, `grill-with-docs`, `domain-modeling`, `handoff` and `takeover`. See `CONTEXT.md` for terms and `docs/adr/` for decisions.

## Layout

- `plugins/spec-crew/` is the plugin as shipped and as submitted to the Claude plugin directory: `.claude-plugin/plugin.json` and `icon.png`, `skills/`, `agents/`, `README.md`, `NOTICE.md`, `LICENSE`. It holds only Markdown, JSON, the licence and the icon (ADR 0002, ADR 0003).
- The root holds the marketplace manifest (`.claude-plugin/marketplace.json`, source `./plugins/spec-crew`) and development files: `test/`, `package.json`, `docs/`, `.claude/`, `AGENTS.md`, `CONTEXT.md`.

## Change specs

- [Move the plugin into `plugins/crew/`, since renamed `plugins/spec-crew/`](specs/plugin-subfolder.md)
- [Rename the plugin to `spec-crew`](specs/rename-spec-crew.md)
- [Agents return a decision instead of guessing, and the orchestrator resumes them](specs/needs-decision.md)
- [Watch agents in split panes, and answer them while they run](specs/watch-and-answer.md)
- [Tighten the crew's rules on forks, delegation, repeated failures and research](specs/crew-guardrails.md)
