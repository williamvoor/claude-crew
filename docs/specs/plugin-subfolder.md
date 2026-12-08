# Move the plugin into `plugins/crew/` for directory submission

## Goal

The Claude plugin directory rejects the repo root as a plugin folder. Organizations that aren't Verified may ship only Markdown, text, JSON, YAML and images. The root also holds `.claude/CLAUDE.md`, `AGENTS.md`, `package.json` and `test/*.mjs`. Move everything the plugin ships into `plugins/crew/` and keep the development files at the root. The plugin is then submitted with Plugin path `plugins/crew`. Installing through the existing marketplace (`crew@claude-crew`) must keep working.

## Files

| Path | Change |
|---|---|
| `.claude-plugin/plugin.json` | `git mv` to `plugins/crew/.claude-plugin/plugin.json`, content unchanged |
| `skills/`, `agents/` | `git mv` to `plugins/crew/skills/` and `plugins/crew/agents/`, content unchanged |
| `NOTICE.md` | `git mv` to `plugins/crew/NOTICE.md`. The derived-file paths (`skills/...`) are already relative to the plugin folder and stay as they are. "the root `LICENSE`" becomes "the `LICENSE` in this folder" |
| `LICENSE` | stays at the root (GitHub licence detection); a byte-identical copy goes to `plugins/crew/LICENSE` |
| `plugins/crew/README.md` | new short README, at least 40 words of prose outside code blocks: what the plugin does, its skills and agents, the mattpocock/skills credit and a link to the full repo README |
| `plugins/crew/.claude-plugin/icon.png` | the user's icon, copied from `~/Downloads/Orbital AI Tools Network Logo.png` (1254×1254 RGB PNG, 1.3 MB) |
| `.claude-plugin/marketplace.json` | stays at the root; `plugins[0].source` changes from `./` to `./plugins/crew` |
| `test/plugin.test.mjs` | paths move under `plugins/crew/`; C1 expects `source` `./plugins/crew`; C4 walks the plugin folder; C6–C8 are added (below) |
| `README.md:18` | `claude --plugin-dir .` → `claude --plugin-dir plugins/crew`; the mattpocock/skills credit stays |
| `AGENTS.md:5,12,20` | layout line, `--plugin-dir` command, "the root `NOTICE.md`" → "`plugins/crew/NOTICE.md`"; add the validate command for the plugin folder and a lesson that only allowed file types go in `plugins/crew/` |
| `CONTRIBUTING.md:3,9-12,22,31` | the same path updates; the release step's `plugin.json` path |
| `CHANGELOG.md:3` and a new `Unreleased` entry | `plugin.json` path; "Plugin moved to `plugins/crew/` for the Claude plugin directory; added an icon" |
| `CONTEXT.md:12,16` | `skills/` → `plugins/crew/skills/`, `agents/` → `plugins/crew/agents/` |
| `docs/adr/0002-plugin-in-subfolder.md` | new ADR recording D1 |
| `docs/SPEC.md` | new and short: what the plugin is, the repo layout (plugin folder vs dev files), and a list of change specs containing this one |

## Behavior

1. `claude plugin marketplace add williamvoor/claude-crew` followed by `claude plugin install crew@claude-crew` installs the plugin from `plugins/crew/`, with the same skills and agents as before.
2. `plugins/crew/` contains only `.claude-plugin/{plugin.json,icon.png}`, `skills/**.md`, `agents/*.md`, `README.md`, `NOTICE.md` and `LICENSE`. It has no `CLAUDE.md`/`AGENTS.md` in any case, no `package.json` or lockfile, no `.mjs`/`.js`/`.sh`/`.py`, and no file starting with `#!`.
3. Non-image files in `plugins/crew/` total at most 500 KiB (about 58 KiB today).
4. Development files stay at the root and still work: `npm test`, `.claude/CLAUDE.md` → `AGENTS.md`, `docs/`, `.github/`, `.gitmessage`.
5. The root `.claude-plugin/` holds only `marketplace.json`.

## Criteria → tests

| # | Criterion | Test | Expected |
|---|---|---|---|
| C1 | Manifests parse and agree; marketplace source is `./plugins/crew`, and `plugins/crew/.claude-plugin/plugin.json` exists there | `test/plugin.test.mjs` C1 | pass |
| C2–C5 | Existing agent, skill, leftover and qualified-name checks hold at the new paths | `test/plugin.test.mjs` C2–C5 | pass |
| C6 | Every file in `plugins/crew/` has an allowed name or extension (`.md`, `.json`, `LICENSE`, `.claude-plugin/icon.png`); none is named `claude.md`/`agents.md` in any case; none starts with `#!`; non-image bytes total ≤ 500 KiB; `.claude-plugin/` holds only `plugin.json` and `icon.png` | `test/plugin.test.mjs` C6 | pass. Fails against the current root layout |
| C7 | `icon.png` has the PNG signature, is square with a side between 512 and 2048 px (read from IHDR), and is under 2 MB | `test/plugin.test.mjs` C7 | pass |
| C8 | `plugins/crew/LICENSE` matches the root `LICENSE` byte for byte; `plugins/crew/NOTICE.md` lists every derived file, and each listed path exists under `plugins/crew/`; `plugins/crew/README.md` has ≥ 40 words outside code fences and credits mattpocock/skills | `test/plugin.test.mjs` C8 | pass |
| C9 | Root README credit is kept | existing README test | pass |
| C10 | The plugin folder passes the directory profile | `claude plugin validate plugins/crew --strict --profile directory` | exit 0, no warnings (the icon clears `ICON_MISSING`) |
| C11 | The root marketplace validates | `claude plugin validate . --strict` | exit 0 |

## Decisions and non-goals

- D1 The plugin lives in `plugins/crew/` and is submitted with Plugin path `plugins/crew`. The full README stays at the root, with a short one in the plugin folder. (Chosen by the user.)
- D2 `NOTICE.md` moves into the plugin folder rather than being duplicated, so the MIT credit ships with the plugin. The per-skill `NOTICE.md` files move along with `skills/`. `LICENSE` is the one duplicated file, because GitHub reads it at the root and the directory requires it in the plugin folder. C8 keeps the two copies identical.
- D3 Marketplace name `claude-crew` and plugin name `crew` are unchanged, so existing installs keep resolving.
- D4 The ADR `0001` text keeps its wording (`agents/`) as a historical record.
- Not done: bumping `version` or tagging a release (the maintainer's call); changing any skill or agent content; making `test/` or `package.json` fit the directory rules (they stay outside the plugin folder).

## Done when

- `npm test` exits 0: 9 pass, 0 fail (C1–C8 plus the README test).
- `claude plugin validate plugins/crew --strict --profile directory` exits 0.
- `claude plugin validate . --strict` exits 0.
- `git status` shows the moves as renames (`R`), not as deletions plus additions.

## Revisions

- 2026-12-08, during the build:
  - The root `README.md:112` link to `NOTICE.md` now points to `plugins/crew/NOTICE.md`.
  - `NOTICE.md` says "Parts of this plugin" instead of "Parts of this repository".
  - The plugin README gains the install line `/plugin install crew --marketplace williamvoor/claude-crew`, which `validate --profile directory` advised.
  - C4 skips `.png` files, because it reads every file as text.
  - The C6 walk skips `.DS_Store`, because the file is gitignored and never pushed.
  - After review, C8 asserts the exact list of five derived files.
