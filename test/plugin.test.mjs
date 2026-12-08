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
  const market = JSON.parse(readRepo('.claude-plugin/marketplace.json'));
  assert.equal(plugin.name, 'spec-crew');
  assert.ok(!plugin.name.startsWith('claude-'));
  assert.ok(plugin.version);
  assert.equal(plugin.documentationUrl, 'https://github.com/williamvoor/claude-crew#readme');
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
    if (f.endsWith('README.md') || f.endsWith('.DS_Store') || f.endsWith('.png')) continue;
    assert.doesNotMatch(readFileSync(f, 'utf8'), bad, f);
  }
  assert.ok(!existsSync(join(root, 'skills/crew/roles')));
  for (const f of walk(root)) assert.doesNotMatch(f, /openai\.yaml$/);
});

test('C5 skills refer to skills and agents by qualified name', () => {
  const crew = read('skills/crew/SKILL.md');
  for (const a of AGENTS) assert.match(crew, new RegExp(`spec-crew:${a}\\b`), a);
  assert.match(crew, /`spec-crew:grill-with-docs` skill/);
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
