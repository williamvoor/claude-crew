# Contributing

Thanks for helping. `claude-crew` is a Claude Code plugin made of markdown (`skills/`, `agents/`) and a manifest (`.claude-plugin/plugin.json`), all under `plugins/spec-crew/`. The root holds the marketplace manifest and development files. Read `CONTEXT.md` and `docs/adr/` first.

## Before you open a PR

```sh
npm test
claude plugin validate . --strict
claude plugin validate plugins/spec-crew --strict --profile directory
```

All must pass. To try your change, run `claude --plugin-dir plugins/spec-crew`.

## Rules

- The plugin is named `spec-crew`, not `crew` (clashes with another organization's plugin in the directory) or `claude-crew` (fails validate). Skills and agents refer to each other as `spec-crew:<name>`.
- Use model aliases (`opus`, `sonnet`, `haiku`), never exact model IDs.
- No user paths such as `~/.claude/agents/` in skills.
- `AskUserQuestion` suits only discrete choices (at most 4 questions per call, 2-4 options each). Keep a markdown fallback.
- `grilling`, `grill-with-docs` and `domain-modeling` are derived from `mattpocock/skills` (MIT). Keep each `NOTICE.md`, keep `plugins/spec-crew/NOTICE.md` listing every derived file, and keep the README credit.
- Only Markdown, JSON, `LICENSE` and the icon go in `plugins/spec-crew/`. Scripts, package files and `CLAUDE.md`/`AGENTS.md` stay at the root.
- Add a regression test with each bug fix, and add tests with new behaviour.

## Commits and PRs

- Enable the commit template once: `git config commit.template .gitmessage`.
- Open a PR against `main`. Direct pushes are blocked, and every PR needs the maintainer's review.
- Add a line to `CHANGELOG.md` for user-visible changes.

## Releases

Maintainer only: bump `version` in `plugins/spec-crew/.claude-plugin/plugin.json` and `package.json`, update `CHANGELOG.md`, then tag `vX.Y.Z` on the merge commit.
