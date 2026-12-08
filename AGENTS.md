# AGENTS.md

Guidance for coding agents working in this repository.

`claude-crew` is a Claude Code plugin named `crew`. The plugin lives in `plugins/crew/`: `skills/<name>/SKILL.md`, `agents/<role>.md` and `.claude-plugin/plugin.json`. The repo root holds the marketplace (`.claude-plugin/marketplace.json`) and development files. Read `CONTEXT.md` and `docs/adr/`.

## Commands

```sh
npm test                          # node --test "test/**/*.test.mjs"
claude plugin validate . --strict                                  # marketplace
claude plugin validate plugins/crew --strict --profile directory  # plugin, directory rules
claude --plugin-dir plugins/crew  # try it locally
```

## Lessons

- **Plugin name is `crew`, not `claude-crew`.** `claude-` names fail validate. Skills and agents refer to each other as `crew:<name>`.
- **Use model aliases** (`opus`, `sonnet`, `haiku`), never exact model IDs.
- **No user paths** like `~/.claude/agents/` in skills.
- **Respect upstream licences.** `grilling`, `grill-with-docs` and `domain-modeling` derive from `mattpocock/skills` (MIT). Each keeps its `NOTICE.md`; `plugins/crew/NOTICE.md` lists every derived file; keep the README credit.
- **`AskUserQuestion` fits only discrete choices** (at most 4 questions per call, 2–4 options each). Keep a markdown fallback.
- **Only Markdown, JSON, `LICENSE` and the icon go in `plugins/crew/`.** The directory refuses code, package manifests and `CLAUDE.md`/`AGENTS.md` from unverified organizations; keep dev files at the root (test C6, ADR 0002).
- **Releases are git tags** (`vX.Y.Z`) matching `version` in `plugins/crew/.claude-plugin/plugin.json`.
- **Commit messages** follow `.gitmessage`. Enable it once with `git config commit.template .gitmessage`.
