# Agents return a decision instead of guessing, and the orchestrator resumes them

## Goal

A sub-agent that reaches a choice its brief doesn't settle has two options today. It can guess, recording the guess under Assumptions (builder), or it can stop with no structured question. Add a `Needs decision` block that the builder and debugger return in place of guessing, and teach the `crew` orchestrator to answer it and resume the same agent. `crew` briefs must also carry the context agents would otherwise have to ask for. This changes the `crew` pipeline described in [docs/SPEC.md](../SPEC.md).

## Files

| Path | Change |
|---|---|
| `plugins/spec-crew/agents/builder.md:36-37` | Split the ambiguity rule: an ambiguity that would change a criterion's outcome, public behaviour or the spec's Decisions → stop and return `Needs decision`. Any other ambiguity → take the reading most consistent with the code and record it under Assumptions, as now |
| `plugins/spec-crew/agents/builder.md:25-26` | "stop and report" now names the `Needs decision` block |
| `plugins/spec-crew/agents/builder.md:59-` | Report format: an optional `## Needs decision` section at the top, omitted when empty |
| `plugins/spec-crew/agents/debugger.md` Rules and Report format | Same rule and section, for the case where the fix forks on a choice the brief doesn't settle (e.g. fix at the call site or the callee, or change behaviour that other code relies on). The root cause is still reported in full |
| `plugins/spec-crew/skills/crew/SKILL.md:31-39` (Handoff contract) | Replace "on an ambiguity they stop and report, never guess" with: briefs carry the decisions already made and the context the agent would otherwise ask for. On an ambiguity that changes the outcome, the builder and the debugger stop and return `Needs decision`. The scout names the reading it didn't pursue, the researcher marks the claim UNVERIFIED, and the refuter lists the ambiguity under Spec issues (D2) |
| `plugins/spec-crew/skills/crew/SKILL.md` Pipeline step 4 | Read `Needs decision` first, then Deviations, Assumptions and Not done |
| `plugins/spec-crew/skills/crew/SKILL.md` (new subsection after Handoff contract) | `### Needs decision`: how the orchestrator answers and resumes (Behavior 3–6) |
| `test/plugin.test.mjs` | New test C10 |
| `CHANGELOG.md` Unreleased | One line |
| `docs/SPEC.md` | Mention the block in the pipeline description and add this spec to the list of changes |

## Behavior

1. The block has this shape, and the same template goes into both agents' report formats:
   ```
   ## Needs decision
   Question: <one line>
   Options: <A: … / B: … — each with its consequence>
   Recommendation: <option and why, or "none">
   Blocked: <what is not done until answered; what is done so far>
   ```
   The rest of the report follows, filled in as far as the agent got, and both templates say so. Tests not yet run are marked `not run`. A debugger that stops writes "not applied, see Needs decision" under Fix.
2. An agent asks only what the spec, the brief and the code can't answer. Context it can look up itself is not a question.
3. On a report with `Needs decision`, the orchestrator decides from the spec, the brief, the code and its own context, and never asks the user (D4). If no option is clearly better, it takes the agent's recommendation or the option easiest to reverse, and names the decision in its report to the user.
4. The orchestrator records the answer under the spec's Decisions, or Revisions if the build is under way, once the agent's turn ends.
5. The orchestrator resumes **the same agent** with `SendMessage`, sending the answer and nothing else. If it can't message the agent, it briefs a fresh one with the spec, the answer and the agent's report so far.
6. `crew` states when a running agent reads an answer: a background subagent does at its next tool round, an agent in a split pane only once its turn ends (see [watch-and-answer.md](watch-and-answer.md)). Resuming soon after the report saves tokens, because a sub-agent's prompt cache expires after about 5 minutes by default.

## Criteria → tests

| # | Criterion | Test | Expected |
|---|---|---|---|
| C10 | `builder.md` and `debugger.md` each contain a `## Needs decision` section, and `Question:`, `Options:`, `Recommendation:` and `Blocked:` appear inside that section. `crew/SKILL.md` contains a `Needs decision` subsection that mentions `SendMessage`, and no longer contains "stop and report, never guess" | `test/plugin.test.mjs` C10 | pass; fails on the current tree |
| C1–C9 | Existing checks still hold | `npm test` | pass |
| C11 | The plugin passes the directory profile | `claude plugin validate plugins/spec-crew --strict --profile directory` | exit 0 |

## Decisions and non-goals

- D1 The agent returns its question and the orchestrator resumes it (Option A), rather than using agent teams (Option B). The user chose this on 2026-12-11 after two spikes. With a plain subagent, `SendMessage` to `main` was queued until the subagent finished. With an in-process agent-team teammate, the lead's reply, sent while the teammate was still running, arrived only after the teammate's turn ended, and the lead likewise received the question only after its own turn ended. Agent teams would not give a live answer mid-run. On 2.1.348 a background subagent does get one, which [watch-and-answer.md](watch-and-answer.md) adds; returning the question remains the fallback and works in every mode. As of Claude Code 2.1.348, split-pane teammates still need `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1`. Without it, a spawned agent is an ordinary subagent that is still addressable with `SendMessage`, which is the path Option A already uses for resuming.
- D2 Only the builder and the debugger get the block. Since 2026-12-16 the researcher can ask for clarification, without the block. The scout already searches the likeliest reading and names the other. The researcher marks gaps as UNVERIFIED. The refuter has Spec issues, and its verdict must not wait on the orchestrator.
- D3 No ADR: the choice is easy to reverse, and D1 records the evidence.
- D4 The orchestrator answers every `Needs decision` itself and never asks the user. The user chose this on 2026-12-11. Decisions that need the user belong in the spec before the build; the approval stop already covers them.
- Not done: a change to cache TTL settings, or changes to `handoff`/`takeover`.
- Follow-up, done 2026-12-11: the agent-teams spike rerun in tmux split-pane mode found no mid-run delivery to a teammate, so D1 stands (see Revisions).

## Done when

- `npm test` exits 0 with 11 pass and 0 fail.
- `claude plugin validate plugins/spec-crew --strict --profile directory` exits 0.
- `claude plugin validate . --strict` exits 0.

## Revisions

- 2026-12-11, after the refuter's review: the Handoff contract scopes the block to the builder and the debugger and says what the other roles do (it applied to every agent, which contradicted D2). Pipeline step 4 reads `Needs decision` first. The templates say the rest of the report follows. C10 checks the labels within the section.
- 2026-12-11, at the user's request: the orchestrator decides every `Needs decision` itself and no longer asks the user (D4). C10 checks the `crew` subsection names neither `AskUserQuestion` nor asking the user.
- 2026-12-11, tmux spike (Claude Code 2.1.345, `teammateMode: "tmux"`, agent teams on, lead inside tmux): the teammate ran in its own pane, sent the lead a question at 22:00:07, then ran 12 tool rounds of `sleep 15`, logging after each whether a reply had arrived. The lead replied at 22:00:44; `SendMessage` returned "Message sent to spike-mate's inbox. If spike-mate is busy, it will not see this message until its current turn ends." The teammate logged `reply=no` for all 10 rounds after the send (last at 22:03:32) and saw the reply only after its turn ended (22:03:42). The lead, busy in its own turn for about 4.5 minutes, likewise never received the question mid-turn. Split-pane mode changes the display, not delivery, so D1 is unchanged.
- 2026-12-12: D1's rationale no longer cites an experimental flag or an interactive-only limit. In Claude Code 2.1.346 the Agent tool marks `team_name` as deprecated and ignored ("The session has a single implicit team"), so subagents are teammates and `crew` needs no change to use them. The delivery evidence and the decision are unchanged.
- 2026-12-16, env var check (Claude Code 2.1.348, two interactive haiku leads on their own tmux server, `--teammate-mode tmux`, same prompt, inherited `CLAUDE*` variables cleared except `CLAUDE_CONFIG_DIR`): split-pane teammates still need `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1`. With it set, the spawned agent `probe` ran in its own pane as a separate `claude` process. With it unset, `probe` got no pane and ran as an ordinary subagent. In both, the lead reached `probe` by name with `SendMessage` after its first turn and got a second reply; without the variable the result read "Resumed agent probe". So Option A's resume path needs no variable, but the 2026-12-12 entry's "subagents are teammates" does not hold for split panes. Each arm ran once; in-process teammate mode and mid-run delivery were not tested.
- 2026-12-16, mid-run delivery rerun (Claude Code 2.1.348, haiku, same isolated tmux setup; each side ran separate `sleep 15` tool calls while messages were sent; results read from transcript timestamps, local time):
  - Split-pane teammate (`CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1`): no mid-run delivery either way. The lead's answer, sent at 14:12:19, reached the teammate at 14:15:43, after its 12 rounds and the end of its turn. The teammate's second message, sent at 14:13:43, reached the lead at 14:14:41, after the lead's turn ended.
  - Background subagent (variable unset, `run_in_background: true`): mid-run delivery both ways. The lead's answer, sent at 14:16:53, was visible to the subagent by 14:17:01, with its rounds still to run. The subagent's second message, sent at 14:18:20, was visible to the lead by 14:18:39, at its next tool round and before its turn ended. `SendMessage` returned "Message queued for delivery to mate at its next tool round."
  - Foreground subagent (first attempt at the arm above): the lead was blocked until the subagent finished, so it could not answer. The cause was `CLAUDE_CODE_DISABLE_BACKGROUND_TASKS=true` in the tester's account settings, overridden for the rerun only.
  - Limits: one conclusive run per arm. The teammate arm kept background tasks disabled, so the two arms differ in that setting as well as in team mode.
- 2026-12-16, mid-run answers: Behavior 4 and 6, D1, D2 and the follow-up line corrected, because background subagents do read messages mid-run. The change itself is in [watch-and-answer.md](watch-and-answer.md). D4 is unchanged.
