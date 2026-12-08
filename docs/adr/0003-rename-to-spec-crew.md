---
status: accepted
---

# Name the plugin `spec-crew`

Supersedes the plugin name `crew` in ADR 0001.

The Claude plugin directory refused `crew`, because it matches the display name of `0xmmo/crew`, another organization's plugin. The directory blocks a name that another organization already uses, and no reviewer can override that. A `displayName` would not help, because the clash was on `name`. Once a plugin is published its name can't change, so it had to change before the first submission.

The plugin is now `spec-crew`, which names what sets it apart: a written spec at the centre of the crew. The repo and the marketplace keep the name `claude-crew`. The skill `crew` keeps its name too, so the entry point is `/spec-crew:crew`. The plugin folder is `plugins/spec-crew/`.

## Consequences

- Every qualified name is `spec-crew:<x>`. Test C9 fails if a `crew:` or `crew@` reference is left in shipped files or user docs.
- `marketplace.json` maps `crew` to `spec-crew` in `renames`, so existing `crew@claude-crew` installs should carry over. That is unverified; if one doesn't, the user reinstalls.
- ADR 0001 and `docs/specs/plugin-subfolder.md` keep the old name as historical records.
