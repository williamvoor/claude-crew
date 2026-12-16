# spec-crew

A Claude Code plugin that runs non-trivial code changes through a small crew of sub-agents around a written spec. The main session orchestrates: it questions you on the decisions first, writes them down as a spec and ADRs, and stops for your approval before anything is built.

It hands each job to the cheapest model that can do it well: `spec-crew:scout` (Haiku) finds the code, `spec-crew:researcher` (Sonnet) establishes the facts, `spec-crew:builder` (Opus) implements the spec, `spec-crew:refuter` (Sonnet) tries to break it, and `spec-crew:debugger` (Opus) root-causes bugs that survive two fixes.

## Skills

- `/spec-crew:crew` runs the pipeline.
- `/spec-crew:grilling`, `/spec-crew:grill-with-docs` and `/spec-crew:domain-modeling` sharpen a plan, its terms and its decisions.
- `/spec-crew:handoff` and `/spec-crew:takeover` let a fresh session continue the work instead of compacting.

For setup, an example run and how it works, see the [full README](https://github.com/williamvoor/claude-crew#readme).

## Examples

Build a change from a spec you approve:

```
/spec-crew:crew implement rate limiting on the upload endpoint
```

Settle a design before any code is written:

```
/spec-crew:grilling should we split billing into its own service?
```

Save the state of a long session, then continue in a fresh one:

```
/spec-crew:handoff
/spec-crew:takeover
```

## Troubleshooting

- **Nothing is being built.** `crew` waits for you to approve the spec. Reply with a go-ahead or with changes.
- **`takeover` finds no handoff.** Run it in the same repository where `handoff` wrote its file; it looks in the `.handoff` folder at the root.
- **A split pane opens with no agent in it.** Tell `crew`, and it starts that agent in the background.

## Support

Report problems and ask questions in [GitHub issues](https://github.com/williamvoor/claude-crew/issues). For a security problem, open an issue that asks for a private contact, and leave the details out of it.

## Credits

The grilling, grill-with-docs and domain-modeling skills are derived from [mattpocock/skills](https://github.com/mattpocock/skills) (MIT); see `NOTICE.md`.
