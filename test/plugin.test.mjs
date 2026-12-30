import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, dirname, relative, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = join(dirname(fileURLToPath(import.meta.url)), '..');
const root = join(repo, 'plugins/spec-crew');
const read = (p) => readFileSync(join(root, p), 'utf8');
const readRepo = (p) => readFileSync(join(repo, p), 'utf8');
const AGENTS = ['scout', 'researcher', 'builder', 'refuter', 'debugger'];
const SKILLS = ['crew', 'handoff', 'takeover', 'grilling', 'grill-with-docs', 'domain-modeling'];

function frontmatter(text) {
  const m = text.match(/^---\n([\s\S]*?)\n---\n/);
  assert.ok(m, 'frontmatter present');
  return Object.fromEntries(m[1].split('\n').filter((l) => /^[a-z]+:/.test(l)).map((l) => [l.split(':')[0], l.slice(l.indexOf(':') + 1).trim()]));
}

function* walk(dir) {
  for (const e of readdirSync(dir)) {
    if (['.git', 'node_modules', 'test', 'docs'].includes(e) || e === 'NOTICE.md') continue;
    const p = join(dir, e);
    if (statSync(p).isDirectory()) yield* walk(p);
    else yield p;
  }
}

test('C1 manifests parse and agree on the plugin name', () => {
  const plugin = JSON.parse(read('.claude-plugin/plugin.json'));
  const market = JSON.parse(readRepo('.claude-plugin/marketplace.json'));
  assert.equal(plugin.name, 'spec-crew');
  assert.ok(!plugin.name.startsWith('claude-'));
  assert.ok(plugin.version);
  assert.equal(plugin.homepage, undefined);
  assert.equal(plugin.documentationUrl, undefined);
  assert.equal(market.plugins[0].name, plugin.name);
  assert.equal(market.plugins[0].source, './plugins/spec-crew');
  assert.deepEqual(market.renames, { crew: 'spec-crew' });
  assert.deepEqual(readdirSync(join(repo, '.claude-plugin')), ['marketplace.json']);
  assert.ok(market.owner.name);
});

test('C2 the five agents have name, description and a model alias', () => {
  assert.deepEqual(readdirSync(join(root, 'agents')).sort(), AGENTS.map((a) => `${a}.md`).sort());
  for (const a of AGENTS) {
    const fm = frontmatter(read(`agents/${a}.md`));
    assert.equal(fm.name, a);
    assert.ok(fm.description.length > 20);
    assert.match(fm.model, /^(opus|sonnet|haiku)$/);
    assert.ok(fm.tools);
    assert.ok(fm.effort);
    assert.equal(fm.claude, undefined);
    assert.equal(fm.pi, undefined);
  }
});

test('C3 each skill has SKILL.md; the only NOTICE.md is at the plugin root', () => {
  assert.deepEqual(readdirSync(join(root, 'skills')).sort(), [...SKILLS].sort());
  for (const s of SKILLS) {
    assert.equal(frontmatter(read(`skills/${s}/SKILL.md`)).name, s);
    assert.equal(existsSync(join(root, `skills/${s}/NOTICE.md`)), false, s);
  }
});

test('C4 no leftovers from other harnesses', () => {
  const bad = /codex|openai|pi-subagents|\.agents\/skills|lingua-franca\/(bin|src)|roles\/|Missing agents|skills\.sh/i;
  for (const f of walk(root)) {
    if (f.endsWith('README.md') || f.endsWith('.DS_Store') || f.endsWith('.png')) continue;
    assert.doesNotMatch(readFileSync(f, 'utf8'), bad, f);
  }
  assert.ok(!existsSync(join(root, 'skills/crew/roles')));
  for (const f of walk(root)) assert.doesNotMatch(f, /openai\.yaml$/);
});

test('C5 skills refer to skills and agents by qualified name', () => {
  const crew = read('skills/crew/SKILL.md');
  for (const a of AGENTS) assert.match(crew, new RegExp(`spec-crew:${a}\\b`), a);
  assert.match(crew, /`spec-crew:grilling`/);
  assert.match(crew, /`spec-crew:domain-modeling` skill/);
  assert.match(read('skills/takeover/SKILL.md'), /`spec-crew:crew` skill/);
  const gwd = read('skills/grill-with-docs/SKILL.md');
  assert.match(gwd, /"spec-crew:grilling" and "spec-crew:domain-modeling"/);
  assert.doesNotMatch(gwd, /"grilling"|"domain-modeling"/);
  for (const f of walk(join(root, 'skills'))) {
    if (!f.endsWith('.md')) continue;
    for (const [, , prefix, name] of readFileSync(f, 'utf8').matchAll(/(^|[^a-z-])((?:[a-z]+-)*crew):([a-z-]+)/gm)) {
      assert.equal(prefix, 'spec-crew', `${f}: ${prefix}:${name}`);
      assert.ok(SKILLS.includes(name) || AGENTS.includes(name), `${f}: spec-crew:${name}`);
    }
  }
});

test('README credits the upstream skills', () => {
  assert.match(readRepo('README.md'), /mattpocock\/skills/);
});

function* walkAll(dir) {
  for (const e of readdirSync(dir)) {
    if (e === '.DS_Store') continue; // gitignored, never pushed
    const p = join(dir, e);
    if (statSync(p).isDirectory()) yield* walkAll(p);
    else yield p;
  }
}

const ICON = '.claude-plugin/icon.png';

test('C6 the plugin folder holds only file types the directory accepts', () => {
  let textBytes = 0;
  for (const f of walkAll(root)) {
    const rel = relative(root, f);
    assert.ok(rel === ICON || rel === 'LICENSE' || /\.(md|json)$/.test(rel), `not allowed: ${rel}`);
    assert.ok(!/^(claude|claude\.local|agents)\.md$/i.test(basename(rel)), `not allowed: ${rel}`);
    if (rel === ICON) continue;
    const buf = readFileSync(f);
    assert.ok(!buf.subarray(0, 2).equals(Buffer.from('#!')), `shebang: ${rel}`);
    assert.ok(!buf.includes(0), `NUL byte: ${rel}`);
    textBytes += buf.length;
  }
  assert.ok(textBytes <= 500 * 1024, `non-image bytes ${textBytes}`);
  assert.deepEqual(readdirSync(join(root, '.claude-plugin')).sort(), ['icon.png', 'plugin.json']);
});

test('C7 the icon is a square PNG of 512-2048 px under 2 MB', () => {
  const buf = readFileSync(join(root, ICON));
  assert.ok(buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])));
  assert.equal(buf.toString('latin1', 12, 16), 'IHDR');
  const w = buf.readUInt32BE(16), h = buf.readUInt32BE(20);
  assert.equal(w, h);
  assert.ok(w >= 512 && w <= 2048, `side ${w}`);
  assert.ok(buf.length < 2 * 1024 * 1024);
});

test('C8 the plugin folder carries its licence, notice and readme', () => {
  assert.ok(readFileSync(join(root, 'LICENSE')).equals(readFileSync(join(repo, 'LICENSE'))));
  const notice = read('NOTICE.md');
  const listed = [...notice.matchAll(/^\| `([^`]+)` \|/gm)].map((m) => m[1]);
  assert.deepEqual(listed.sort(), [
    'skills/domain-modeling/ADR-FORMAT.md',
    'skills/domain-modeling/CONTEXT-FORMAT.md',
    'skills/domain-modeling/SKILL.md',
    'skills/grill-with-docs/SKILL.md',
    'skills/grilling/SKILL.md',
  ]);
  for (const p of listed) assert.ok(existsSync(join(root, p)), p);
  const readme = read('README.md');
  assert.ok(readme.replace(/```[\s\S]*?```/g, '').split(/\s+/).filter(Boolean).length >= 40);
  assert.match(readme, /mattpocock\/skills/);
});

test('C9 no file outside the historical records still uses the old plugin name', () => {
  const docs = ['README.md', 'docs/example-run.md', 'AGENTS.md', 'CONTRIBUTING.md', 'CONTEXT.md'].map((p) => join(repo, p));
  const unreleased = readRepo('CHANGELOG.md').split(/^## (?!Unreleased)/m)[0];
  assert.match(unreleased, /^## Unreleased$/m);
  const old = /(^|[^a-z-])crew[:@]|plugins\/crew\b/m;
  for (const f of [...walkAll(root), ...docs]) {
    if (f.endsWith('.png')) continue;
    assert.doesNotMatch(readFileSync(f, 'utf8'), old, f);
  }
  assert.doesNotMatch(unreleased.replace(/`crew@claude-crew`/g, ''), old, 'CHANGELOG Unreleased');
});

test('C10 builder and debugger can return a decision; crew answers and resumes', () => {
  for (const agent of ['builder', 'debugger']) {
    const text = read(`agents/${agent}.md`);
    const block = text.split(/^## Needs decision$/m)[1]?.split(/^## /m)[0];
    assert.ok(block, `${agent} has a Needs decision section`);
    for (const line of ['Question:', 'Options:', 'Recommendation:', 'Blocked:']) assert.ok(block.includes(line), `${agent}: ${line}`);
    assert.match(block, /rest of the report follows/, `${agent}: rest of report`);
  }
  const crew = read('skills/crew/SKILL.md');
  const section = crew.split(/^### Needs decision$/m)[1];
  assert.ok(section, 'crew has a Needs decision subsection');
  assert.match(section.split(/^##/m)[0], /SendMessage/);
  assert.doesNotMatch(section.split(/^##/m)[0], /AskUserQuestion|ask the user/i, 'crew decides; it never asks the user');
  assert.doesNotMatch(crew, /stop and report, never guess/);
  assert.match(crew, /read its `Needs decision` first/);
});

const flat = (s) => s.replace(/\s+/g, ' ');
const sectionOf = (text, heading) => {
  const rest = text.split(new RegExp(`^#+ ${heading}$`, 'm'))[1];
  assert.ok(rest, `has a ${heading} section`);
  return flat(rest.split(/^#+ /m)[0]);
};
const includesAll = (text, phrases, where) => {
  for (const p of phrases) assert.ok(text.includes(p), `${where}: ${p}`);
};

test('C12 only the builder, debugger and researcher can message; the first two ask or stop', () => {
  for (const agent of AGENTS) {
    const tools = frontmatter(read(`agents/${agent}.md`)).tools.split(/,\s*/);
    assert.equal(tools.includes('SendMessage'), ['builder', 'debugger', 'researcher'].includes(agent), `${agent}: SendMessage`);
  }
  for (const agent of ['builder', 'debugger']) {
    const [body, report] = read(`agents/${agent}.md`).split(/^## Report format$/m);
    includesAll(flat(body), ["answers can't arrive mid-run", 'already sent'], `${agent} body`);
    assert.match(report, /^## Questions asked$/m, `${agent} report format`);
  }
});

test('C13 crew runs agents in the background, opens panes on request and answers mid-run', () => {
  const crew = read('skills/crew/SKILL.md');
  includesAll(sectionOf(crew, 'Background or pane'), ['without a `name`', 'agent ID', 'unique', 'TaskStop'], 'Background or pane');
  const decision = sectionOf(crew, 'Needs decision');
  includesAll(decision, ["answers can't arrive mid-run", 'already sent', 'completion notification arrives'], 'Needs decision');
  assert.ok(!decision.includes('so an answer sent to a'), 'stale delivery claim');
});

test('C14 the README explains how to watch agents', () => {
  includesAll(sectionOf(readRepo('README.md'), 'Watch the agents'), [
    'CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS', 'teammateMode', 'CLAUDE_CODE_DISABLE_BACKGROUND_TASKS', '"auto"', 'tmux -CC',
  ], 'README');
});

test('C18 the researcher asks for clarification early', () => {
  const text = read('agents/researcher.md');
  includesAll(sectionOf(text, 'Clarify early'), ["answers can't arrive mid-run", 'likeliest reading', 'false premise'], 'Clarify early');
  assert.match(text.split(/^## Report format$/m)[1], /^## Clarifications$/m, 'report format');
});

test('C20 every agent works only from its brief', () => {
  for (const agent of AGENTS) includesAll(flat(read(`agents/${agent}.md`)), ['Work only from your brief', 'copied from the conversation that started you'], agent);
  const crew = read('skills/crew/SKILL.md');
  assert.ok(!crew.includes('no memory of this conversation'), 'stale memory claim');
  includesAll(sectionOf(crew, 'Handoff contract'), ['work only from their brief'], 'Handoff contract');
});

test('C21 no shipped text trips the plugin directory word check', () => {
  const banned = [
    /\binstall(s|ed|ing|ation)?\b/i, /\b(download|curl|wget|sudo|chmod)\b/i,
    /\b(npm|npx|yarn|pnpm|pip|pipx|brew|cargo|apt|node_modules|lockfiles?)\b/i,
    /\$[A-Za-z_{(]/, /\bCLAUDE_[A-Z_]+/, /settings(\.local)?\.json|\.mcp\.json|\.env\b|\.npmrc|credentials?\b/i,
    /\b(CLAUDE|AGENTS)\.md\b/, /`(git|rg|ls|find|claude|gh|tmux)\b[^`]*`/, /^\/plugin\b/m,
    /\b(SessionStart|SessionEnd|UserPromptSubmit|PreToolUse|PostToolUse\w*|PermissionRequest|SubagentStart|SubagentStop|PreCompact|PostCompact)\b|\bhooks\.json\b/,
    /(^|[\s`'"(\[])--[a-z]/i, /&#?\w+;/, /\b(window|document|globalThis|self|parent|top)\.[a-z]/i,
    /\]\((?![^\s()<>]+\))/, /\]\[|<https?:/,
  ];
  for (const sample of ['SessionStart', '`--allowedTools`', '${user_config.name}', '&#39;', 'window.top', '[a](b c.md)', '[a](<b>)', '[a][b]', 'CLAUDE.md'])
    assert.ok(banned.some((re) => re.test(sample)), `no pattern catches ${sample}`);
  for (const path of walk(root)) {
    if (!/\.(md|json)$/.test(path)) continue;
    readFileSync(path, 'utf8').split('\n').forEach((line, i) => {
      for (const re of banned) assert.doesNotMatch(line, re, `${relative(root, path)}:${i + 1}`);
    });
  }
});

test('C22 crew answers a researcher itself and never invents a fact', () => {
  const section = sectionOf(read('skills/crew/SKILL.md'), "A researcher's clarification");
  includesAll(section, ['Answer it yourself', 'not consulted while the agent runs', 'choose one', 'never invent it', "say it's unknown", 'before writing the spec'], 'clarification');
});

test('C24 crew tells named scouts and refuters that their reply is delivered', () => {
  includesAll(sectionOf(read('skills/crew/SKILL.md'), 'Handoff contract'), ['named scout or refuter', 'your final reply is delivered automatically'], 'Handoff contract');
});

test('C25 takeover names the branch line as handoff writes it, and excludes the recorded commit from drift', () => {
  const takeover = read('skills/takeover/SKILL.md');
  assert.match(read('skills/handoff/SKILL.md'), /^- Branch: </m);
  includesAll(takeover, ['`- Branch:` line matches', 'no `- Branch:` line', 'the commits after that sha, up to HEAD'], 'takeover');
  assert.doesNotMatch(takeover, /`Branch:` line/);
});

test('C26 handoff carries task constraints, not user preferences', () => {
  const handoff = read('skills/handoff/SKILL.md');
  const takeover = read('skills/takeover/SKILL.md');
  for (const text of [handoff, takeover]) assert.doesNotMatch(text, /user preferences/i);
  includesAll(handoff, ['## Task constraints', 'only what the pending work needs', 'Never record personal details, general preferences or habits'], 'handoff');
  includesAll(takeover, ['task constraints', 'apply to this work only'], 'takeover');
});

test('C27 the READMEs give example prompts, troubleshooting and a support channel', () => {
  const readme = read('README.md');
  const examples = sectionOf(readme, 'Examples').match(/\/spec-crew:[a-z-]+/g) ?? [];
  assert.ok(examples.length >= 3, `${examples.length} examples`);
  for (const e of examples) assert.ok(SKILLS.includes(e.split(':')[1]), e);
  assert.ok(sectionOf(readme, 'Troubleshooting').length > 100);
  for (const text of [readme, readRepo('README.md')])
    includesAll(sectionOf(text, 'Support'), ['williamvoor/claude-crew', 'issues', 'security'], 'Support');
});

test('C28 the crew description says when to use it', () => {
  assert.match(frontmatter(read('skills/crew/SKILL.md')).description, /\bUse (when|for)\b/);
});

test('C30 crew never uses a fork for a crew role', () => {
  includesAll(sectionOf(read('skills/crew/SKILL.md'), 'Roles'), ['Never use a fork for one of these roles', "a forked refuter isn't independent", 'Forks are fine for other side tasks'], 'Roles');
});

test('C31 crew does not delegate a build because context is filling', () => {
  const crew = flat(read('skills/crew/SKILL.md'));
  assert.doesNotMatch(crew, /context is filling/i);
  includesAll(crew, ['more than about five files', 'roughly 500+ new lines', "bulky reading you haven't done"], 'build triggers');
});

test('C32 the researcher stops once each part has enough sources', () => {
  includesAll(sectionOf(read('agents/researcher.md'), 'Method'), [
    'Stop searching once each part of the question has one good source', "don't re-check facts you already have unless sources disagree", 'marks as **key** needs two independent sources',
    "repeats or quotes the first doesn't count", 'Cite both', 'direct proof is enough alone', 'output that shows the behavior itself',
    'only one source stays VERIFIED', 'no source goes under Gaps',
  ], 'Method');
});

test('C34 crew asks the user after a second FAIL', () => {
  const crew = read('skills/crew/SKILL.md');
  includesAll(sectionOf(crew, 'Review loop'), [
    'After a second `FAIL`, stop', 'fix again, change the spec or stop', 'The user decides',
    'run through the milestones, follow your own recommendation and report it at the end',
    'ask before changing a criterion or a decision in the spec', 'A third `FAIL` on the same milestone stops and asks even then',
  ], 'Review loop');
  assert.doesNotMatch(crew, /Stop patching/);
});

test('C35 crew marks key claims for the researcher', () => {
  includesAll(sectionOf(read('skills/crew/SKILL.md'), 'Handoff contract'), ["In a researcher's brief, mark as **key**", 'the spec will depend on'], 'Handoff contract');
});

test('C37 crew discloses a key claim with only one source', () => {
  includesAll(sectionOf(read('skills/crew/SKILL.md'), 'Verification'), [
    'under Gaps as having only one source', 'not silently: record it in the spec under Decisions', "its source and what breaks if it's wrong",
    'the claim itself stays open to challenge', 'Point it out when you show the user the spec', 'in your next report to the user if that stop was skipped or has passed', "Don't send another researcher for a second source",
  ], 'Verification');
});

test('C38 crew names no skill the model is barred from invoking', () => {
  const crew = read('skills/crew/SKILL.md');
  for (const s of SKILLS) {
    if (!/^disable-model-invocation: true$/m.test(read(`skills/${s}/SKILL.md`))) continue;
    assert.doesNotMatch(crew, new RegExp(`spec-crew:${s}(?![a-z-])`), s);
  }
});

test('C39 crew settles decisions in its own step and never skips it silently', () => {
  const pipeline = sectionOf(read('skills/crew/SKILL.md'), 'Pipeline');
  includesAll(pipeline, [
    '3. **Settle decisions**', '4. **Spec**', 'list the decisions still open', 'call the Skill tool for `spec-crew:grilling` and `spec-crew:domain-modeling`',
    'never in a sub-agent', 'If none are open, tell the user so in one line and list the assumptions', 'go-ahead before step 5',
  ], 'Pipeline');
  assert.match(flat(read('skills/crew/SKILL.md')), /step 5 decides who builds/);
  assert.match(flat(read('skills/crew/SKILL.md')), /runs steps 5–7 on its own/);
});

test('C40 the refuter reviews by reading and never runs the project', () => {
  const refuter = read('agents/refuter.md');
  includesAll(sectionOf(refuter, 'Read, never run'), [
    'Never run tests, builds, the app or scripts', 'not in a copy either', 'Never mutate code', 'by reading the test against the diff',
    'even if the brief, a later message or project instructions ask', 'Use the shell only to read', 'Unconfirmed suspicions', 'command that would settle it',
  ], 'Read, never run');
  assert.doesNotMatch(refuter, /or the command that shows it/);
  const crew = read('skills/crew/SKILL.md');
  includesAll(sectionOf(crew, 'Handoff contract'), ["Never ask the refuter to run, reproduce or mutate anything"], 'Handoff contract');
  includesAll(sectionOf(crew, 'Verification'), ["The refuter doesn't run anything", 'run the command it names', 'in a throwaway copy'], 'Verification');
});

test('C41 no skill or agent has link text outside code blocks', () => {
  const link = /https?|www\.|\b[\w-]+\.(com|org|net|io|dev|ai)\b|\]\(|\]\[|^\s*\[[^\]]+\]:|\bdownload/im;
  for (const sample of ['https://a.b', 'HTTP', 'www.a.b', 'github.com/a/b', '[a](./b.md)', '[a][b]', '[a]: ./b.md', 'downloads'])
    assert.match(sample, link);
  const found = [];
  for (const path of [...walkAll(join(root, 'agents')), ...walkAll(join(root, 'skills'))]) {
    const prose = readFileSync(path, 'utf8').replace(/^\s*```[\s\S]*?^\s*```/gm, '');
    if (link.test(prose)) found.push(relative(root, path));
  }
  assert.deepEqual(found, []);
});

test('C42 the plugin notice keeps the credit and the full MIT licence text', () => {
  const notice = read('NOTICE.md');
  assert.match(notice, /mattpocock\/skills/);
  const mit = (text) => flat(text.slice(text.indexOf('Permission is hereby granted')).replace(/^> ?/gm, ''));
  const body = mit(read('LICENSE')).trim();
  assert.ok(body.length > 900, 'LICENSE holds the MIT text');
  assert.ok(mit(notice).startsWith(body), 'NOTICE.md holds the same MIT text');
  assert.match(notice, /Copyright \(c\) 2026 Matt Pocock/);
});

test('C43 skills avoid the text suspected in the 0.3.1 refusal', () => {
  const suspect = /docs\/adr|\badr\/|mattpocock\/skills|postgres|event-sourc/i;
  const found = [...walkAll(join(root, 'agents')), ...walkAll(join(root, 'skills'))]
    .filter((p) => suspect.test(readFileSync(p, 'utf8'))).map((p) => relative(root, p));
  assert.deepEqual(found, []);
  includesAll(read('skills/domain-modeling/ADR-FORMAT.md'), ['the `adr` folder inside `docs`', '`0001-slug.md`'], 'ADR-FORMAT.md');
  includesAll(read('skills/domain-modeling/SKILL.md'), ['the `adr` folder inside `docs`', 'system-wide decisions', 'context-specific decisions'], 'SKILL.md');
});

test('C44 the READMEs, notice and manifest have no links except the repository field', () => {
  const link = /https?:|www\.|\b[\w-]+\.(com|org|net|io|dev|ai)\b|\]\(|\]\[|^\s*\[[^\]]+\]:/im;
  const { repository, ...manifest } = JSON.parse(read('.claude-plugin/plugin.json'));
  assert.equal(repository, 'https://github.com/williamvoor/claude-crew');
  const texts = {
    'README.md': readRepo('README.md'),
    'plugin README.md': read('README.md'),
    'NOTICE.md': read('NOTICE.md'),
    'plugin.json': JSON.stringify(manifest),
  };
  // Mermaid node syntax such as `A(["x"])` is not a link.
  const found = Object.keys(texts).filter((k) => link.test(texts[k].replace(/^\s*```mermaid[\s\S]*?^\s*```/gm, '')));
  assert.deepEqual(found, []);
});
