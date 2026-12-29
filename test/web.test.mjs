// @reopecom/design: the built reope.css, the ToolMaker aliases and the tokens module.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { build } from '../build/build.mjs';

const root = new URL('..', import.meta.url).pathname.replace(/^\/(\w:)/, '$1');
const web = mkdtempSync(join(tmpdir(), 'reope-web-'));
const out = mkdtempSync(join(tmpdir(), 'reope-tokens-'));
build({ tokensDir: join(root, 'tokens'), outDir: out, webOutDir: web });
const dist = (f) => readFileSync(join(web, f), 'utf8');
const css = dist('reope.css');
const src = readFileSync(join(root, 'packages/web/src/reope.css'), 'utf8');
// Innermost rules only: [selector, declarations]. At-rule preludes (media queries) are never a selector here.
const rules = (text) => [...text.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => [m[1].replace(/\/\*[\s\S]*?\*\//g, '').trim(), m[2]]);
const rootValue = (name) => css.match(new RegExp(`--reope-${name}: ([^;]+);`))?.[1];
const block = (text, start) => {
  let depth = 0;
  for (let i = text.indexOf('{', start); i < text.length; i++) {
    if (text[i] === '{') depth++;
    if (text[i] === '}' && --depth === 0) return text.slice(start, i + 1);
  }
  throw new Error('unbalanced');
};

test('reope.css has no URL outside the package', () => {
  // Licence texts (.txt) ship verbatim and name their home page; nothing loads them.
  const files = readdirSync(web, { recursive: true }).filter((f) => /\.(css|js|ts|svg|json|html)$/.test(f));
  assert.ok(readdirSync(web, { recursive: true }).some((f) => f.endsWith('LICENSE-lucide.txt')), 'icon licence ships');
  assert.ok(files.length >= 1, files.join(', '));
  // The SVG namespace is a name, not a fetch.
  for (const f of files) assert.doesNotMatch(dist(f).replaceAll('http://www.w3.org/2000/svg', ''), /https?:\/\//, f);
  const urls = [...css.matchAll(/url\(["']?([^"')]+)/g)].map((m) => m[1]);
  assert.ok(urls.length > 0);
  for (const u of urls) if (!u.startsWith('data:')) assert.ok(existsSync(join(web, u)), `${u} ships beside reope.css`);
  for (const f of ['Inter-Regular.woff2', 'Inter-SemiBold.woff2', 'IBMPlexMono-Regular.woff2']) assert.match(css, new RegExp(`url\\("fonts/${f}"\\)`), f);
});

test('prefers_dark_without_attribute', () => {
  const at = css.indexOf('@media (prefers-color-scheme: dark)');
  assert.ok(at > 0);
  const media = block(css, at);
  assert.match(media, /^@media \(prefers-color-scheme: dark\) \{\s*:root:not\(\[data-theme\]\) \{/);
  assert.ok(!media.includes('[data-theme="light"]'), 'data-theme="light" sits outside the media block, so it wins over the OS');
  assert.match(css.replace(media, ''), /\[data-theme="light"\] \{/);
  assert.match(media, /--reope-surface: #100f0e;/);
});

test('no raw px outside the allow list', () => {
  // Allowed: 0, 1px borders, 2px marks, tokens, and rules marked /* px: reason */ (R21-F18).
  const bad = [];
  for (const [sel, decls] of rules(src)) {
    if (decls.includes('/* px:')) continue;
    for (const [px] of decls.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/-?\d*\.?\d+px/g)) if (!['1px', '2px', '-1px', '-2px'].includes(px)) bad.push(`${sel}: ${px}`);
  }
  assert.deepEqual(bad, []);
});

test('row icon buttons are at least 24 by 24', () => {
  const [, decls] = rules(src).find(([sel]) => sel === 'td button.icon') ?? [];
  assert.ok(decls, 'a td button.icon rule');
  for (const prop of ['width', 'height']) {
    const v = decls.match(new RegExp(`(?:^|[;\\s])${prop}:\\s*([^;]+)`))?.[1].trim();
    const px = parseFloat(v.startsWith('var(') ? rootValue(v.match(/--reope-([\w-]+)/)[1]) : v);
    assert.ok(px >= 24, `${prop} ${v} = ${px}`);
  }
});

test('inline messages sit on their tint', () => {
  for (const s of ['danger', 'warning', 'success', 'info']) {
    const own = rules(src).filter(([sel]) => sel.split(',').some((x) => x.trim() === `.message.${s}`));
    assert.ok(own.some(([, d]) => d.includes(`var(--reope-${s}-tint)`)), `.message.${s} uses --reope-${s}-tint`);
  }
});

test('every icon the comps, components and previews name ships in reope.css', () => {
  const names = new Set();
  const scan = (dir, re) => { try { for (const f of readdirSync(join(root, dir), { recursive: true })) if (re.test(f)) for (const m of readFileSync(join(root, dir, f), 'utf8').matchAll(/(?:data-i|icon)[=:]\s*["']([a-z0-9-]+)["']/g)) names.add(m[1]); } catch { /* folder not there yet */ } };
  scan('review/comps', /\.html$/);
  scan('packages/web/src/preact', /\.tsx?$/);
  scan('packages/web/previews', /\.(html|tsx?)$/);
  assert.ok(names.size > 10, [...names].join(' '));
  for (const n of names) assert.match(css, new RegExp(`\\[data-i="${n}"\\] \\{ --src: url\\("data:image/svg\\+xml,`), n);
});

// Task 3: ToolMaker's old names and the tokens module.
const ALIASES = { bg: 'surface', surface: 'surface-raised', 'surface-alt': 'surface', text: 'text', 'text-dim': 'text-muted', border: 'border',
  accent: 'accent', 'accent-hover': 'accent-hover', 'accent-soft': 'selection', 'accent-text': 'accent-text', 'on-accent': 'on-accent',
  error: 'danger-text', warning: 'warning-text', success: 'success-text', 'code-bg': 'surface', 'code-text': 'text', font: 'font-sans' };
const aliasRule = () => rules(css).find(([, d]) => /--bg:/.test(d)) ?? [];

test('every old ToolMaker name is aliased', () => {
  const [, decls] = aliasRule();
  assert.ok(decls, 'an alias block');
  assert.equal(Object.keys(ALIASES).length, 17);
  for (const [old, now] of Object.entries(ALIASES)) assert.match(decls, new RegExp(`(^|\\s)--${old}: var\\(--reope-${now}\\);`), old);
});

test('tool_override_after_reope_css_wins', () => {
  const [, decls] = aliasRule();
  assert.doesNotMatch(decls, /!important/);
  assert.ok(css.lastIndexOf('--bg:') > css.lastIndexOf('--reope-surface:'), 'aliases come after the tokens');
});

// Tokens in the layer would let one broad app rule undo the dark theme.
test('only_the_look_is_in_the_layer', () => {
  const layer = css.indexOf('@layer reope {');
  assert.ok(layer > css.lastIndexOf('--reope-surface:') && layer > css.lastIndexOf('@font-face'), 'fonts and tokens come before it');
  assert.match(css.slice(layer), /\n\}\n\/\* ToolMaker's old variable names/, 'it closes before the aliases');
});

test('aliases_follow_nested_theme', () => {
  const [sel] = aliasRule();
  assert.equal(sel, ':root, [data-theme], [data-density]');
});

test('tokens.js exports both themes', async () => {
  const { tokens } = await import(`file:///${join(web, 'tokens.js').replace(/\\/g, '/')}`);
  assert.equal(tokens.light.surface, '#f4f4f2');
  assert.equal(tokens.dark.surface, '#100f0e');
  assert.equal(tokens.compact.controlHeight, '24px');
  assert.equal(tokens.scale.fontWeightSemibold, 600);
  const dts = dist('tokens.d.ts');
  assert.match(dts, /export declare const tokens: \{/);
  assert.match(dts, /readonly surface: "#f4f4f2";/);
  assert.match(dts, /export type ReopeTheme = 'light' \| 'dark';/);
  assert.equal(dist('tokens.ts'), readFileSync(join(out, 'tokens.ts'), 'utf8'));
});

// Task 4: shared accessibility and layout fixes (R26).
const comps = readdirSync(join(root, 'review/comps')).filter((f) => f.endsWith('.html')).map((f) => [f, readFileSync(join(root, 'review/comps', f), 'utf8')]);
const forced = block(src, src.indexOf('@media (forced-colors: active)'));

test('progress_label_is_status', () => {
  let n = 0;
  for (const [f, html] of comps) for (const [, id] of html.matchAll(/<progress[^>]*aria-labelledby="([^"]+)"/g)) {
    n++;
    assert.match(html, new RegExp(`<[^>]*\\bid="${id}"[^>]*\\brole="status"|<[^>]*\\brole="status"[^>]*\\bid="${id}"`), `${f}: #${id} is announced`);
  }
  assert.ok(n >= 2);
});

test('number_field_capped', () => {
  assert.match(src, /input:is\([^)]*\[inputmode="numeric"\][^)]*\)[^{]*\{[^}]*max-width:\s*calc\(8ch/);
});

test('dialog_has_dark_border', () => {
  const [, decls] = rules(src).find(([sel]) => sel.split(',').map((s) => s.trim()).includes('.dialog')) ?? [];
  assert.match(decls, /border:\s*1px solid var\(--reope-border(-strong)?\)/, 'the edge shows against the scrim in dark');
});

test('clipped_cells_reachable_by_focus', () => {
  const rule = rules(src).find(([sel]) => /td\.clip:focus-within/.test(sel));
  assert.ok(rule, 'a td.clip:focus-within rule');
  assert.match(rule[1], /white-space:\s*normal/);
});

test('forced_colors_rules_cover_marks', () => {
  for (const s of ['.said', 'progress', '[aria-invalid', '--hc-fill']) assert.ok(forced.includes(s), s);
  assert.match(forced, /\.said[^{]*\{[^}]*CanvasText/, 'the chat bubble keeps an edge');
});

test('nothing in reope.css is italic', () => {
  assert.doesNotMatch(src, /italic|oblique/);
});

test('status tags use their text colour on their tint, which contrast-pairs.json checks', () => {
  for (const s of ['danger', 'warning', 'success', 'info']) {
    const own = rules(src).filter(([sel]) => sel.split(',').some((x) => x.trim() === `.tag.${s}`));
    assert.ok(own.some(([, d]) => d.includes(`color: var(--reope-${s}-text)`) && d.includes(`var(--reope-${s}-tint)`)), `.tag.${s}`);
  }
});

test('the icons the Dokk pilot names ship, at Lucide stroke 2', () => {
  for (const n of ['copy', 'lock', 'pencil', 'external-link', 'shield', 'check', 'plug', 'users', 'download', 'chevron-up', 'chevron-down',
    'chevrons-up-down', 'circle-alert', 'triangle-alert', 'info']) {
    const rule = css.match(new RegExp(`\\[data-i="${n}"\\] \\{ --src: url\\("([^"]+)"\\)`))?.[1];
    assert.ok(rule, n);
    assert.match(decodeURIComponent(rule), /stroke-width="2"/, n);
  }
});

// GitHub Packages drops peerDependenciesMeta, so an optional peer installs anyway, and web-view-core brings react with it.
// The /revit entry's extra packages are documented prerequisites (packages/webview/README.md), not peers.
test('the package has no optional peers, which GitHub Packages would install', () => {
  const pkg = JSON.parse(readFileSync(join(root, 'packages/web/package.json'), 'utf8'));
  assert.deepEqual(Object.keys(pkg.peerDependencies), ['preact']);
  assert.equal(pkg.peerDependenciesMeta, undefined);
  assert.equal(pkg.dependencies, undefined);
  assert.match(readFileSync(join(root, 'packages/webview/README.md'), 'utf8'), /npm install @reopecom\/design @reopecom\/web-view-core @preact\/signals events/);
});
