import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, existsSync, readdirSync, writeFileSync, cpSync, copyFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join, basename } from 'node:path';
import { tmpdir } from 'node:os';
import { build as vite } from 'vite';
import { build, designFiles } from '../build/build.mjs';
import { resolveTokens } from '../build/resolve.mjs';
import { toCSharpName, toCamel } from '../build/names.mjs';

const root = new URL('..', import.meta.url).pathname.replace(/^\/(\w:)/, '$1');
const out = mkdtempSync(join(tmpdir(), 'reope-design-'));
build({ tokensDir: join(root, 'tokens'), outDir: out });
const hasDotnet = spawnSync('dotnet', ['--version']).status === 0;
const read = (f) => readFileSync(join(out, f), 'utf8');
const semantic = resolveTokens(join(root, 'tokens')).tokens.filter((t) => t.layer !== 'primitive');

test('writes the four outputs', () => {
  for (const f of ['reope-tokens.css', 'tokens.ts', 'ReopeTokens.g.cs', 'artifact/tokens.json']) assert.ok(existsSync(join(out, f)), f);
});

test('the three TTF files are copied to fonts/ for the WPF package', () => {
  assert.deepEqual(readdirSync(join(out, 'fonts')).sort(), ['IBMPlexMono-Regular.ttf', 'IBMPlexSans-Regular.ttf', 'IBMPlexSans-SemiBold.ttf']);
});

test('css has light, dark and prefers-color-scheme blocks with every semantic token', () => {
  const css = read('reope-tokens.css');
  assert.match(css, /:root, \[data-theme="light"\] \{/);
  assert.match(css, /\[data-theme="dark"\] \{/);
  assert.match(css, /@media \(prefers-color-scheme: dark\) \{\s*:root:not\(\[data-theme\]\) \{/);
  for (const t of semantic) assert.ok(css.includes(`--reope-${t.name}:`), t.name);
  assert.ok(!css.includes('--reope-olive-light-1:'), 'primitives stay out of css');
});

test('every semantic colour is a WPF Color in both C# theme classes', () => {
  const cs = read('ReopeTokens.g.cs');
  const [light, dark] = [cs.indexOf('class Light'), cs.indexOf('class Dark')];
  assert.ok(light > 0 && dark > light);
  const argb = (hex) => { const h = hex.slice(1); const a = h.length === 8 ? h.slice(6) : 'ff'; return `Color.FromArgb(0x${a.toUpperCase()}, 0x${h.slice(0, 2).toUpperCase()}, 0x${h.slice(2, 4).toUpperCase()}, 0x${h.slice(4, 6).toUpperCase()})`; };
  for (const t of semantic.filter((t) => t.type === 'color')) {
    const n = toCSharpName(t.name);
    assert.ok(cs.slice(light, dark).includes(`Color ${n} = ${argb(t.value.light)};`), `light ${n}`);
    assert.ok(cs.slice(dark).includes(`Color ${n} = ${argb(t.value.dark)};`), `dark ${n}`);
  }
});

test('no output references the network', () => {
  for (const f of ['reope-tokens.css', 'tokens.ts', 'ReopeTokens.g.cs', 'artifact/tokens.json']) assert.ok(!/https?:\/\//.test(read(f)), f);
});

test('artifact tokens use the list shape with legal names and hex colours', () => {
  const a = JSON.parse(read('artifact/tokens.json'));
  assert.deepEqual(a.color.themes.map((t) => t.id), ['light', 'dark']);
  const names = [...a.color.tokens, ...a.spacing.tokens, ...a.radius.tokens].map((t) => t.name);
  for (const n of names) assert.match(n, /^[A-Za-z0-9][A-Za-z0-9_.-]{0,63}$/);
  assert.equal(new Set(names).size, names.length);
  for (const t of a.color.tokens) for (const v of Object.values(t.value)) assert.match(v, /^#[0-9a-f]{6}([0-9a-f]{2})?$/);
  assert.ok(a.color.tokens.find((t) => t.name === 'brand-olive'), 'palette primitives included');
  assert.ok(a.type.families.sans);
});

test('artifact tokens list the bundled web fonts, shadows and row heights', () => {
  const a = JSON.parse(read('artifact/tokens.json'));
  assert.deepEqual(a.type.fonts.map((f) => `${f.family} ${f.weight} ${f.file}`), [
    'IBM Plex Sans 400 fonts/IBMPlexSans-Regular.woff2',
    'IBM Plex Sans 600 fonts/IBMPlexSans-SemiBold.woff2',
    'IBM Plex Mono 400 fonts/IBMPlexMono-Regular.woff2',
  ]);
  const bundled = readdirSync(join(root, 'fonts'), { recursive: true }).map((p) => basename(p));
  for (const f of a.type.fonts) assert.ok(bundled.includes(basename(f.file)), f.file);
  assert.deepEqual(a.shadow.tokens.map((t) => t.name), ['shadow-card', 'shadow-popover']);
  assert.ok(a.size.tokens.find((t) => t.name === 'row-height-compact'));
});

test('build fails on a contrast failure', () => {
  const bad = join(root, 'test/fixtures/bad-contrast');
  assert.throws(() => build({ tokensDir: bad, outDir: mkdtempSync(join(tmpdir(), 'rd-')) }), /text.*surface.*light/s);
});

test('design manual output lists brand colours without prefix', () => {
  const m = JSON.parse(read('design-manual/color.json'));
  const v = Object.fromEntries(m.color.tokens.map((t) => [t.name, t.value.light]));
  assert.equal(v.olive, '#8b7d3b');
  assert.equal(v.burgundy, '#7d2a3e');
  assert.equal(v['ink-muted'], '#666666');
  assert.ok(!m.color.tokens.some((t) => t.name.startsWith('brand-')));
  for (const t of m.color.tokens) assert.ok(t.usage, t.name);
});

test('design manual output has a single light theme', () => {
  const m = JSON.parse(read('design-manual/color.json'));
  assert.deepEqual(m.color.themes, [{ id: 'light', name: 'Light' }]);
});

test('C# scales have WPF types: double for sizes, TimeSpan, int, font names without CSS generics', () => {
  const cs = read('ReopeTokens.g.cs');
  assert.match(cs, /public const double Space2 = 8;/);
  assert.match(cs, /public const double TextSizeMd = 13;/);
  assert.match(cs, /public static readonly TimeSpan DurationFast = TimeSpan\.FromMilliseconds\(150\);/);
  assert.match(cs, /public const int ZIndexDialog = 30;/);
  assert.match(cs, /public const string FontSans = "IBM Plex Sans, Segoe UI";/);
  assert.match(cs, /EasingStandard = \(0\.2, 0, 0, 1\);/);
  assert.match(cs, /ShadowCard = \(0, 1, 3, Color\.FromArgb\(0x12, 0x00, 0x00, 0x00\)\);/);
  assert.doesNotMatch(cs, /= "\d+(px|ms)"/, 'no CSS strings left');
});

test('density is a token mode: comfortable by default, compact on data-density', () => {
  const css = read('reope-tokens.css');
  const block = (sel) => css.slice(css.indexOf(sel), css.indexOf('}', css.indexOf(sel)));
  const comfy = block(':root, [data-density="comfortable"] {');
  const compact = block('[data-density="compact"] {');
  const both = { 'control-height': ['28px', '24px'], 'row-height': ['30px', '26px'], 'bar-height': ['44px', '36px'], 'card-padding': ['12px', '10px'], 'card-padding-top': ['10px', '8px'], 'card-gap': ['12px', '8px'], 'pane-padding': ['12px', '8px'], 'card-radius': ['8px', '6px'], 'figure-size': ['24px', '20px'], 'figure-gap': ['24px', '16px'] };
  for (const [n, [c, k]] of Object.entries(both)) {
    assert.ok(comfy.includes(`--reope-${n}: ${c};`), `comfortable ${n}`);
    assert.ok(compact.includes(`--reope-${n}: ${k};`), `compact ${n}`);
  }
  assert.ok(!css.includes('--reope-control-height-compact'), 'old suffixed names are gone');
  const cs = read('ReopeTokens.g.cs');
  assert.match(cs.slice(cs.indexOf('class Compact')), /public const double ControlHeight = 24;/);
});

test('the C# file compiles for WPF at C# 7.3 (net48 language level)', { skip: !hasDotnet && 'dotnet not found', timeout: 180000 }, () => {
  const dir = mkdtempSync(join(tmpdir(), 'reope-cs-'));
  writeFileSync(join(dir, 'Check.csproj'), '<Project Sdk="Microsoft.NET.Sdk"><PropertyGroup><TargetFramework>net10.0-windows</TargetFramework><UseWPF>true</UseWPF><LangVersion>7.3</LangVersion><ImplicitUsings>disable</ImplicitUsings><Nullable>disable</Nullable><TreatWarningsAsErrors>true</TreatWarningsAsErrors><NoWarn>CS8981</NoWarn></PropertyGroup></Project>');
  writeFileSync(join(dir, 'ReopeTokens.g.cs'), read('ReopeTokens.g.cs'));
  const r = spawnSync('dotnet', ['build', dir, '-nologo', '-v', 'q'], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
});

test('semantic colours never hold a literal value, so a brand swap only touches primitives', () => {
  const walk = (node, path, out) => {
    if (node && typeof node === 'object' && '$value' in node) { if (node.$type === 'color') out.push([path.join('-'), node.$value]); return out; }
    for (const [k, v] of Object.entries(node ?? {})) if (!k.startsWith('$')) walk(v, [...path, k], out);
    return out;
  };
  const dir = join(root, 'tokens/semantic');
  for (const f of readdirSync(dir)) for (const [n, v] of walk(JSON.parse(readFileSync(join(dir, f), 'utf8')), [], []))
    for (const th of ['light', 'dark']) assert.match(v[th], /^\{[^}]+\}$/, `${n} ${th}`);
});

test('a second brand builds from its own brand file, passes contrast, and changes accent and ground', () => {
  const dir = mkdtempSync(join(tmpdir(), 'reope-brand-'));
  cpSync(join(root, 'tokens'), dir, { recursive: true });
  copyFileSync(join(root, 'test/fixtures/brand-b/brand.json'), join(dir, 'primitive/brand.json'));
  const outB = mkdtempSync(join(tmpdir(), 'reope-brand-out-'));
  build({ tokensDir: dir, outDir: outB });
  const val = (css, n) => css.match(new RegExp(`--reope-${n}: ([^;]+);`))[1];
  const a = read('reope-tokens.css'), b = readFileSync(join(outB, 'reope-tokens.css'), 'utf8');
  for (const n of ['accent', 'accent-pressed', 'surface', 'text']) assert.notEqual(val(b, n), val(a, n), n);
  assert.equal(val(b, 'danger'), val(a, 'danger'), 'status colours are shared');
});

test('scales include focus ring, z-index and easing', () => {
  const css = read('reope-tokens.css');
  for (const n of ['focus-ring-width', 'focus-ring-offset', 'z-index-menu', 'z-index-dialog', 'z-index-tooltip', 'easing-standard', 'easing-enter', 'easing-exit'])
    assert.match(css, new RegExp(`--reope-${n}: `), n);
});

test('the page brand book lists every semantic token with its CSS, C# and TS names', () => {
  const md = read('artifact/README.md');
  assert.ok(!md.includes('<!-- token-names -->'), 'marker replaced');
  assert.ok(md.includes('## Principles'), 'brand book text kept');
  for (const t of semantic) {
    const row = md.split('\n').find((l) => l.startsWith(`| \`--reope-${t.name}\` |`));
    assert.ok(row, t.name);
    assert.ok(row.includes(`\`${toCSharpName(t.name)}\``) && row.includes(`\`${toCamel(t.name)}\``), `${t.name} names`);
  }
  assert.ok(!md.includes('--reope-neutral-light-1`'), 'primitives stay out of the table');
});

const manualDir = join(root, 'docs/manual');
const manual = () => readdirSync(manualDir).filter((f) => f.endsWith('.md')).map((f) => [f, readFileSync(join(manualDir, f), 'utf8')]);
const section = (md, heading) => {
  const at = md.indexOf(`\n${heading}\n`);
  if (at < 0) return '';
  const level = heading.match(/^#+/)[0];
  const next = md.slice(at + heading.length + 2).search(new RegExp(`^#{1,${level.length}} `, 'm'));
  return next < 0 ? md.slice(at) : md.slice(at, at + heading.length + 2 + next);
};

test('every section of spec 6.7, and First run and help, is a heading in the page, and no heading repeats', () => {
  const md = read('artifact/README.md');
  const h2 = md.split('\n').filter((l) => l.startsWith('## '));
  for (const s of ['Principles', 'Foundations', 'Icons', 'Components', 'Revit patterns', 'Layout templates', 'Content', 'Help and documentation',
    'Data visualisation', 'Accessibility', 'Bend rules', 'Brand swap', 'Versioning and migration', 'Adoption guide', 'Working with Impeccable', 'First run and help'])
    assert.ok(h2.includes(`## ${s}`), s);
  assert.deepEqual(h2.filter((h, i) => h2.indexOf(h) !== i), [], 'repeated headings');
});

test('the manual names only real tokens', () => {
  const tokens = resolveTokens(join(root, 'tokens')).tokens.map((t) => t.name);
  const names = new Set(tokens), families = new Set(tokens.map((n) => n.split('-')[0])), cs = new Set(tokens.map(toCSharpName));
  const found = manual();
  assert.ok(found.length, 'manual sections found');
  for (const [f, md] of found) {
    for (const [, n] of md.matchAll(/--reope-([a-z0-9]+(?:-[a-z0-9]+)*)/g)) assert.ok(names.has(n), `${f}: --reope-${n}`);
    for (const [, n] of md.matchAll(/\bReope\.([A-Z][A-Za-z0-9]*)Brush\b/g)) assert.ok(cs.has(n), `${f}: Reope.${n}Brush`);
    // A bare name with a token family's first part, such as `text-muted`. Single words are left out: `title` and `icon` are props too.
    for (const [, n] of md.matchAll(/`([a-z][a-z0-9]*(?:-[a-z0-9]+)+)`/g)) if (families.has(n.split('-')[0])) assert.ok(names.has(n), `${f}: ${n}`);
  }
});

test('product and company names are spelled as in content/names.json', () => {
  const { company, products } = JSON.parse(readFileSync(join(root, 'content/names.json'), 'utf8'));
  const found = manual();
  assert.ok(found.length, 'manual sections found');
  for (const [f, md] of found) {
    const prose = md.replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]*`/g, '').replace(/\]\([^)]*\)/g, ']');
    for (const name of [...company, ...products])
      for (const [m] of prose.matchAll(new RegExp(`\\b${name}\\b`, 'gi'))) assert.equal(m, name, `${f}: ${m}`);
  }
});

test('the content section has the units, numbers and dates rule, marked for the owner', () => {
  const s = section(read('artifact/README.md'), '### Units, numbers and dates');
  assert.ok(s, 'heading');
  for (const t of ['10 770', 'decimal', '10 mm', '12 Dec', '12 Dec 2026', '14:02', 'To be confirmed by the owner']) assert.ok(s.toLowerCase().includes(t.toLowerCase()), t);
});

test('the Help rule opens the help drawer, not a second window', () => {
  const line = read('artifact/README.md').split('\n').find((l) => l.includes('Help button'));
  assert.match(line, /F1/);
  assert.match(line, /drawer/);
});

test('the WPF package holds no hex colour, font name or px value outside the generated file', () => {
  const dir = join(root, 'packages/wpf/Reope.Design.Wpf');
  const files = readdirSync(dir, { recursive: true }).filter((f) => /\.(cs|xaml)$/.test(f) && !/(^|[\\/])(bin|obj)[\\/]/.test(f) && basename(f) !== 'ReopeTokens.g.cs');
  assert.ok(files.length, 'package sources found');
  for (const f of files) assert.doesNotMatch(readFileSync(join(dir, f), 'utf8'), /#[0-9a-fA-F]{6}\b|FromArgb|FromRgb|"IBM Plex/, f);
});

test('the WPF package packs for both targets', { skip: !hasDotnet }, () => {
  build({ tokensDir: join(root, 'tokens'), outDir: join(root, 'dist') });
  const nuget = mkdtempSync(join(tmpdir(), 'reope-nuget-'));
  const run = spawnSync('dotnet', ['pack', join(root, 'packages/wpf/Reope.Design.Wpf'), '-o', nuget], { encoding: 'utf8' });
  assert.equal(run.status, 0, run.stdout);
  const pkg = join(nuget, 'Reope.Design.Wpf.1.0.0-preview.1.nupkg');
  assert.ok(existsSync(pkg), readdirSync(nuget).join(', '));
  // A nupkg is a zip, and a zip stores its file names uncompressed.
  const zip = readFileSync(pkg).toString('latin1');
  for (const f of ['lib/net48/Reope.Design.Wpf.dll', 'lib/net8.0-windows7.0/Reope.Design.Wpf.dll', 'README.md', 'licenses/IBM-Plex-OFL.txt']) assert.ok(zip.includes(f), f);
});

test('every text size has a line height', () => {
  const css = read('reope-tokens.css'), tsOut = read('tokens.ts'), cs = read('ReopeTokens.g.cs');
  const sizes = semantic.filter((t) => t.name.startsWith('text-size-')).map((t) => t.name.slice('text-size-'.length));
  assert.ok(sizes.length >= 7);
  for (const s of sizes) {
    assert.match(css, new RegExp(`--reope-line-height-${s}: \\d+px;`), `css ${s}`);
    assert.ok(tsOut.includes(`${toCamel(`line-height-${s}`)}: "`), `ts ${s}`);
    assert.match(cs, new RegExp(`public const double ${toCSharpName(`line-height-${s}`)} = \\d+;`), `C# ${s}`);
  }
});

test('font weights reach every output', () => {
  assert.match(read('reope-tokens.css'), /--reope-font-weight-regular: 400;/);
  assert.match(read('reope-tokens.css'), /--reope-font-weight-semibold: 600;/);
  assert.match(read('tokens.ts'), /fontWeightSemibold: 600,/);
  assert.match(read('ReopeTokens.g.cs'), /public const int FontWeightSemibold = 600;/);
});

// Plan 5, Task 2: component previews for the artifact, and a cover that renders outside it (R21-F27).
const exported = [...readFileSync(join(root, 'packages/web/src/preact/index.ts'), 'utf8').matchAll(/^export \{([^}]*)\}/gm)]
  .flatMap((m) => m[1].split(',')).map((s) => s.trim()).filter((s) => s && !s.startsWith('type '));
const artifactOut = mkdtempSync(join(tmpdir(), 'reope-artifact-'));
const webOut = mkdtempSync(join(tmpdir(), 'reope-web-'));
await vite({ configFile: join(root, 'packages/web/vite.config.mjs'), build: { outDir: webOut }, logLevel: 'silent' });
build({ tokensDir: join(root, 'tokens'), outDir: artifactOut, webOutDir: webOut, previewsDir: join(root, 'packages/web/previews') });
const preview = (n) => readFileSync(join(artifactOut, 'artifact/components', n, 'preview.html'), 'utf8');

test('every_preact_component_has_an_artifact_preview', () => {
  assert.ok(exported.length >= 15, exported.join(', '));
  for (const n of exported) {
    assert.ok(existsSync(join(artifactOut, 'artifact/components', n, 'preview.html')), n);
    assert.ok(preview(n).includes(`ReopePreviews.show('${n}')`), `${n} shows itself`);
  }
});

test('previews_are_self_contained', () => {
  for (const n of exported) {
    const page = preview(n);
    assert.doesNotMatch(page, /\s(?:href|src)\s*=\s*(?!["']?(?:data:|#))/i, `${n}: a relative href or src`);
    assert.doesNotMatch(page, /url\(\s*(?!["']?data:)/, `${n}: a url() outside data:`);
    assert.match(page, /@font-face[^}]*url\("data:font\/woff2;base64,/, `${n}: fonts inlined`);
    assert.match(page, /ReopePreviews/, `${n}: script inlined`);
  }
});

test('cover_renders_without_artifact_runtime', () => {
  const cover = readFileSync(join(root, 'docs/artifact/cover.html'), 'utf8');
  const tokens = resolveTokens(join(root, 'tokens')).tokens;
  const uses = [...cover.matchAll(/var\(\s*--([\w-]+)\s*(?:,\s*([^)]*))?\)/g)];
  assert.ok(uses.length, 'cover uses tokens');
  // The fallback is the token's light value, so the cover looks the same outside the artifact.
  for (const [, name, fallback] of uses) {
    const t = tokens.find((t) => t.name === name);
    assert.ok(t, `--${name} is a token`);
    assert.equal(fallback?.trim(), String(typeof t.value === 'object' ? t.value.light : t.value), `--${name} fallback`);
  }
});

// Plan 5, Task 4: DESIGN.md and its Impeccable sidecar come from the tokens.
test('design_md_matches_generated', () => {
  for (const [f, text] of Object.entries(designFiles(resolveTokens(join(root, 'tokens')))))
    assert.equal(readFileSync(join(root, f), 'utf8'), text, `${f} differs from a fresh build: run npm run build, never edit it`);
});

test('design_json_lists_every_semantic_colour', () => {
  const { colorMeta } = JSON.parse(readFileSync(join(root, '.impeccable/design.json'), 'utf8')).extensions;
  const md = readFileSync(join(root, 'DESIGN.md'), 'utf8');
  for (const t of semantic.filter((t) => t.type === 'color')) {
    for (const [key, value] of [[t.name, t.value.light], [`${t.name}-dark`, t.value.dark]]) {
      assert.ok(colorMeta[key], `colorMeta ${key}`);
      assert.ok(md.includes(`\n  ${key}: "${value}"\n`), `DESIGN.md colors ${key}`);
    }
  }
});
