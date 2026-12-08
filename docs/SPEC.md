# claude-crew

## Goal

`crew` is a Claude Code plugin. Its `crew` skill orchestrates sub-agents around a written spec: `scout`, `researcher`, `builder`, `refuter` and `debugger`. It also ships `grilling`, `grill-with-docs`, `domain-modeling`, `handoff` and `takeover`. See `CONTEXT.md` for terms and `docs/adr/` for decisions.

## Layout

- `plugins/crew/` is the plugin as shipped and as submitted to the Claude plugin directory: `.claude-plugin/plugin.json` and `icon.png`, `skills/`, `agents/`, `README.md`, `NOTICE.md`, `LICENSE`. It holds only Markdown, JSON, the licence and the icon (ADR 0002).
- The root holds the marketplace manifest (`.claude-plugin/marketplace.json`, source `./plugins/crew`) and development files: `test/`, `package.json`, `docs/`, `.claude/`, `AGENTS.md`, `CONTEXT.md`.

## Change specs

- [Move the plugin into `plugins/crew/`](specs/plugin-subfolder.md)
