# Rename the plugin from `crew` to `spec-crew`

## Goal

The Claude plugin directory blocks the name `crew`, because it matches the display name of `0xmmo/crew`, a plugin from another organization. Rename the plugin to `spec-crew` so it can be submitted, and keep current installs of `crew@claude-crew` working. This changes the plugin name and layout in [docs/SPEC.md](../SPEC.md).

## Files

| Path | Change |
|---|---|
| `plugins/crew/` | `git mv` to `plugins/spec-crew/` |
| `plugins/spec-crew/.claude-plugin/plugin.json` | `name` becomes `spec-crew` |
| `.claude-plugin/marketplace.json` | `plugins[0].name` becomes `spec-crew` and `source` becomes `./plugins/spec-crew`; add `"renames": { "crew": "spec-crew" }`. Marketplace name `claude-crew` is unchanged |
| `plugins/spec-crew/skills/{crew,grill-with-docs,handoff,takeover}/SKILL.md`, `plugins/spec-crew/{README,NOTICE}.md`, `plugins/spec-crew/skills/grill-with-docs/NOTICE.md` | every qualified reference `crew:<x>` becomes `spec-crew:<x>`; README install line `/plugin install spec-crew --marketplace williamvoor/claude-crew` |
| `README.md`, `docs/example-run.md` | `/crew:<x>` and `crew:<x>` become `spec-crew:<x>`, and `crew@claude-crew` becomes `spec-crew@claude-crew`. "A Claude Code plugin (`crew`)" becomes (`spec-crew`). `plugins/crew` becomes `plugins/spec-crew` |
| `AGENTS.md`, `CONTRIBUTING.md`, `CONTEXT.md`, `docs/SPEC.md` | the plugin name, the qualified-name lesson (`spec-crew:<name>`) and the `plugins/spec-crew` paths |
| `CHANGELOG.md` | Unreleased: "Renamed the plugin to `spec-crew`. Skills are now `/spec-crew:<skill>`; existing `crew@claude-crew` installs migrate through `renames`." The 0.1.0 entries stay as they are |
| `docs/adr/0002-plugin-in-subfolder.md` | paths become `plugins/spec-crew`, install id `spec-crew@claude-crew` |
| `docs/adr/0003-rename-to-spec-crew.md` | new ADR recording D1 and D2 |
| `test/plugin.test.mjs` | `root` becomes `plugins/spec-crew`; C1 expects name `spec-crew`, source `./plugins/spec-crew` and `renames`; C5 checks `spec-crew:<x>` and adds C9 |

## Behavior

1. Skills and agents are invoked as `/spec-crew:crew`, `spec-crew:scout` and so on. The skill names themselves (`crew`, `grilling`, …) are unchanged.
2. A new user runs `claude plugin install spec-crew@claude-crew`, or `/plugin install spec-crew --marketplace williamvoor/claude-crew`.
3. An existing `crew@claude-crew` install should resolve to `spec-crew` through the marketplace `renames` field on its next marketplace update. That is unverified (D3), so the CHANGELOG gives a reinstall fallback.
4. No shipped file or user doc refers to a `crew:<x>` qualified name. ADR 0001 and `docs/specs/plugin-subfolder.md` are exempt as historical records.

## Criteria → tests

| # | Criterion | Test | Expected |
|---|---|---|---|
| C1 | `plugin.json` name is `spec-crew`. Marketplace entry name is `spec-crew`, source is `./plugins/spec-crew`, and `renames` is `{ "crew": "spec-crew" }` | `test/plugin.test.mjs` C1 | pass |
| C5 | Every `crew:<x>` in the plugin's skills resolves to a known skill or agent and is prefixed `spec-crew:`. The existing qualified-name assertions use `spec-crew:` | `test/plugin.test.mjs` C5 | pass |
| C9 | No tracked file outside the exempt list contains a bare qualified `crew:<x>`, `/crew:` or `crew@claude-crew`. The check is regex `(^\|[^a-z-])crew[:@]` over the plugin folder, `README.md`, `docs/example-run.md`, `AGENTS.md`, `CONTRIBUTING.md`, `CONTEXT.md` and `CHANGELOG.md`'s Unreleased section | `test/plugin.test.mjs` C9 | pass; fails on the current tree |
| C2–C4, C6–C8 | Unchanged checks still hold at `plugins/spec-crew/` | `test/plugin.test.mjs` | pass |
| C10 | The plugin passes the directory profile | `claude plugin validate plugins/spec-crew --strict --profile directory` | exit 0, nothing to report, provides `spec-crew:crew` |
| C11 | The marketplace, including `renames`, validates | `claude plugin validate . --strict` | exit 0 |

## Decisions and non-goals

- D1 The plugin name is `spec-crew` (chosen by the user). The repo and marketplace stay `claude-crew`, and the skill `crew` keeps its name, so the entry point is `/spec-crew:crew`.
- D2 The folder becomes `plugins/spec-crew/` to match the name, and the portal Plugin path becomes `plugins/spec-crew`.
- D3 The marketplace `renames` field carries existing installs over. The validator accepts it (checked on a scratch copy). Its exact migration behaviour on an install is not verified, and CHANGELOG tells users to reinstall if needed.
- D4 ADR 0001 and `docs/specs/plugin-subfolder.md` keep `crew` as historical records. ADR 0003 points out that ADR 0001's names are superseded.
- D5 This goes onto the open PR #10 as a second commit, since neither change is useful to submit without the other.
- Not done: a `displayName`, a version bump or tag, and renaming the repo or marketplace.

## Done when

- `npm test` exits 0 with 10 pass and 0 fail.
- `claude plugin validate plugins/spec-crew --strict --profile directory` exits 0.
- `claude plugin validate . --strict` exits 0.
- `git grep -nE '(^|[^a-z-])crew[:@]|plugins/crew\b' -- ':!docs/adr/0001-*' ':!docs/adr/0003-*' ':!docs/specs/plugin-subfolder.md' ':!docs/specs/rename-spec-crew.md' ':!docs/SPEC.md' ':!CHANGELOG.md' ':!test/'` prints nothing. ADR 0003 and the `docs/SPEC.md` index name the old plugin on purpose.

## Revisions

- 2026-12-08, during the build:
  - The done-when grep excludes `test/`, because the tests must name the old plugin to check for it.
  - C9 allows the CHANGELOG's migration note, which has to name `crew@claude-crew`.
  - The marketplace `metadata.description` says "The spec-crew plugin".
  - The plugin README title is now `spec-crew`.
  - AGENTS and CONTRIBUTING say why the name isn't `crew`.
- 2026-12-08, after review:
  - C9 also catches `plugins/crew` paths, and it checks that the CHANGELOG has an `## Unreleased` heading.
  - `.gitmessage` uses `spec-crew`.
  - The wording on the name clash and on migration is softened to match the evidence and D3.
  - Deferred: narrowing C9's CHANGELOG exemption to the migration bullet alone.
