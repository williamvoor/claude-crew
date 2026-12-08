---
status: accepted
---

# Keep the plugin in `plugins/spec-crew/`, apart from the development files

The Claude plugin directory scans only the plugin folder: the folder holding `.claude-plugin/plugin.json`. For organizations that aren't Verified, it accepts only Markdown, text, JSON, YAML and images there. It refuses `CLAUDE.md`, `AGENTS.md`, package manifests such as `package.json`, and code such as `test/*.mjs`. With the plugin at the repo root, the repo's own development files made the submission fail.

The plugin therefore lives in `plugins/spec-crew/`, and it is submitted with Plugin path `plugins/spec-crew`. The marketplace manifest stays at the root with `source: ./plugins/spec-crew`, so `spec-crew@claude-crew` installs as before. Development files (`package.json`, `test/`, `docs/`, `.claude/`, `AGENTS.md`, `CONTEXT.md`) stay at the root and never ship.

## Consequences

- Only Markdown, JSON, `LICENSE` and the icon go in `plugins/spec-crew/`. Test C6 enforces this.
- `LICENSE` is duplicated: GitHub reads the root copy, and the directory requires one in the plugin folder. Test C8 keeps the two identical. `NOTICE.md` moved into the plugin folder so the MIT credit ships with the plugin.
- The full README stays at the root. `plugins/spec-crew/README.md` is a short one for the directory listing.
