# Contributing

Thanks for helping. `claude-crew` is a Claude Code plugin made of markdown (`skills/`, `agents/`) and manifests (`.claude-plugin/`). Read `CONTEXT.md` and `docs/adr/` first.

## Before you open a PR

```sh
npm test
claude plugin validate . --strict
```

Both must pass. To try your change, run `claude --plugin-dir .`.

## Rules

- The plugin is named `crew`, not `claude-crew`. Skills and agents refer to each other as `crew:<name>`.
- Use model aliases (`opus`, `sonnet`, `haiku`), never exact model IDs.
- No user paths such as `~/.claude/agents/` in skills.
- `AskUserQuestion` suits only discrete choices (at most 4 questions per call, 2-4 options each). Keep a markdown fallback.
- `grilling`, `grill-with-docs` and `domain-modeling` are derived from `mattpocock/skills` (MIT). Keep each `NOTICE.md`, keep the root `NOTICE.md` listing every derived file, and keep the README credit.
- Add a regression test with each bug fix, and add tests with new behaviour.

## Commits and PRs

- Enable the commit template once: `git config commit.template .gitmessage`.
- Open a PR against `main`. Direct pushes are blocked, and every PR needs the maintainer's review.
- Add a line to `CHANGELOG.md` for user-visible changes.

## Releases

Maintainer only: bump `version` in `.claude-plugin/plugin.json` and `package.json`, update `CHANGELOG.md`, then tag `vX.Y.Z` on the merge commit.
