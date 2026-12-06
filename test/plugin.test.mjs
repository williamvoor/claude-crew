import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');
const AGENTS = ['scout', 'researcher', 'builder', 'refuter', 'debugger'];
const SKILLS = ['crew', 'crew-handoff', 'crew-takeover', 'grilling', 'grill-with-docs', 'domain-modeling'];
const DERIVED = ['grilling', 'grill-with-docs', 'domain-modeling'];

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
  const market = JSON.parse(read('.claude-plugin/marketplace.json'));
  assert.equal(plugin.name, 'crew');
  assert.ok(!plugin.name.startsWith('claude-'));
  assert.ok(plugin.version);
  assert.equal(market.plugins[0].name, plugin.name);
  assert.equal(market.plugins[0].source, './');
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

test('C3 each skill has SKILL.md; derived skills carry NOTICE.md', () => {
  assert.deepEqual(readdirSync(join(root, 'skills')).sort(), [...SKILLS].sort());
  for (const s of SKILLS) {
    assert.equal(frontmatter(read(`skills/${s}/SKILL.md`)).name, s);
    assert.equal(existsSync(join(root, `skills/${s}/NOTICE.md`)), DERIVED.includes(s), s);
  }
});

test('C4 no leftovers from other harnesses', () => {
  const bad = /codex|openai|pi-subagents|\.agents\/skills|lingua-franca\/(bin|src)|roles\/|Missing agents|skills\.sh/i;
  for (const f of walk(root)) {
    if (f.endsWith('README.md') || f.endsWith('.DS_Store')) continue;
    assert.doesNotMatch(readFileSync(f, 'utf8'), bad, f);
  }
  assert.ok(!existsSync(join(root, 'skills/crew/roles')));
  for (const f of walk(root)) assert.doesNotMatch(f, /openai\.yaml$/);
});

test('C5 skills refer to skills and agents by qualified name', () => {
  const crew = read('skills/crew/SKILL.md');
  for (const a of AGENTS) assert.match(crew, new RegExp(`crew:${a}\\b`), a);
  assert.match(crew, /`crew:grill-with-docs` skill/);
  assert.match(crew, /`crew:domain-modeling` skill/);
  assert.match(read('skills/crew-takeover/SKILL.md'), /`crew:crew` skill/);
  const gwd = read('skills/grill-with-docs/SKILL.md');
  assert.match(gwd, /"crew:grilling" and "crew:domain-modeling"/);
  assert.doesNotMatch(gwd, /"grilling"|"domain-modeling"/);
  for (const f of walk(join(root, 'skills'))) {
    if (!f.endsWith('.md')) continue;
    for (const [, name] of readFileSync(f, 'utf8').matchAll(/\bcrew:([a-z-]+)/g)) {
      assert.ok(SKILLS.includes(name) || AGENTS.includes(name), `${f}: crew:${name}`);
    }
  }
});

test('README credits the upstream skills', () => {
  assert.match(read('README.md'), /mattpocock\/skills/);
});
