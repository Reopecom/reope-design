// Plan 5 Task 3: the reope-design Claude Code plugin. Its skills are installed into other repositories, so they can link
// only inside the plugin or to this repository on GitHub, and every API name they teach must exist in the packages.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname, resolve, relative, isAbsolute } from 'node:path';
import { resolveTokens } from '../build/resolve.mjs';
import { toCSharpName } from '../build/names.mjs';

const root = new URL('..', import.meta.url).pathname.replace(/^\/(\w:)/, '$1');
const plugin = join(root, 'plugin');
const REPO = /^https:\/\/github\.com\/Reopecom\/reope-design\/(?:blob|tree)\/main\/([^#]*)(?:#(.*))?$/;
const read = (f) => readFileSync(f, 'utf8');
const files = (dir, ext) =>
  existsSync(dir) ? readdirSync(dir, { recursive: true }).filter((f) => ext.test(f)).map((f) => join(dir, f)) : [];
// The skills, and the snippet that repos without the plugin paste into AGENTS.md or CLAUDE.md.
const docs = () => [...files(plugin, /\.md$/), join(root, 'docs/agents-snippet.md')];

const fences = /^[ \t]*```(\w*)\r?\n([\s\S]*?)^[ \t]*```/gm;
// A markdown fence (the AGENTS.md snippet) is prose: read the code inside it.
const code = (md) => [
  ...[...md.matchAll(fences)].flatMap((m) => (/^(markdown|md)$/.test(m[1]) ? code(m[2]) : [{ lang: m[1], text: m[2] }])),
  ...[...md.replace(fences, '').matchAll(/`([^`\n]+)`/g)].map((m) => ({ lang: 'inline', text: m[1] })),
];

// --- What the packages really export --------------------------------------------------------------------------------
const csharp = [
  ...files(join(root, 'packages/wpf/Reope.Design.Wpf'), /^[^\\/]+\.(cs|xaml)$|Styles[\\/].*\.xaml$/),
  ...readdirSync(join(root, 'packages/webview'), { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .flatMap((d) => files(join(root, 'packages/webview', d.name, 'csharp'), /^[^\\/]+\.cs$/)),
].map(read);
const all = (re, texts) => new Set(texts.flatMap((t) => [...t.matchAll(re)].map((m) => m[1])));
const types = all(/public\s+(?:(?:static|sealed|abstract|partial)\s+)*(?:class|enum|struct|interface)\s+(\w+)/g, csharp);
const members = all(/public\s+(?:(?:static|readonly|override|virtual|const|event|sealed|new)\s+)*[\w<>[\],.?]+\s+(\w+)\s*(?:[({=;]|=>)/g, csharp);
for (const body of all(/public\s+enum\s+\w+\s*\{([^}]*)\}/g, csharp)) for (const m of body.split(',')) members.add(m.trim());
const namespaces = all(/namespace\s+([\w.]+)/g, csharp);

const semantic = resolveTokens(join(root, 'tokens')).tokens.filter((t) => t.layer !== 'primitive');
// Resource keys: ReopeResources adds a colour token as Reope.<Name>Brush and a number as Reope.<Name>; the rest are literals.
const resourceKeys = all(/"(Reope\.[\w.]+)"/g, csharp);
for (const t of semantic) {
  if (t.type === 'color') resourceKeys.add(`Reope.${toCSharpName(t.name)}Brush`);
  if (t.type === 'dimension' || t.type === 'number') resourceKeys.add(`Reope.${toCSharpName(t.name)}`);
}

const webExports = (file) =>
  new Set([...read(join(root, 'packages/web/src', file)).matchAll(/export\s*\{([^}]*)\}/g)]
    .flatMap((m) => m[1].split(',')).map((s) => s.replace(/^\s*type\s+/, '').trim()).filter(Boolean));
const modules = { '@reopecom/design/preact': webExports('preact/index.ts'), '@reopecom/design/revit': webExports('revit/index.ts') };
const components = new Set([...modules['@reopecom/design/preact'], ...modules['@reopecom/design/revit']]);
const cssVars = all(/(--[\w-]+)\s*:/g, ['reope.css', 'toolmaker-aliases.css'].map((f) => read(join(root, 'packages/web/src', f))));
for (const t of semantic) cssVars.add(`--reope-${t.name}`);

// Packages outside this repository that the skills may name. The test cannot check their API.
const external = new Set(['Reope.ToolboxUI', 'Reope.Revit.Sdk', 'Reope.Revit.Templates']);

function unknownNames(md) {
  const bad = new Set();
  for (const { lang, text: raw } of code(md)) {
    // A pattern such as Reope.<Name>Brush or --reope-… names no single API.
    const text = raw.replace(/[\w.-]*(?:<[A-Za-z]\w*>|…)[\w.-]*/g, '');
    for (const chain of text.match(/\b[A-Za-z_]\w*(?:\.[A-Za-z_]\w*)*/g) ?? []) {
      if (chain.startsWith('Reope.')) {
        if (!resourceKeys.has(chain) && !namespaces.has(chain) && !external.has(chain)) bad.add(chain);
        continue;
      }
      const parts = chain.split('.');
      parts.forEach((p, i) => {
        if (p.includes('Reope') && !types.has(p) && !members.has(p)) bad.add(p);
        if (types.has(p) && i + 1 < parts.length && !members.has(parts[i + 1])) bad.add(`${p}.${parts[i + 1]}`);
      });
    }
    for (const [, names, mod] of text.matchAll(/import\s*\{([^}]*)\}\s*from\s*['"](@reopecom\/design[^'"]*)['"]/g))
      for (const n of names.split(',').map((s) => s.replace(/^\s*type\s+/, '').trim()).filter(Boolean))
        if (!modules[mod]?.has(n)) bad.add(`${mod}: ${n}`);
    if (/^(tsx|jsx)$/.test(lang)) for (const [, tag] of text.matchAll(/<([A-Z]\w*)/g)) if (!components.has(tag)) bad.add(`<${tag}>`);
    if (/^(xml|xaml)$/.test(lang)) for (const [, tag] of text.matchAll(/<r:(\w+)/g)) if (!types.has(tag)) bad.add(`<r:${tag}>`);
    for (const [, v] of text.matchAll(/var\(\s*(--[\w-]+)/g)) if (!cssVars.has(v)) bad.add(v);
    if (lang === 'inline' && /^--[a-z][\w-]*$/.test(text) && !cssVars.has(text)) bad.add(text);
  }
  return [...bad].sort();
}

test('skill_names_only_exported_api', () => {
  // The checker itself: a real recipe passes, the removed chrome call and a made-up component fail.
  assert.deepEqual(unknownNames('`window.ApplyReopeTheme(ReopeDensity.Compact)` and `{DynamicResource Reope.TextMutedBrush}`'), []);
  assert.deepEqual(unknownNames('`ReopeWindowChrome.ApplyReopeChrome()`'), ['ApplyReopeChrome', 'ReopeWindowChrome']);
  assert.deepEqual(unknownNames('```tsx\n<Toast />\n```'), ['<Toast>']);
  assert.deepEqual(unknownNames('`Reope.<Name>Brush` and `var(--reope-…)` but `var(--reope-surfce)`'), ['--reope-surfce']);
  for (const f of docs()) {
    assert.ok(existsSync(f), `${relative(root, f)} is missing`);
    assert.deepEqual(unknownNames(read(f)), [], `${relative(root, f)} names API the packages do not export`);
  }
});

// GitHub's heading anchors: lower case, punctuation dropped, spaces to hyphens.
const slug = (h) => h.trim().toLowerCase().replace(/[^\p{L}\p{N} _-]/gu, '').replace(/ /g, '-');
const anchors = (md) => new Set([...md.replace(fences, '').matchAll(/^#{1,6}\s+(.+)$/gm)].map((m) => slug(m[1])));

test('skill_links_resolve', () => {
  const links = docs().flatMap((f) => [...read(f).replace(fences, '').matchAll(/\]\(([^)\s]+)\)/g)].map((m) => [f, m[1]]));
  assert.ok(links.length > 0, 'the skills link to the manual');
  for (const [from, href] of links) {
    const where = `${relative(root, from)}: ${href}`;
    const repo = href.match(REPO);
    let target, anchor;
    if (repo) [target, anchor] = [join(root, decodeURIComponent(repo[1])), repo[2]];
    else if (href.startsWith('#')) [target, anchor] = [from, href.slice(1)];
    else {
      assert.ok(!/^[a-z]+:/i.test(href), `${where}: link to this repository on GitHub (main), so the test can check it`);
      // An installed plugin has only its own files: a relative link must stay inside plugin/.
      [target, anchor] = [resolve(dirname(from), href.split('#')[0]), href.split('#')[1]];
      const inside = relative(plugin, target);
      assert.ok(from.startsWith(plugin) && !inside.startsWith('..') && !isAbsolute(inside), `${where}: a relative link leaves the plugin`);
    }
    assert.ok(existsSync(target), `${where}: ${relative(root, target)} does not exist`);
    if (anchor && target.endsWith('.md')) assert.ok(anchors(read(target)).has(anchor), `${where}: no heading #${anchor}`);
  }
});

test('plugin_json_is_valid', () => {
  const json = JSON.parse(read(join(plugin, '.claude-plugin/plugin.json')));
  assert.equal(json.name, 'reope-design');
  assert.match(json.version, /^\d+\.\d+\.\d+(-[\w.]+)?$/);
  assert.ok(typeof json.description === 'string' && json.description.length > 20, 'description');
  assert.ok(typeof json.author?.name === 'string', 'author.name');
  const skills = readdirSync(join(plugin, 'skills'), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort();
  assert.deepEqual(skills, ['reope-design', 'reope-writing']);
  for (const s of skills) {
    const front = read(join(plugin, 'skills', s, 'SKILL.md')).match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
    assert.match(front, new RegExp(`^name: ${s}$`, 'm'), `${s}: name in front matter`);
    assert.match(front, /^description: \S.{40,}$/m, `${s}: description in front matter`);
  }
});
