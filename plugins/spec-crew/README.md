# spec-crew

A Claude Code plugin that runs non-trivial code changes through a small crew of sub-agents around a written spec. The main session orchestrates: it questions you on the decisions first, writes them down as a spec and ADRs, and stops for your approval before anything is built.

It hands each job to the cheapest model that can do it well: `spec-crew:scout` (Haiku) finds the code, `spec-crew:researcher` (Sonnet) establishes the facts, `spec-crew:builder` (Opus) implements the spec, `spec-crew:refuter` (Sonnet) tries to break it, and `spec-crew:debugger` (Opus) root-causes bugs that survive two fixes.

## Install

```
/plugin install spec-crew --marketplace williamvoor/claude-crew
```

## Skills

- `/spec-crew:crew` runs the pipeline.
- `/spec-crew:grilling`, `/spec-crew:grill-with-docs` and `/spec-crew:domain-modeling` sharpen a plan, its terms and its decisions.
- `/spec-crew:handoff` and `/spec-crew:takeover` let a fresh session continue the work instead of compacting.

The grilling, grill-with-docs and domain-modeling skills are derived from [mattpocock/skills](https://github.com/mattpocock/skills) (MIT); see `NOTICE.md`.

For installation, an example run and how it works, see the [full README](https://github.com/williamvoor/claude-crew#readme).
