# Changelog

All notable changes to this plugin. Versions match `version` in `plugins/spec-crew/.claude-plugin/plugin.json` and the `vX.Y.Z` git tag.

## Unreleased

- Renamed the plugin to `spec-crew`, because `crew` clashes with another organization's plugin in the Claude plugin directory. Skills and agents are now `/spec-crew:<skill>` and `spec-crew:<agent>`, and new installs use `spec-crew@claude-crew`. Existing `crew@claude-crew` installs should migrate on the next `claude plugin marketplace update claude-crew`; if one doesn't, uninstall `crew@claude-crew` and install `spec-crew@claude-crew`.
- The plugin moved to `plugins/spec-crew/` so it can be submitted to the Claude plugin directory.
- Added a plugin icon.
- The plugin directory's documentation link now points to the repository README instead of the first link in the plugin README.

## 0.1.0

First release.

- `crew` skill: a multi-agent pipeline (scout, researcher, builder, refuter, debugger) around a written spec, with a spec-approval stop and a one-review, one-fix-round loop.
- `crew:scout`, `crew:researcher`, `crew:builder`, `crew:refuter` and `crew:debugger` agents.
- `grilling`, `grill-with-docs` and `domain-modeling` skills, derived from [mattpocock/skills](https://github.com/mattpocock/skills) (MIT).
- `handoff` and `takeover` skills for continuing work in a fresh session.
