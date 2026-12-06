# AGENTS.md

Guidance for coding agents working in this repository.

`claude-crew` is a Claude Code plugin named `crew`: `skills/<name>/SKILL.md` and `agents/<role>.md`, with manifests in `.claude-plugin/`. Read `CONTEXT.md` and `docs/adr/`.

## Commands

```sh
npm test                          # node --test "test/**/*.test.mjs"
claude plugin validate . --strict
claude --plugin-dir .             # try it locally
```

## Lessons

- **Plugin name is `crew`, not `claude-crew`.** `claude-` names fail validate. Skills and agents refer to each other as `crew:<name>`.
- **Use model aliases** (`opus`, `sonnet`, `haiku`), never exact model IDs.
- **No user paths** like `~/.claude/agents/` in skills.
- **Respect upstream licences.** `grilling`, `grill-with-docs` and `domain-modeling` derive from `mattpocock/skills` (MIT). Each keeps its `NOTICE.md`; the root `NOTICE.md` lists every derived file; keep the README credit.
- **`AskUserQuestion` fits only discrete choices** (at most 4 questions per call, 2–4 options each). Keep a markdown fallback.
- **Releases are git tags** (`vX.Y.Z`) matching `version` in `plugin.json`.
- **Commit messages** follow `.gitmessage`. Enable it once with `git config commit.template .gitmessage`.
- **macOS and Linux only.**
