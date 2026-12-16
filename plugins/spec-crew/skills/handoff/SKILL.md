---
name: handoff
description: Hand off the current session, as an alternative to compacting the context. Writes .handoff/YYYYMMDD-N.md with repo state, a summary, decisions, task constraints, verification, gotchas, key files and an ordered handover, so a fresh session can continue with spec-crew:takeover.
disable-model-invocation: true
---

# handoff

Hand off this session: write what a fresh agent needs to continue, to a new file in `.handoff/`. This replaces compacting the context; a fresh session picks it up with `spec-crew:takeover`.

## Instructions

1. Work **from the current conversation context**; do not re-read files. The one exception is repo state: in a git repo, ask git for the current branch, the short sha and subject of HEAD, and the short status, so claims like "uncommitted" are true when written.
2. Write the file in the format below. Use absolute dates.
3. Path: `.handoff/YYYYMMDD-N.md` at the repo root if in a git repo, else in the working directory. `N` is one past the highest existing N for today, compared as a number, or `1`.
4. Create `.handoff/` if needed. If `.handoff/.gitignore` is missing, write it with the single line `*`. Then write the file and tell the user its path.

**Keep it lean.** The next session already loads the project's and user's agent instruction files, and `spec-crew:takeover` checks the git status again. Write each fact once, in one section. Leave out what those already hold, finished work that doesn't affect what comes next, and the story of how the session got here. Keep the detail that would cost a search or a wrong turn to rediscover.

**Record only what the pending work needs.** Never record personal details, general preferences or habits of the user, or conversation unrelated to the work.

## Format

```markdown
# Handoff — YYYY-MM-DD

## Repo state

- Branch: <branch>
- HEAD: <short sha> <subject>
- Status: <clean, or changed paths grouped compactly, e.g. `src/{a,b}.ts`; mark changes that are not from this session>

## Summary

<150 words or less: the goal, where it stands now, and anything a later section can't express.>

## Decisions

- <What was decided>, because <why>. Rejected: <alternative and why>.

## Task constraints

- <Requirements the user set for the pending work that the agent instruction files don't already hold, e.g. "keep the public API unchanged".>

## Verification

- `<exact test command>`: <result, e.g. 40 pass, 0 fail>.
- Not verified: <what was not checked or run>.

## Gotchas

- <Non-obvious traps or techniques found in this session.>

## Key files

- `<path>:<line>`: <why the next agent needs it, or how it changed>.

## Handover

1. [ready | blocked | needs-user] <task>. Recommended next step first.

Open questions:

- User decides: <question>
- Agent can settle: <question>
```

Rules:

- **Repo state**: outside a git repo, write `Not a git repo` and omit the three lines. Detached HEAD: `Branch: (detached)`; no commits: `HEAD: (no commits)`. Keep the `Branch:` label exactly; `spec-crew:takeover` matches on it.
- Omit **Task constraints**, **Gotchas** or **Open questions** when empty.
- **Key files**: only those the next agent needs, not ones read for background. Add line numbers where they save a search.
- **Handover**: pending items only. `blocked` names what it waits on; `needs-user` names the decision.
