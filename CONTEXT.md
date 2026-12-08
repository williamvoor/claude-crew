# claude-crew

A Claude Code plugin: a multi-agent pipeline (`crew`) plus related skills.

## Language

**Plugin**:
The installable unit (`spec-crew`): skills and agent files together, namespaced by the plugin name.
_Avoid_: package, extension

**Skill**:
A folder under `plugins/spec-crew/skills/` holding a `SKILL.md` and its reference files.
_Avoid_: command

**Agent**:
A Claude Code sub-agent file under `plugins/spec-crew/agents/` (scout, researcher, builder, refuter, debugger), started as `spec-crew:<name>`.
_Avoid_: role, persona
