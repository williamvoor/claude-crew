# Changelog

All notable changes to this plugin. Versions match `version` in `plugins/crew/.claude-plugin/plugin.json` and the `vX.Y.Z` git tag.

## Unreleased

- The plugin moved to `plugins/crew/` so it can be submitted to the Claude plugin directory. Install with the same commands as before.
- Added a plugin icon.

## 0.1.0

First release.

- `crew` skill: a multi-agent pipeline (scout, researcher, builder, refuter, debugger) around a written spec, with a spec-approval stop and a one-review, one-fix-round loop.
- `crew:scout`, `crew:researcher`, `crew:builder`, `crew:refuter` and `crew:debugger` agents.
- `grilling`, `grill-with-docs` and `domain-modeling` skills, derived from [mattpocock/skills](https://github.com/mattpocock/skills) (MIT).
- `handoff` and `takeover` skills for continuing work in a fresh session.
