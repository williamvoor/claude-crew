# claude-crew

A Claude Code plugin (`spec-crew`) that questions you on the decisions first and writes them down as a spec and ADRs. The orchestrator runs on your session model (Opus or Fable at medium effort is recommended). It hands each job to the cheapest model that can do it well: Haiku scouts find the code, Sonnet researchers establish the facts, an Opus builder implements the spec, and a Sonnet refuter tries to break it. Long before the context fills up, a handoff lets a fresh session take over instead of compacting.

## Install

```sh
claude plugin marketplace add williamvoor/claude-crew
claude plugin install spec-crew@claude-crew
```

Then run it:

```
/spec-crew:crew implement rate limiting on the upload endpoint
```

Skills are namespaced by the plugin name: `/spec-crew:grilling`, `/spec-crew:handoff`, and so on. To try it from a clone, run `claude --plugin-dir plugins/spec-crew`.

To update, run `claude plugin marketplace update claude-crew`, then `claude plugin update spec-crew@claude-crew`.

### Watch the agents

`crew` runs its agents in the background, where the builder, debugger and researcher can ask the orchestrator a question and get the answer while they work. To watch one, or message it yourself, select it in the agent panel below the prompt (arrow keys, then Enter). This needs no setup, but `CLAUDE_CODE_DISABLE_BACKGROUND_TASKS` must be off: with it on, the orchestrator waits for each agent, and questions are answered only after the agent stops.

To see agents in split panes instead:

1. Add this to your Claude Code `settings.json`:
   ```json
   {
     "env": { "CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS": "1" },
     "teammateMode": "auto"
   }
   ```
2. Start Claude Code inside tmux. In iTerm2, `tmux -CC` shows tmux panes as native ones.
3. Ask `crew` to show its agents in panes.

An agent in a pane can't be answered until its turn ends, so `crew` keeps the builder and debugger in the background unless you ask to watch them. In iTerm2 without tmux, a pane can open with no agent in it; tell `crew` and it starts that agent in the background. Agent teams are experimental. Claude Code's docs warn that they use more tokens, because each teammate is a separate session with its own context and a team may keep many running. `crew` gives each pane one task and closes it once the agent reports. In one test, a pane agent cost about the same per request as a background one.

## How it works

The main session is the **orchestrator**. It plans, writes the spec, delegates, triages and integrates. Sub-agents work only from their brief, so it carries the goal, acceptance criteria, known paths and what is out of scope.

**See a real run:** a scout, researcher, builder and refuter add per-project themes to an app and show the refuter's actual findings. [Read the example run](docs/example-run.md).

```mermaid
flowchart LR
    O(("<b>Orchestrator</b><br/>main session<br/>plans · writes spec · triages · integrates"))

    S["<b>scout</b><br/>haiku · medium<br/>Where is X?"]
    R["<b>researcher</b><br/>sonnet · medium<br/>What is true about X?"]
    B["<b>builder</b><br/>opus · low<br/>Implements spec, runs tests"]
    F["<b>refuter</b><br/>sonnet · high<br/>Adversarial review, no tests"]
    D["<b>debugger</b><br/>opus · high<br/>Root-causes stubborn bugs"]

    O -- "brief: goal, criteria,<br/>known paths, out of scope" --> S
    S -- "file:line" --> O
    O -- "question + scout locations" --> R
    R -- "tagged facts" --> O
    O -- "spec, large changes only" --> B
    B -- "diff, deviations,<br/>test output" --> O
    O -- "spec + diff/commit range,<br/>never builder's summary" --> F
    F -- "PASS / PASS-WITH-NOTES / FAIL<br/>+ findings in one pass" --> O
    O -- "bug survived 2 fixes" --> D
    D -- "cause + minimal fix" --> O

    classDef orch fill:#e0e7ff,stroke:#4338ca,stroke-width:2px,color:#000
    classDef haiku fill:#dcfce7,stroke:#15803d,stroke-width:2px,color:#000
    classDef sonnetMed fill:#cffafe,stroke:#0e7490,stroke-width:2px,color:#000
    classDef sonnetHigh fill:#fef3c7,stroke:#b45309,stroke-width:2px,color:#000
    classDef opusLow fill:#fce7f3,stroke:#be185d,stroke-width:2px,color:#000
    classDef opusHigh fill:#fee2e2,stroke:#b91c1c,stroke-width:2px,color:#000
    class O orch
    class S haiku
    class R sonnetMed
    class F sonnetHigh
    class B opusLow
    class D opusHigh
```

### The pipeline

The target is one review and at most one fix round. The user approves the spec before anything is built.

```mermaid
flowchart LR
    Start([Task]) --> Loc["1. Locate<br/>scout"]
    Loc --> Facts["2. Facts<br/>researcher"]
    Facts --> Dec["3. Settle decisions<br/>grill the user if<br/>any are open"]
    Dec --> Spec["4. Spec"]
    Spec --> Appr{"User<br/>approves?"}
    Appr -- "changes" --> Spec
    Appr -- yes --> Build["5. Build<br/>orchestrator, or builder<br/>if 5+ files / 500+ lines"]
    Build --> Ref["6. Refute<br/>spec + diff only"]
    Ref --> Tri{"7. Triage"}
    Tri -- "fix: one round" --> Build
    Tri -- "spec" --> Spec
    Tri -- "reject / defer" --> Final["Rerun full<br/>test suite"]
    Build -. "2 failed fixes" .-> Dbg["debugger"]
    Dbg -.-> Build
    Final --> Done([Integrate])
```

## Skills

| Skill | What it does |
|---|---|
| `crew` | Multi-agent pipeline for code changes: you orchestrate; scout, researcher, builder, refuter and debugger do the rest |
| `grilling` | A relentless design interview, one round of questions at a time |
| `grill-with-docs` | `grilling` plus `domain-modeling`: writes ADRs and a glossary as you go |
| `domain-modeling` | Build and sharpen a project's domain model (`CONTEXT.md`, ADRs) |
| `handoff` | Hand off a session instead of compacting: writes repo state, decisions, verification and an ordered handover to `.handoff/YYYYMMDD-N.md` (git-ignored) |
| `takeover` | Take over in a fresh session: reads the latest handoff, checks it against the repo, asks which item to start, and starts it with `crew` |

## Agents

| Agent | Model | Use for |
|---|---|---|
| `spec-crew:scout` | haiku | Finds files, symbols, call sites. Reports `file:line`, never contents |
| `spec-crew:researcher` | sonnet | Establishes facts from docs and source, tagged VERIFIED/UNVERIFIED |
| `spec-crew:builder` | opus (low effort) | Implements a written spec and runs its tests |
| `spec-crew:refuter` | sonnet (high effort) | Adversarial review of the diff against the spec |
| `spec-crew:debugger` | opus (high effort) | Root-causes bugs that survived two fix attempts |

Read-only roles (scout, researcher, refuter) have no edit tools, but they keep `Bash`, so they can still write through the shell.

## Support

Report problems and ask questions in [GitHub issues](https://github.com/williamvoor/claude-crew/issues). For a security problem, open an issue that asks for a private contact, and leave the details out of it.

## Credits

A Claude-only descendant of lingua-franca, which covers other harnesses.

`grilling`, `grill-with-docs` and `domain-modeling` are derived from [mattpocock/skills](https://github.com/mattpocock/skills) by Matt Pocock (MIT). See [NOTICE.md](plugins/spec-crew/NOTICE.md).
