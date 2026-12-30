# Changelog

All notable changes to this plugin. Versions match `version` in `plugins/spec-crew/.claude-plugin/plugin.json` and the `vX.Y.Z` git tag.

## Unreleased

## 0.3.3

- The READMEs and `NOTICE.md` no longer contain links or web addresses. They name the file or repository instead; the MIT credit is unchanged.
- The manifest no longer has `homepage` or `documentationUrl`. It keeps `repository`.

## 0.3.2

- `domain-modeling` describes the ADR folder and the repo layout in words instead of paths and folder trees, and two ADR examples are reworded. The plugin directory refused 0.3.1 for text in these files. ADRs still go in the same place.
- The MIT credit for the derived skills is now only in the plugin's `NOTICE.md`, which has the full licence text. The copies in each skill folder are gone.

## 0.3.1

- Outside code examples, the skills no longer contain links or web addresses, which made the plugin directory refuse 0.3.0. They name the file or repository instead; the MIT credit is unchanged.
- The refuter only reads. It no longer runs tests, builds or mutation testing, even in a copy or when its brief asks; it lists what only a run can settle, and `crew` runs it when it matters. The rule used to be in the `crew` skill only, which the refuter never sees.

## 0.3.0

- `crew` no longer skips grilling. It pointed at `grill-with-docs`, which only you can start, so it now calls `grilling` and `domain-modeling` itself. Settling decisions is its own pipeline step: `crew` grills you on the open ones, or says there are none and lists its assumptions.
- After a second `FAIL`, `crew` gives you the open findings and a recommendation, and you decide. Before, it always reworked the spec. If you told it to run through the milestones, it follows its own recommendation until a third `FAIL`, but asks before changing a criterion or a decision in the spec.
- The researcher stops searching once each part of the question has a good source. `crew` marks the claims the spec depends on as key, and those need two independent sources or direct proof. If only one source turns up, `crew` can still build on the claim, but records the risk in the spec and tells you.
- `crew` never uses a fork for one of its roles.
- `crew` no longer delegates a build because its own context is filling, which it can't judge.

## 0.2.1

- `handoff` no longer records user preferences. A **Task constraints** section holds only the requirements for the pending work, and `takeover` applies them to that work only.
- The plugin README has example prompts, troubleshooting and a support link.
- The `crew` description says when to use it.

## 0.2.0

- Renamed the plugin to `spec-crew`, because `crew` clashes with another organization's plugin in the Claude plugin directory. Skills and agents are now `/spec-crew:<skill>` and `spec-crew:<agent>`, and new installs use `spec-crew@claude-crew`. Existing `crew@claude-crew` installs should migrate on the next `claude plugin marketplace update claude-crew`; if one doesn't, uninstall `crew@claude-crew` and install `spec-crew@claude-crew`.
- The plugin moved to `plugins/spec-crew/` so it can be submitted to the Claude plugin directory.
- The builder and debugger no longer guess when a choice their brief doesn't settle would change the outcome. They send a `Needs decision` block and carry on with unaffected work, or stop and return it. `crew` decides it without asking the user and answers the same agent, and its briefs carry the decisions already made.
- The researcher now asks for clarification early, keeps working on the likeliest reading, and lists its questions in the report. `crew` answers it without asking the user, and says when a fact is unknown instead of inventing one.
- Every agent is told to work only from its brief and to ignore messages Claude Code copies from the main conversation.
- `crew` runs its agents in the background by default and opens them in split panes when you ask to watch. The README explains the setup.
- The text shipped with the plugin no longer contains install steps or shell commands, which the plugin directory's automated review refuses. Setup is in the repository README.
- Added a plugin icon.
- The plugin directory's documentation link now points to the repository README instead of the first link in the plugin README.

## 0.1.0

First release.

- `crew` skill: a multi-agent pipeline (scout, researcher, builder, refuter, debugger) around a written spec, with a spec-approval stop and a one-review, one-fix-round loop.
- `crew:scout`, `crew:researcher`, `crew:builder`, `crew:refuter` and `crew:debugger` agents.
- `grilling`, `grill-with-docs` and `domain-modeling` skills, derived from [mattpocock/skills](https://github.com/mattpocock/skills) (MIT).
- `handoff` and `takeover` skills for continuing work in a fresh session.
