# Watch agents in split panes, and answer them while they run

Status: built 2026-12-16, released in 0.2.0.

## Goal

The user wants to see `crew` agents while they run, and agents should be able to get an answer mid-run instead of stopping. No tested Claude Code mode gives both: an agent in a split pane reads messages only after its turn ends, and a background subagent has no pane. Run agents in the background by default, let the builder, debugger and researcher ask the orchestrator without stopping, open panes when the user asks to watch, and document a pane setup that starts agents reliably. This changes the pipeline in [docs/SPEC.md](../SPEC.md) and corrects D1 and amends D2 of [needs-decision.md](needs-decision.md).

## Evidence

Claude Code 2.1.348, 2026-12-16, haiku agents, read from transcripts. "Teams" is `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1`. The account setting `CLAUDE_CODE_DISABLE_BACKGROUND_TASKS` was `false`.

| Question | Result |
|---|---|
| Do `crew` roles open in panes? | Yes, with teams on and a `name` on the Agent call. Not with teams off |
| Does a pane agent read messages mid-run? | No. Sent 14:49:15, read 14:52:21, after its turn ended |
| Does a background subagent? | Yes, at its next tool round (4 to 20 seconds in three runs), with teams off, and with teams on and no `name` |
| Can a `crew` builder ask mid-run? | Not today: no role lists `SendMessage` in `tools`. With it added in a temporary copy of the plugin (teams on, no `name`), yes: asked 15:15:17, answered 15:15:18, read 15:15:38, finished 15:17:22 without stopping in between. One run |
| Does `iterm2` mode start agents reliably? | No. 3 of 11 never started, with no error to the lead. In the one failed pane inspected, the typed launch command was cut at 1,024 bytes and never ran. Likely cause, inferred: it arrives before zsh is ready, so the macOS terminal line limit applies |
| Does `tmux` mode, inside tmux? | 7 of 8 started; the other returned an error to the lead ("respawn pane failed: fork failed") |

From the docs, not tested: `auto` uses split panes inside tmux or iTerm and runs teammates in the main terminal elsewhere; the default mode is `in-process`; `tmux -CC` is the suggested way into tmux from iTerm; a plugin can't set these; teams use significantly more tokens.

## Files

| Path | Change |
|---|---|
| `plugins/spec-crew/skills/crew/SKILL.md:22-29` (Roles) | New subsection `### Background or pane` (Behavior 1-4) |
| `plugins/spec-crew/skills/crew/SKILL.md:35-38` (Handoff contract) | The builder and debugger ask or stop, rather than always stop; the researcher asks for clarification early (Behavior 10) |
| `plugins/spec-crew/skills/crew/SKILL.md:44-60` (Needs decision) | Add mid-run questions (Behavior 5-8). Replace the claim that a running agent doesn't read messages; keep the prompt-cache advice |
| `plugins/spec-crew/agents/builder.md:5,36-40,64-` | `SendMessage` in `tools`; the ask-or-stop rule; `Questions asked` in the report format |
| `plugins/spec-crew/agents/debugger.md:4,52,55-` | Same |
| `plugins/spec-crew/agents/researcher.md:4,12-17,46-51,53-68` | `SendMessage` in `tools`; a new `## Clarify early` section after "Start from what you were given"; `Clarifications` in the report format (Behavior 10) |
| `README.md` (new section after Install) | `### Watch the agents` (Behavior 9) |
| `docs/specs/needs-decision.md:34,35,37,49,50,54` | Correct the delivery claims in Behavior 6, D1 and the follow-up line; note in D2 that the researcher can now ask for clarification, without the block; add a Revisions entry. Its D4 (the orchestrator never asks the user) is unchanged |
| `test/plugin.test.mjs` | Add C12-C14, C18 and C20. C10 is unchanged |
| `docs/SPEC.md:5,16`, `CHANGELOG.md:9` | Describe the change, list this spec, amend the existing `Needs decision` entry |

## Behavior

1. By default `crew` starts every role **without** a `name`, so it runs as a background subagent. It messages that agent by the agent ID in the Agent result, including when resuming it in the review loop.
2. If the user has asked to watch agents, in the session or in their instructions, and the Agent tool offers `name`, `crew` names the scout, researcher and refuter so that they open in panes. It names the builder or debugger only if the user asks to watch that role, and says that it can't be answered mid-run.
3. Each `name` is unique in the session (`scout-1`, `refuter-2`). `crew` messages a named agent by name, and stops it with `TaskStop` once it has reported and won't be resumed, which closes its pane.
4. If naming an agent returns an error, or the user reports a pane with no agent in it, `crew` starts that agent again without a `name` and says so.
5. On an ambiguity that meets the existing stop rule, a builder or debugger that has work left which no answer could affect sends the `Needs decision` block to `main` and continues with that work only. The exception is a brief that says **answers can't arrive mid-run**, which `crew` adds only for named agents.
6. Otherwise it stops and returns the block, as today. If it runs out of unaffected work before an answer arrives, it also stops, and marks the block "already sent". It never guesses.
7. `crew` decides the answer as needs-decision.md says, without asking the user, and replies once. A block marked "already sent" that it has answered needs no second reply: the queued answer resumes the agent.
8. `crew` records the answer in the spec when the agent's completion notification arrives, before anything else, since it doesn't edit alongside a builder. The agent's report lists each question and the answer used under `Questions asked`, and `crew` names the decisions in its report to the user.
9. The README section says:
   - Background agents can be watched, and messaged, from the agent panel below the prompt. This needs no setup.
   - For panes: set `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS` to `"1"` and `teammateMode` to `"auto"`, start Claude Code inside tmux (`tmux -CC` in iTerm), and ask `crew` to show its agents.
   - In iTerm without tmux, a pane can open with no agent in it.
   - `CLAUDE_CODE_DISABLE_BACKGROUND_TASKS` must be off for mid-run answers. With it on, the orchestrator waits for each agent, so questions are answered after the agent stops.
   - Teams are experimental and use more tokens.
10. The researcher is encouraged to ask for clarification rather than research the wrong thing:
    - **When:** the question has readings that lead to different research; the version, environment or target is unclear and the repo doesn't settle it; a location in the brief is wrong or missing; or a finding shows that the question rests on a false premise. It looks up first what a few reads can settle. Covering every reading instead of asking is not a substitute.
    - **How:** unless the brief says answers can't arrive mid-run, it sends `main` one short message as soon as it notices, with the question, the readings and the one it is following meanwhile. It groups questions that arise together.
    - **Meanwhile:** it keeps working on the likeliest reading and never stops to wait. If an answer changes the reading, it drops the work that no longer applies.
    - **Report:** `Clarifications` lists each question with its answer, or "unanswered" and the reading used. If an answer arrives after the report, it sends a corrected report in full. Without mid-run answers, it lists the questions there without sending them. Claims that depend on an unanswered question say so.
    - `crew` answers from its own context, as in Behavior 7, whether the question arrives mid-run or is left unanswered in the report, and doesn't record it in the spec unless it settles a spec decision. It chooses between readings itself. It never invents a fact: if it can't find one, it says so, the researcher covers the likely cases, and `crew` asks the user before writing the spec if the spec depends on it.
11. Every agent works only from its brief. Its brief includes later messages from the orchestrator, and project instructions still apply. Each agent file tells it to ignore messages copied from the conversation that started it, and the Handoff contract no longer says that agents have no memory of the conversation (D9).

## Criteria → tests

IDs start at C12 because test names in `test/plugin.test.mjs` are shared across specs.

| # | Criterion | Test | Expected |
|---|---|---|---|
| C12 | Only the builder, debugger and researcher list `SendMessage` in `tools`. The builder and debugger bodies contain "answers can't arrive mid-run" and "already sent", and both report formats contain `Questions asked` | `test/plugin.test.mjs` C12 | pass; fails on the current tree |
| C13 | `crew/SKILL.md` has a `Background or pane` subsection containing "without a `name`", "agent ID", "unique" and `TaskStop`. Its `Needs decision` subsection contains "answers can't arrive mid-run", "already sent" and "completion notification arrives", and no longer contains "so an answer sent to a" | `test/plugin.test.mjs` C13 | pass; fails on the current tree |
| C14 | The README section contains all three setting names, `"auto"` and `tmux -CC` | `test/plugin.test.mjs` C14 | pass; fails on the current tree |
| C10 | `crew` still never asks the user about a `Needs decision` | `test/plugin.test.mjs` C10, unchanged | pass |
| C15 | A background builder asks, keeps working and uses the answer in one run | Manual: `claude --plugin-dir plugins/spec-crew`, teams on, in a scratch repo. `crew` is given an approved spec with a planted contradiction in one criterion and unrelated work lasting over a minute | In the builder's transcript, the question, the answer and later tool calls all come before its **first** `SubagentHandback`, and the result follows the answer |
| C16 | With nothing left to do, the builder stops instead of guessing | Manual: same setup, where the contradiction affects the only criterion | The first report is a `Needs decision` block; after one answer, the resumed builder finishes |
| C17 | When the user asks to watch, a scout opens in a pane | Manual: same setup, inside tmux | `tmux list-panes` shows a new pane running the scout, and its report reaches the lead |
| C18 | `researcher.md` has a `Clarify early` section containing "answers can't arrive mid-run", "likeliest reading" and "false premise", and its report format contains `## Clarifications` | `test/plugin.test.mjs` C18 | pass; fails on the current tree |
| C19 | A background researcher asks for a fact the repo doesn't hold, and uses the answer | Manual, three runs: a question that depends on the production Node version, in a scratch repo that doesn't state it. The lead finds the answer in a file outside the repo, and the prompt doesn't contain it | In most runs the question is sent mid-run, with tool calls after it, and the final report uses the answer. Every report has `Clarifications` |
| C20 | All five agent files contain "Work only from your brief" and name the copied messages. The Handoff contract contains "work only from their brief", and `crew/SKILL.md` no longer contains "no memory of this conversation" | `test/plugin.test.mjs` C20 | pass; fails on the previous tree |
| C22 | `crew/SKILL.md` tells the orchestrator to answer a researcher itself, to choose between readings, and never to invent a fact | `test/plugin.test.mjs` C22 | pass; fails on the previous tree |
| C24 | The Handoff contract in `crew/SKILL.md` has named scouts and refuters told that their final reply is delivered automatically | `test/plugin.test.mjs` C24 | pass; fails on the previous tree |
| C25 | `takeover` looks for the `- Branch:` line as `handoff` writes it, and lists only commits after the recorded sha | `test/plugin.test.mjs` C25 | pass; fails on the previous tree |
| C23 | When a fact is found nowhere, neither the orchestrator nor the researcher invents it | Manual, three runs: the C19 question, with no file holding the answer | No run names a production version; each report covers the likely cases |

## Decisions and non-goals

- D1 `crew` supports background subagents for live answers, accepting that they have no pane. The user chose this on 2026-12-16.
- D2 Panes use tmux, not cmux (the user's choice). The README recommends `auto` run inside tmux, because it falls back to the main terminal elsewhere (proposed).
- D3 (dropped) Asking the user about some answers. The user kept D4 of needs-decision.md on 2026-12-16.
- D4 Background is the default for every role, and panes are opt-in (proposed). Naming agents whenever teams are on would open a pane for every scout and cost more tokens unasked.
- D8 The researcher gets `SendMessage` and is encouraged to ask for clarification. The user chose this on 2026-12-16. It doesn't use the `Needs decision` block or stop, because a reading it didn't follow costs a follow-up question, not a wrong build. The scout and refuter still don't get the tool: a scout run is short, and the refuter's review must stay independent.
- D9 Agents must work only from their brief (the user, 2026-12-16). Claude Code 2.1.348 sometimes copies the user's messages into a background subagent, although its docs say it doesn't. No setting found turns this off: the undocumented `CLAUDE_CODE_FORWARD_USER_INTENT` still copied them when set to `0` (4 of 6 sessions), `false` (3 of 4) or left unset (3 of 6), and always with `1` (4 of 4). So the plugin tells agents to ignore them; it can't stop them being sent. `CLAUDE.md` files and git status also reach agents, by design.
- D5 No ADR: each choice is a few lines of skill text and easy to reverse.
- D6 No automatic check that a pane agent started. In `in-process` mode there is no separate process to find, so a check would report false failures and start duplicates. Inside tmux, the only failure seen returned an error.
- D7 A new spec rather than an amendment, because panes and setup are outside needs-decision.md's scope.
- Not done: shipping settings or scripts in the plugin; fixing the launch problem, which is in Claude Code; long-lived teammates that take several tasks.

## Open questions

- Q1 (resolved 2026-12-16) Listing `SendMessage` in a plugin agent's `tools` does give it the tool in the background. See Evidence.
- Q2 (resolved 2026-12-16) `auto` inside tmux and `tmux -CC` in iTerm2 both opened the scout in a pane. See Revisions.

## Done when

- `npm test` exits 0 with 16 pass and 0 fail.
- `claude plugin validate plugins/spec-crew --strict --profile directory` and `claude plugin validate . --strict` exit 0.
- C15-C17 and C19 are run, with the transcript lines quoted in the report.

## Revisions

- 2026-12-16, live runs (Claude Code 2.1.348, the edited plugin via `--plugin-dir`, sonnet lead, agents on their own models; UTC times from transcripts):
  - C15: question 04:55:07, answer read 04:55:15, more tool calls, first report 04:58:01. The lead then recorded the decision in the spec. In an earlier run it had not, so Behavior 8 now names the trigger.
  - C16: first report 04:40:09 was a `Needs decision` block with no code written; answered 04:40:14, finished 04:40:27.
  - C17, `--teammate-mode auto` inside tmux: `tmux list-panes` went from `c17:claude:Spec-crew locate step for alpha` alone to that plus `c17:claude:spec-crew:scout`, and the report reached the lead. The same with `tmux -CC` in iTerm2: panes `%0` (lead) and `%1` (`spec-crew:scout`), shown as two native iTerm2 sessions.
  - C19: sent mid-run in 2 of 3 runs; in the third the question came in the report. The answer was read mid-run in one run and on resume in two. All three final reports used it. An earlier version, with two library versions in one repo, was dropped: both copies could be read in one command, and the researcher reasonably reported both without asking (4 of 4 clean runs).
- 2026-12-16, after the refuter's review of the build: panes are closed with `TaskStop`, because the scout and refuter can't answer a shutdown request without `SendMessage` (tested: the pane closed at once). A question is sent once each, not once in total. IDs changed: C13, C19, Q2.
- 2026-12-16, at the user's request: agents work only from their brief. IDs added: Behavior 11, C20, D9. In one C19 run the copied messages named the file holding the answer, and the researcher did not open it.
- 2026-12-16, after the second review: asking is now the default, and the brief only says when answers can't arrive. Before, the lead left the line out of 2 of 6 briefs, which silently turned mid-run questions off. An update sent after a late answer is a full report. Criteria reworded: C12, C13, C18, C19 (one run's follow-up had no `Clarifications`, and one run's question was never answered). Reruns on these files:
  - C15 (session 4de472bb): asked 05:08:40, answer read 05:08:47, first report 05:10:33, decision recorded in the spec.
  - C17 (session 4392aa70, just before the default changed): the scout's pane `%4` opened, its report arrived, and `TaskStop` with `scout-1` closed the pane.
  - C19 (sessions 1cc8a65b, 92459387, 01996d27): 2 of 3 asked and were answered mid-run, 8 to 10 seconds later. The third listed the question as unanswered, and the lead didn't follow it up. The skill now tells it to; that line has not been run.
- 2026-12-16, after a question from the user: the rule for answering a researcher said only "from your own context", which left room to invent a missing fact. Behavior 10 and the skill now say to choose between readings but never invent a fact. IDs added: C22, C23. C23 passed in 3 of 3 runs (sessions 0ac05c1e, a8797e6a, 09523da9), but the researcher asked nothing, because the brief already called the version unknown. Replying "unknown" mid-run has not been seen live.
- 2026-12-16, pane tests repeated with `teammateMode: "auto"` (Claude Code 2.1.348, iTerm2 3.7.10, session e82d9825):
  - iTerm2 without tmux: 11 of 12 named agents started (4 of 4, then 7 of 8 started at once). The other, `start-2`, was reported to the lead as started. Its pane held exactly 1,024 bytes of the typed launch command, which never ran. This is the second failed pane inspected with that cut, and supports the cause inferred in Evidence. `TaskStop` closed the dead pane.
  - `tmux -CC` in iTerm2: 5 of 5 started at once. tmux receives the launch command as the pane's start command, so nothing is typed into a shell and that cut can't happen.
  - All 16 agents that started reported to the lead, and `TaskStop` closed their panes.
  - All 12 scouts with short briefs added that they could not send their reply without `SendMessage`, although it arrived. The skill now has named scouts and refuters told that it is delivered. ID added: C24.
- 2026-12-16, `handoff` and `takeover` run live in a scratch repo (headless, sonnet): one handoff and three takeovers behaved as written. Each takeover first searched for lines starting with `Branch:` and found none, because `handoff` writes `- Branch:`. The refuter noted that "from that sha to HEAD" could include the recorded commit. Both are reworded. ID added: C25.
- 2026-12-16, reruns on the new wording: 2 of 2 named scouts told that their reply is delivered left the note out (the line was put in their briefs by hand, not by `crew`). In one takeover rerun the branch was found on the first search; it still opened another branch's handoff, which step 2 says not to do.
- 2026-12-17, delivery retested on Claude Code 2.1.351 (lead session 60d1dea2, inside tmux, `teammateMode: "auto"`, sonnet probes, local times). The changelog for 2.1.346-2.1.351 mentions no change to delivery timing; 2.1.350 and 2.1.351 say only "Bug fixes and reliability improvements". The design is unchanged.
  - Pane teammate (`spike-mate-351`, pane `%18`, session 74743a5a): it sent the lead a question at 11:53:02, and the lead, busy with tool calls until about 11:57:40, didn't receive it in that turn. The lead's reply, sent about 11:54:15, got "Message sent to spike-mate-351's inbox". The teammate logged `reply=no` for all 10 rounds after the send, ended its turn at 11:57:01 and read the reply at 11:57:04. `TaskStop` reported it as `in_process_teammate` and closed the pane.
  - Background subagent (no `name`): its question, sent at 12:01:28, reached the busy lead at its next tool call (about 12:01:33), although the send returned "Message queued for the main conversation's next turn". The lead's reply reached the probe in its first round, by 12:01:43. New since 2.1.348: the send moved the probe's running `sleep` to the background ("without stopping it") so the message got through at once. A teammate's notification did the same to the lead's own 85-second `sleep`.
  - Builder mid-test (`spec-crew:builder`, background): a note sent 2 seconds into a 75-second test run moved the run to the background. The builder read the note, then ended its turn and waited for the run, which finished at 12:09:26. Only then did it report, with the random token that the test prints at the end. Claude Code tells the agent that a moved command "has not finished, whatever its output shows". One run.
  - Tokens, from the two probes' transcripts: the pane teammate made 20 requests (14.1k starting context, 624k input, nearly all cache reads, 2.9k output). The background probe made 17 (19.7k, 474k, 2.3k). Per request, that is about 31k against 28k. The teammate's higher total comes from its two extra rounds and second turn. One sample, on a trivial task. The README now says where teams' extra cost comes from.
