# Tighten the crew's rules on forks, delegation, repeated failures and research

Status: approved 2026-12-25. Amendment (Behavior 8, C37, D7) approved 2026-12-25. Released in 0.3.0.

## Goal

Four small instruction changes, prompted by the 5.6 models and by current Claude Code defaults: keep forks out of crew roles, drop a delegation trigger the model can't judge, let the user decide what happens after a second `FAIL`, and tell the researcher when to stop searching. This changes the pipeline in [docs/SPEC.md](../SPEC.md).

## Evidence

From the official docs and changelog, read 2026-12-24 with Claude Code 2.1.358 installed. Nothing here was measured on this plugin.

| Fact | Source |
|---|---|
| Forks are on by default; a fork inherits the conversation, model and tools | Claude Code sub-agents page |
| The API gives none of the three current models context-awareness information | Prompting best practices |
| Sonnet 5.6 can over-search in research, or stop early when answers are hard to find | Sonnet 5.6 prompting guide |
| Opus 5.6: start at `medium`, test `low`; levels aren't equivalent to 5.5's | Effort page, Opus 5.6 prompting guide |
| On Opus 5.5, `low` with failures rerun at `high` solved about 97% at $0.17 per task; all `high`, 95.3% at $0.29. Not measured on 5.6 | Cost and intelligence guide |

## Files

| Path | Change |
|---|---|
| `plugins/spec-crew/skills/crew/SKILL.md` (Roles) | Fork rule after the qualified names (Behavior 1) |
| `plugins/spec-crew/skills/crew/SKILL.md` (Handoff contract) | Mark key claims in a researcher's brief (Behavior 5) |
| `plugins/spec-crew/skills/crew/SKILL.md` (Pipeline, step 4) | Remove the "your context is filling" bullet (Behavior 2) |
| `plugins/spec-crew/skills/crew/SKILL.md` (Review loop, Caps) | Replace the second-`FAIL` rule (Behavior 3-4) |
| `plugins/spec-crew/skills/crew/SKILL.md` (Verification) | Single-source key claims, after the `[UNVERIFIED]` rule (Behavior 8) |
| `plugins/spec-crew/agents/researcher.md` (Method) | When to stop, as step 6 (Behavior 5-7) |
| `test/plugin.test.mjs` | Add C30, C31, C32, C34, C35, C37 |
| `docs/SPEC.md`, `CHANGELOG.md` (Unreleased) | Describe the change; list this spec |

## Behavior

1. **Forks.** `crew` never uses a fork for any of its five roles, because a fork inherits the conversation, model and tools and ignores the role's file, and a forked refuter isn't independent. Forks for other side tasks are not restricted.
2. **Delegation.** "Your context is filling" is no longer a reason to delegate a build. The other three triggers are unchanged.
3. **Second `FAIL`.** `crew` stops and gives the user the open findings and a recommendation: fix again, change the spec or stop. The user decides. This replaces the rule that a second `FAIL` always means reworking the spec. A finding that survived its fix unchanged is still settled with the refuter first.
4. **Run-through.** If the user said to run through the milestones, `crew` follows its own recommendation after a second `FAIL` and reports it at the end, but asks before changing a criterion or a decision in the spec, because the user approved those. A third `FAIL` on the same milestone stops and asks even then.
5. **Researcher stop.** The researcher stops searching once each part of the question has one good source. A claim that the brief marks as key needs two independent sources; a source that repeats or quotes the first doesn't count. Direct proof, from the source of the version in use or command output that shows the behavior itself (not a page fetched by a command), is enough alone. The researcher cites both sources. `crew` marks the claims the spec will depend on; with none marked, one source is enough throughout.
6. **Disagreement.** The researcher doesn't re-check facts it already has unless sources disagree.
7. **Missing sources.** After several different searches, a key claim with only one source stays VERIFIED and is noted under Gaps; a part with no source goes under Gaps.
8. **Single-source key claims.** When the researcher notes under Gaps that a key claim has only one source, `crew` may still build on it, but records it in the spec under Decisions: the claim, its source and what breaks if it is wrong. The decision is to build on the claim; the claim itself stays open to challenge, so the refuter can question it. `crew` points it out when it shows the user the spec, or in its next report to the user if that stop was skipped or has passed. It doesn't send another researcher for a second source. A claim settled by direct proof is not affected.

## Criteria → tests

IDs start at C29 because test names in `test/plugin.test.mjs` are shared across specs.

| # | Criterion | Test | Expected |
|---|---|---|---|
| C29 | (dropped) Raised builder effort | — | — |
| C30 | `crew` rules out forks for crew roles and says why | `C30 crew never uses a fork for a crew role` | Roles section contains the rule and the independence reason |
| C31 | Context filling is not a build trigger; the other three remain | `C31 crew does not delegate a build because context is filling` | Phrase absent from the skill; the file-count, line-count and bulky-reading triggers present |
| C32 | The researcher has the stopping rule, the key-claim rule with its direct-proof exception, the disagreement exception and both Gaps fallbacks | `C32 the researcher stops once each part has enough sources` | Phrases present in the Method section |
| C33 | (dropped) Live check of builder effort | — | — |
| C34 | A second `FAIL` goes to the user with a recommendation; run-through continues until a third, except for changes to criteria or decisions; the old rule is gone | `C34 crew asks the user after a second FAIL` | Phrases present in the Review loop section; "Stop patching" absent from the skill |
| C35 | `crew` marks key claims in a researcher's brief | `C35 crew marks key claims for the researcher` | Phrases present in the Handoff contract section |
| C36 | A live researcher follows the rule | Manual: one researcher run with the working copy of `researcher.md`, on one question marked key and one ordinary question, both answered by documentation | Two independent sources, or one and a Gaps note, for the key claim; no search for a second source for the ordinary one. Record the result under Revisions |
| C37 | `crew` records a single-source key claim in the spec, tells the user, and doesn't repeat the search | `C37 crew discloses a key claim with only one source` | Phrases for all three, for the next-report fallback and for the claim staying open to challenge, present in the Verification section |

## Decisions and non-goals

- D1 The builder always runs at `low`, as its file says. Raising it for named kinds of work or after a second `FAIL` was considered and rejected: the refuter reviews every non-trivial build. Known risk: the refuter reads code but doesn't run tests, so intermittent failures such as race conditions can get through. Reconsider if they do.
- D2 (dropped) Named triggers for `medium`.
- D3 (dropped) Only the builder's effort varies.
- D4 The scout's limit of about 100k tokens stays, although it is also a self-estimate: Haiku 5.5 charges five times as much above it.
- D5 The fork rule is a precaution. No crew role has been seen running as a fork.
- D6 VERIFIED keeps its meaning, "observed in a source", so a missing second source is a Gaps note, not a changed tag.
- D7 A single-source key claim is disclosed, not blocked. The researcher has already tried several searches, so another one mostly costs tokens, and the user sees the risk before approving the spec, or in the next report if the claim turns up later.
- Not done: the one-hour cache for the builder, and trimming the builder's self-check or the debugger's method. Both need a measurement first.
- Not done: a live test of the second-`FAIL` rule, which would need a crew run forced to fail twice.
- Not done: a version bump or release.

## Done when

- C30, C31, C32, C34, C35 and C37 each fail without the change and pass with it.
- `npm test` exits 0 with 29 pass, 0 fail (23 before). This includes C21, the directory word check, on the new text.
- `claude plugin validate . --strict` and `claude plugin validate plugins/spec-crew --strict --profile directory` both pass.
- C36 has been run and its result recorded, pass or fail.

## Revisions

- 2026-12-25, before the build: the user dropped raised builder effort and the rule that a second `FAIL` always means reworking the spec, and added key claims for the researcher. The spec was renamed from `opus-5-6-tuning.md`. IDs dropped: C29, C33, D2, D3. Changed: C32, D1. Added: C34, C35, C36, D6.
- 2026-12-25, after the first review (`FAIL`): in run-through mode `crew` now asks before changing a criterion or a decision, because following its own recommendation could otherwise loosen what the user approved. The researcher cites both sources for a key claim, and a page fetched by a command isn't direct proof. C32 and C34 assert more. Deferred: what `crew` does with a key claim that comes back with only one source. IDs changed: C32, C34.
- 2026-12-25, C36 run live twice, before and after those wording changes (headless, Claude Code 2.1.358, sonnet): passed both times. The key claim (PostgreSQL 17, `CREATE INDEX CONCURRENTLY` in a transaction block) got two sources, the docs and the server source. The ordinary question (Redis 7.4 default `maxmemory-policy`) got one, `redis.conf`, and no further search. The case with only one source available was not exercised.
- 2026-12-25, amendment: the user asked for the deferred single-source rule before the beta. IDs added: C37, D7.
- 2026-12-25, after the amendment's review (`PASS-WITH-NOTES`): recording a claim under Decisions no longer shields it from the refuter, and a claim found after approval is disclosed in the next report, not the final one, so a milestone run can't build on it unannounced. C37 also asserts "Point it out". IDs changed: C37, D7.
