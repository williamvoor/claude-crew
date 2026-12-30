# AGENTS.md

Guidance for coding agents working in this repository.

`claude-crew` is a Claude Code plugin named `spec-crew`. The plugin lives in `plugins/spec-crew/`: `skills/<name>/SKILL.md`, `agents/<role>.md` and `.claude-plugin/plugin.json`. The repo root holds the marketplace (`.claude-plugin/marketplace.json`) and development files. Read `CONTEXT.md` and `docs/adr/`.

## Commands

```sh
npm test                          # node --test "test/**/*.test.mjs"
claude plugin validate . --strict                                  # marketplace
claude plugin validate plugins/spec-crew --strict --profile directory  # plugin, directory rules
claude --plugin-dir plugins/spec-crew  # try it locally
```

## Lessons

- **Plugin name is `spec-crew`, not `crew` or `claude-crew`.** `claude-` names fail validate, and `crew` clashes with another organization's plugin in the directory (ADR 0003). Skills and agents refer to each other as `spec-crew:<name>`.
- **Use model aliases** (`opus`, `sonnet`, `haiku`), never exact model IDs.
- **No user paths** like `~/.claude/agents/` in skills.
- **Respect upstream licences.** `grilling`, `grill-with-docs` and `domain-modeling` derive from `mattpocock/skills` (MIT). `plugins/spec-crew/NOTICE.md` holds the MIT text and lists every derived file; don't add a `NOTICE.md` per skill, because the directory refused them; keep the README credit.
- **`AskUserQuestion` fits only discrete choices** (at most 4 questions per call, 2–4 options each). Keep a markdown fallback.
- **Only Markdown, JSON, `LICENSE` and the icon go in `plugins/spec-crew/`.** The directory refuses code, package manifests and `CLAUDE.md`/`AGENTS.md` from unverified organizations; keep dev files at the root (test C6, ADR 0002).
- **The directory's automated review matches words**, so it refuses harmless text. Keep install steps, shell commands, package manager names, `$VARIABLES` and settings or credentials file names out of `plugins/spec-crew/`; describe the action in prose, and put setup in the root README (test C21). It refused 0.3.0 and 0.3.1 without naming the matched text. In `skills/` and `agents/`, keep out links and web addresses (test C41; test C44 does the same for both READMEs, `NOTICE.md` and `plugin.json`, except its `repository` field) and the suspects from 0.3.1: `docs/adr`, `owner/repo` names and the Postgres and event-sourcing examples (test C43). These are guesses, not known rules. Unchanged files can get an update refused.
- **`handoff` never records user preferences.** The [directory policy](https://support.claude.com/en/articles/13145358-anthropic-software-directory-policy) (1G) bans building user profiles or changing Claude's behavior across sessions; carry only constraints on the pending work (test C26).
- **Releases are git tags** (`vX.Y.Z`) matching `version` in `plugins/spec-crew/.claude-plugin/plugin.json`.
- **Commit messages** follow `.gitmessage`. Enable it once with `git config commit.template .gitmessage`.
