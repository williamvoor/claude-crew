# claude-crew

A Claude Code plugin (`crew`). The main skill is `crew`: the agent orchestrates cheap scouts, researchers, a builder and an adversarial refuter around a written spec, instead of doing everything in one context. A Claude-only descendant of [lingua-franca](https://github.com/williamvoor/lingua-franca), which covers other harnesses.

| Skill | What it does |
|---|---|
| `crew` | Multi-agent pipeline for code changes: you orchestrate; scout, researcher, builder, refuter and debugger do the rest |
| `grilling` | A relentless design interview, one round of questions at a time |
| `grill-with-docs` | `grilling` plus `domain-modeling`: writes ADRs and a glossary as you go |
| `domain-modeling` | Build and sharpen a project's domain model (`CONTEXT.md`, ADRs) |
| `crew-handoff` | Hand off a session instead of compacting: writes repo state, decisions, verification and an ordered handover to `.handoff/YYYYMMDD-N.md` (git-ignored) |
| `crew-takeover` | Take over in a fresh session: reads the latest handoff, checks it against the repo, asks which item to start, and starts it with `crew` |

`grilling`, `grill-with-docs` and `domain-modeling` are derived from [mattpocock/skills](https://github.com/mattpocock/skills) by Matt Pocock (MIT). See [NOTICE.md](NOTICE.md).

## Agents

| Agent | Model | Use for |
|---|---|---|
| `crew:scout` | haiku | Finds files, symbols, call sites. Reports `file:line`, never contents |
| `crew:researcher` | sonnet | Establishes facts from docs and source, tagged VERIFIED/UNVERIFIED |
| `crew:builder` | opus (low effort) | Implements a written spec and runs its tests |
| `crew:refuter` | sonnet | Adversarial review of the diff against the spec |
| `crew:debugger` | opus | Root-causes bugs that survived two fix attempts |

Read-only roles (scout, researcher, refuter) have no edit tools, but they keep `Bash`, so they can still write through the shell.

## Install

```sh
claude plugin marketplace add williamvoor/claude-crew
claude plugin install crew@claude-crew
```

Invoke as `/crew:crew implement rate limiting on the upload endpoint`. Skills are namespaced by the plugin name: `/crew:grilling`, `/crew:crew-handoff`, and so on.

To try it from a clone: `claude --plugin-dir .`. macOS and Linux only.
