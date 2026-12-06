# Example run

A condensed `/crew:crew` session on a real project (names changed). The app had one hard-coded colour palette, and the user wanted each project to pick its own theme.

Numbers are the sub-agents' own usage reports. The orchestrator's tokens are not included.

| Step | Agent | Tokens | Tool calls | Time |
|---|---|---:|---:|---:|
| 1. Locate | `crew:scout` (haiku) | 74,428 | 23 | 1m 29s |
| 2. Facts | `crew:researcher` (sonnet) | 131,015 | 46 | 3m 31s |
| 4. Build | `crew:builder` (opus) | 152,482 | 60 | 17m 44s |
| 5. Refute | `crew:refuter` (sonnet) | 115,519 | 28 | 3m 35s |
| | **Total** | **473,444** | **157** | |

```
> /crew:crew make the theme configurable. The current palette is just one of
> the colour themes I have.
```

## 1. Locate

The brief named the goal and asked for locations only: `file:line` plus one line of context, no file contents. The scout's report began:

> Project config is `workspaces.toml` (a list of `[[workspace]]` entries). `GET /workspaces` returns only name, description, status and URL. No theme field, no theme files, and no `theme` reference anywhere in the agent, server or datasets.
>
> *Scope: searched agent, client, server and datasets; excluded vendored code. Stopped: budget (about 18 searches, hits saturated).*

## 2. Grill, then facts

The spec depended on choices only the user could make, so the orchestrator ran `grill-with-docs` in the main session: what to call a theme, which file format, where the files live. It gave a recommendation with each question. The user answered "I trust your decisions. Research if not 100% clear", so a researcher checked how deploys find data directories, how Settings writes config, which contrast checks exist and when charts re-read colours.

Every fact came back tagged `VERIFIED` (with `file:line`) or `UNVERIFIED`. One of them changed the design: the working tree held uncommitted palette work that the feature had to build on, not overwrite.

## 3. Spec

The orchestrator wrote a spec with 20 criteria, each naming its test, and recorded the decision in an ADR. It said:

> The change spans the agent, the server, the client and deploy, well over ten files, so I'm handing it to the builder.

## 4. Build

The builder got the spec path, the approved decisions and the state of the tree: uncommitted work to keep, the user's dev server to leave running, nothing to commit.

While it worked, the user asked for a couple of end-to-end tests. The orchestrator relayed that to the running builder as a message.

## 5. Refute

The refuter got the spec and the working-tree diff, not the builder's summary:

> **PASS-WITH-NOTES.** No BLOCKER. All 20 criteria have a test that asserts them.
>
> **[MAJOR]** The theme dropdown goes stale after "Reload the agent". The list is fetched only when Settings first opens, and Settings is mounted once and then hidden and shown. *Fix direction: refetch after reload; add a test where the list changes between mount and reload.*
>
> **[MINOR]** A failed themes request is shown as "unknown theme" on every row.
>
> **[MINOR]** The tie-break rule in the spec is untested: swapping the two directions would pass every test.
>
> **[MINOR]** The test's list of colour pairs is imported from the code under test.
>
> **[MINOR]** When the agent is down the change is kept, but the spec says "write the old entries back".

## 6. Triage and integrate

Four findings were real defects. The orchestrator sent them to the same builder, which was still running, as one fix round, each with a test. The fifth (agent down keeps the change) mirrors how deleting a project already behaves, so it was kept and not changed.

The fixes were mechanical and tested, so there was no second review. The orchestrator then reran every suite itself on the final tree: agent 1950, server 453, client 540 plus 5 end-to-end tests, and the build. All passed.

The same session then repeated the pipeline for a follow-up feature, with a second researcher, builder and refuter (413,195 more tokens across 3 more agents).
