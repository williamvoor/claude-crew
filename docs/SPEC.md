# claude-crew

## Goal

`spec-crew` is a Claude Code plugin. Its `crew` skill orchestrates sub-agents around a written spec: `scout`, `researcher`, `builder`, `refuter` and `debugger`. It also ships `grilling`, `grill-with-docs`, `domain-modeling`, `handoff` and `takeover`. See `CONTEXT.md` for terms and `docs/adr/` for decisions.

## Layout

- `plugins/spec-crew/` is the plugin as shipped and as submitted to the Claude plugin directory: `.claude-plugin/plugin.json` and `icon.png`, `skills/`, `agents/`, `README.md`, `NOTICE.md`, `LICENSE`. It holds only Markdown, JSON, the licence and the icon (ADR 0002, ADR 0003).
- The root holds the marketplace manifest (`.claude-plugin/marketplace.json`, source `./plugins/spec-crew`) and development files: `test/`, `package.json`, `docs/`, `.claude/`, `AGENTS.md`, `CONTEXT.md`.

## Change specs

- [Move the plugin into `plugins/crew/`, since renamed `plugins/spec-crew/`](specs/plugin-subfolder.md)
- [Rename the plugin to `spec-crew`](specs/rename-spec-crew.md)
