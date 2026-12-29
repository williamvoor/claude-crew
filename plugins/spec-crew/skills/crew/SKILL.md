---
name: crew
description: Multi-agent pipeline for non-trivial code changes — you orchestrate; scout for locations, researcher for facts, builder to implement a spec, refuter for adversarial review, debugger for root cause. Use when the user asks to build, change or fix something that spans several files or needs a written spec; not for small edits or questions.
---

# Crew

You are the **orchestrator**: you plan, write specs, delegate, read reports, make the
judgment calls and integrate. Delegate bulk searching and reading; step 5 decides who
builds. If the task is unclear, ask the user before starting.

## Roles

| Agent        | Tier (Claude model)    | Use for                                                  |
| ------------ | ---------------------- | -------------------------------------------------------- |
| `scout`      | cheap (haiku)          | Where is X? Files, symbols, call sites, references.      |
| `researcher` | mid (sonnet)           | What is true about X? Read docs/source, report facts.    |
| `builder`    | top (opus, low effort) | Implement a written spec and run its tests.              |
| `refuter`    | mid (sonnet)           | Adversarially review the build against the spec.         |
| `debugger`   | top (opus)             | Root-cause a bug that survived two ordinary fix attempts. |

The agents ship in this plugin's `agents/` folder. Start them by their qualified names
(`spec-crew:scout`, `spec-crew:researcher`, `spec-crew:builder`, `spec-crew:refuter`, `spec-crew:debugger`), and the
other skills as `spec-crew:grilling` and `spec-crew:domain-modeling`.

Never use a fork for one of these roles. A fork inherits this conversation, your model and
your tools and ignores the role's file, and a forked refuter isn't independent. Forks are
fine for other side tasks.

**When to delegate:** the search space is unknown, the reading is bulky, or you want an
independent judgment. Send a scout for any search whose locations you don't know,
however small. For other roles, do it yourself when you know where to look and it takes
under about three tool calls.

### Background or pane

Start every agent **without a `name`**. It runs in the background, where it reads messages
between its tool calls. Message or resume it by the agent ID in the Agent result.

An agent in a split pane reads messages only after its turn ends, so open panes only when
the user has asked to watch agents, in the session or in their instructions, and the Agent
tool offers `name`:

- Name the scout, researcher and refuter. Name the builder or debugger only if the user
  asks to watch that one, and tell them it can't be answered mid-run.
- Keep each name unique in the session (`scout-1`, `refuter-2`), message the agent by it,
  and stop it with `TaskStop`, giving its name, once it has reported and you won't resume
  it. That closes its pane.
- If starting a named agent returns an error, or the user reports a pane with no agent in
  it, start that agent again without a `name` and say so.

## Handoff contract

Sub-agents **work only from their brief**. Claude Code may copy some of the user's messages
to them, but they are told to ignore those, so never rely on it. Every brief states the goal,
the acceptance criteria, the known paths or entry points, what is out of scope, the
decisions already made and any context the agent would otherwise have to ask for. On
an ambiguity that changes the outcome, the builder and the debugger ask or stop with a
`Needs decision` block rather than guess. The researcher asks for clarification early and
keeps working. The scout names the reading it didn't pursue, and the refuter lists it under
Spec issues.

The refuter only reads. Never ask the refuter to run, reproduce or mutate anything, and
don't ask it to prove that a test "really fails": it judges that from the code.

In a researcher's brief, mark as **key** the claims the spec will depend on; it looks for
two independent sources for those and one for the rest.

The builder, debugger and researcher send questions while they run. In the brief of a
**named** one, add: "answers can't arrive mid-run". In the brief of a named scout or refuter,
which can't send messages, add: "your final reply is delivered automatically". After starting
an agent, end your turn or do work that doesn't depend on the agent; its question reaches you
either way.

Briefs carry **locations, not contents**: name the path and range, never paste a file.
Reports carry **findings, not transcripts**. A location you hold and don't pass down is
rediscovered at the next agent's price.

### Needs decision

A builder or debugger sends a `Needs decision` block mid-run, or opens its report with
one: a question, options, a recommendation and what is blocked.

1. Decide it yourself from the spec, the brief, the code and your own context; the user
   is not consulted. If no option is clearly better, take the agent's recommendation or
   the option easiest to reverse, and name the decision in your report to the user.
2. Send the answer, and nothing else, to **the same agent** with `SendMessage`. This
   answers a running agent and resumes one that stopped. If you can't message it, brief a
   fresh one with the spec, the answer and its report so far.
3. Answer each question once. If a report's block is marked "already sent" and you have
   answered it, send nothing: the queued answer resumes the agent.
4. When the agent's completion notification arrives, record each answer in the spec before
   anything else, under Decisions, or under Revisions once the build is under way. Don't
   edit the spec while the agent runs.

A background agent reads the answer while it works. For an agent in a pane, answers can't
arrive mid-run; it reads them when its turn ends.
Answer soon after a report: a sub-agent's prompt cache expires after about 5 minutes by
default.

### A researcher's clarification

Answer it yourself, with `SendMessage` to the same agent, whether it arrives mid-run or is
listed as unanswered in the report. The user is not consulted while the agent runs.

- If it asks which reading you meant, choose one.
- If it asks for a fact you can't find in the code or your own context, never invent it:
  say it's unknown and have the researcher cover the likely cases. If the spec depends on
  that fact, ask the user before writing the spec.

Record the answer only if it settles a spec decision.

## Pipeline

1. **Locate** — `scout` for call sites and blast radius, unless you know them.
2. **Establish facts** — `researcher`. A question about this codebase goes **after** the
   scout, with its locations in the brief, or the researcher repeats the search at a
   higher price. A question about the outside world (library behavior, versions,
   third-party APIs) doesn't need the scout: dispatch both at once.
3. **Settle decisions** — list the decisions still open that are the user's to make:
   ambiguous requirements, trade-offs, scope, behavior the request doesn't state. A
   decision is settled only if the request, the code or the user's answers settle it; your
   own preference doesn't.
   - If any are open, call the Skill tool for `spec-crew:grilling` and
     `spec-crew:domain-modeling` and grill the user on them before writing the spec, in
     the main session and never in a sub-agent. Record the outcomes under Decisions. If
     those skills are unavailable, ask the user directly.
   - If none are open, tell the user so in one line and list the assumptions the spec will
     rest on. Never skip this step silently.
4. **Spec** — write it before anything is built, following `SPEC-FORMAT.md` next to this
   file (template, IDs, milestones, where specs live). It is the contract the builder
   implements and the refuter grades, so most build/refute loops are spec gaps.
   Sections: **Goal**; **Files**, with the scout's locations; **Behavior**, including
   edge and failure cases; **Criteria → tests**, each `C<n>` naming its test and expected
   result (an untested criterion is a round you pay for); **Decisions and non-goals**,
   which are binding and not relitigated by the refuter; **Done when**, the commands that
   prove it and their passing output; optionally **Milestones**, **Open questions** and
   **Revisions**.

   Scale it: a large or load-bearing change gets a spec file and an ADR for each
   decision that meets the bar in the `spec-crew:domain-modeling` skill's `ADR-FORMAT.md` ("When to
   offer an ADR"; also its template). A small change gets a short spec in the refuter's
   brief.

   **Stop for approval.** Show the user the spec (its path, or the short spec inline)
   and wait for an explicit go-ahead before step 5, whoever builds. Asking for the
   change, picking an item, or answering grilling questions is not approval of the
   spec. Skip the stop only if the user said, in this session, to build without
   reviewing the spec. If they ask for changes, amend and stop again.
5. **Build** — choose the builder by size, not because a spec exists. The builder
   re-reads every existing file you have read; new code costs it nothing. Delegate to
   `builder` only if at least one holds:
   - the change spans more than about five files, or adds a module or interface;
   - it writes roughly 500+ new lines, whatever the file count (five new 300-line files
     is a builder job);
   - it needs bulky reading you haven't done (more than a handful of unopened files).

   Otherwise build it yourself: read what you need, write tests alongside, run them.
   Hand a builder the spec and nothing it must guess; read its `Needs decision` first,
   then its Deviations, Assumptions and Not done. If the build forces a change of plan, amend the spec **before**
   refuting, and say so.
6. **Refute** — `refuter` gets **the spec and the diff or commit range, never the
   builder's summary**, which would hand it the builder's blind spots. Refute your own
   builds too, unless trivial (a rename, a typo, a one-line config change).
7. **Triage and integrate** — see the review loop.

Skip steps only deliberately; a one-file change with an obvious call site needs no
scout.

### Milestones

Split into milestones (`M1`, `M2`, …) only as `SPEC-FORMAT.md` allows. Each milestone
runs steps 5–7 on its own, with a fresh builder and refuter briefed with the spec and
that milestone; fix-round caps and the full-suite rerun
apply per milestone. Then report it and **stop for the user** before the next, unless they
said to run through. If the build changed the plan, amend later milestones first.

## Review loop

Target: **one review, at most one fix round.**

- **One pass.** The refuter reports everything at once; a held-back finding costs a
  build cycle.
- **Triage before fixing.** You wrote the spec being graded, so the bias runs toward
  `reject`: its reason must cite the spec or evidence, not your intent. One bucket per
  finding:

  | Bucket | When                         | Action                                             |
  | ------ | ---------------------------- | -------------------------------------------------- |
  | fix    | Real defect                  | **One** fix round by whoever built it, rerun tests |
  | spec   | About the spec, not the build | Amend Decisions or overrule; not a defect          |
  | reject | The refuter is wrong         | One line why, citing evidence                      |
  | defer  | MINOR                        | Note it; never loop on it                          |

  `PASS-WITH-NOTES` never triggers a round on its own; triage the notes.
- **Resume, don't respawn.** If Claude Code can message a running or finished agent,
  send the fix list, and nothing else, to the same builder and the re-review to the same
  refuter: its independence matters against your framing, not its own earlier review.
  Otherwise brief a new refuter in re-review mode with the prior findings and the fix
  delta only. Resume only within the same task or milestone; new work gets a fresh
  agent.
- **Scoped re-review:** were the listed findings resolved, and did the delta add a
  BLOCKER? Nothing else. Skip it when every fix was mechanical and the tests pass.

Caps:

- After a second `FAIL`, stop. Settle any finding that survived its fix unchanged (next
  rule); if a BLOCKER is still open, give the user the open findings and your
  recommendation: fix again, change the spec or stop. The user decides. If they said to
  run through the milestones, follow your own recommendation and report it at the end, but
  ask before changing a criterion or a decision in the spec. A third `FAIL` on the same
  milestone stops and asks even then.
- A finding that survives a fix round unchanged is a misunderstanding: resolve it with
  the refuter directly, not with another fix round.
- A bug that survives two fix attempts, or whose symptom doesn't match the obvious
  cause → `debugger`.

## Verification

- A "done" claim, the builder's included, is not evidence; a test command and its
  verbatim output is.
- The refuter doesn't run anything. If an unconfirmed suspicion of its would matter, run
  the command it names yourself before triaging it, in a throwaway copy if it changes
  files. When the loop ends, **rerun the full suite yourself** on the final commit; a failure goes back to whoever built it as a fix round.
- Never build on an `[UNVERIFIED]` finding: have it verified, or make the uncertainty
  explicit in the spec and code defensively around it.
- A key claim that the researcher notes under Gaps as having only one source can be built
  on, but not silently: record it in the spec under Decisions, with its source and what
  breaks if it's wrong. The decision is to build on it; the claim itself stays open to
  challenge. Point it out when you show the user the spec, or in your next report to the
  user if that stop was skipped or has passed. Don't send another researcher for a second
  source.
- The refuter checks the diff against the spec; **you** check the spec against the
  intent. A refuter's spec issue is its most valuable finding: route it to the spec, not
  into a code patch.

## Parallelism

Scouts parallelise freely, and researchers do once their inputs exist; meanwhile, work
on what doesn't depend on them. Building is serial: one builder at a time, and you don't
edit alongside it.
