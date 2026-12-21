import { converter, filterDeficiencyDeuter, filterDeficiencyProt, filterDeficiencyTrit } from 'culori';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolveTokens } from '../build/resolve.mjs';
import { checkContrast } from '../build/contrast.mjs';

const root = new URL('../tokens', import.meta.url).pathname.replace(/^\/(\w:)/, '$1');

test('real tokens pass every documented contrast pair in both themes', () => {
  const pairs = JSON.parse(readFileSync(`${root}/contrast-pairs.json`, 'utf8'));
  assert.deepEqual(checkContrast(resolveTokens(root), pairs), []);
});

test('categorical solids pass as text on surface in both themes', () => {
  const pairs = JSON.parse(readFileSync(`${root}/contrast-pairs.json`, 'utf8'));
  const names = ['category-olive', 'category-burgundy', 'category-blue', 'category-plum', 'category-teal'];
  for (const n of names) assert.ok(pairs.some((p) => p.fg === n && p.bg === 'surface' && p.min === 4.5), `pair for ${n}`);
  assert.deepEqual(checkContrast(resolveTokens(root), pairs.filter((p) => names.includes(p.fg))), []);
});

test('categorical solids stay apart in both themes, also for colour-blind users', () => {
  const oklab = converter('oklab');
  const distance = (a, b) => { const [x, y] = [oklab(a), oklab(b)]; return 100 * Math.hypot(x.l - y.l, x.a - y.a, x.b - y.b); };
  const views = { normal: [(c) => c, 15], deutan: [filterDeficiencyDeuter(1), 8], protan: [filterDeficiencyProt(1), 8], tritan: [filterDeficiencyTrit(1), 6] };
  const solids = resolveTokens('tokens').tokens.filter((t) => /^category-[a-z]+$/.test(t.name));
  assert.ok(solids.length >= 4);
  for (const theme of ['light', 'dark']) for (const [view, [see, min]] of Object.entries(views)) solids.forEach((a, i) => solids.slice(0, i).forEach((b) => {
    const d = distance(see(a.value[theme]), see(b.value[theme]));
    assert.ok(d >= min, `${b.name} and ${a.name} are ${d.toFixed(1)} apart in ${theme} (${view}), need ${min}`);
  }));
});

test('links and focus stay apart from every status colour in both themes', () => {
  const oklab = converter('oklab');
  const distance = (a, b) => { const [x, y] = [oklab(a), oklab(b)]; return 100 * Math.hypot(x.l - y.l, x.a - y.a, x.b - y.b); };
  const v = Object.fromEntries(resolveTokens(root).tokens.map((t) => [t.name, t.value]));
  const status = ['danger', 'warning', 'success', 'info'].flatMap((s) => [s, `${s}-text`]);
  for (const theme of ['light', 'dark']) for (const own of ['accent-text', 'focus-ring']) for (const s of status) {
    const d = distance(v[own][theme], v[s][theme]);
    assert.ok(d >= 15, `${own} and ${s} are ${d.toFixed(1)} apart in ${theme}, need 15`);
  }
});

test('every status fill has text that passes on it', () => {
  const pairs = JSON.parse(readFileSync(`${root}/contrast-pairs.json`, 'utf8'));
  for (const s of ['danger', 'warning', 'success', 'info']) assert.ok(pairs.some((p) => p.fg === `on-${s}` && p.bg === s && p.min === 4.5), `pair on-${s} on ${s}`);
});

test('the semantic layer has the state, overlay and status-tint colours components need', () => {
  const v = Object.fromEntries(resolveTokens(root).tokens.map((t) => [t.name, t.value]));
  const needed = ['accent-pressed', 'control-hover', 'control-pressed', 'input-bg', 'input-border-hover', 'border-invalid',
    'danger-hover', 'danger-pressed', 'disabled-bg', 'disabled-border', 'scrim', 'surface-inverse', 'text-inverse',
    'danger-tint', 'warning-tint', 'success-tint', 'info-tint', 'scrollbar-thumb', 'scrollbar-thumb-hover', 'chart-grid', 'chart-axis'];
  for (const n of needed) for (const th of ['light', 'dark']) assert.ok(v[n]?.[th], `${n} in ${th}`);
});

test('state colours carry readable text and visible edges', () => {
  const pairs = JSON.parse(readFileSync(`${root}/contrast-pairs.json`, 'utf8'));
  const has = (fg, bg, min) => assert.ok(pairs.some((p) => p.fg === fg && p.bg === bg && p.min === min), `${fg} on ${bg} at ${min}`);
  has('on-accent', 'accent-pressed', 4.5);
  for (const bg of ['danger-hover', 'danger-pressed']) has('on-danger', bg, 4.5);
  for (const bg of ['control-hover', 'control-pressed', 'input-bg']) has('text', bg, 4.5);
  has('text-inverse', 'surface-inverse', 4.5);
  for (const s of ['danger', 'warning', 'success', 'info']) { has(`${s}-text`, `${s}-tint`, 4.5); has('text', `${s}-tint`, 4.5); }
  for (const bg of ['surface-raised', 'input-bg']) { has('border-invalid', bg, 3); has('focus-ring', bg, 3); has('border-strong', bg, 3); }
});

// Category colours cannot clear status colours by 15 and stay usable (searched 2026-12-15), so they are kept apart
// by use: never text, always a mark with a label. This floor only stops them from moving closer than today.
test('category colours come no closer to a status colour than they are today (4.7)', () => {
  const oklab = converter('oklab');
  const distance = (a, b) => { const [x, y] = [oklab(a), oklab(b)]; return 100 * Math.hypot(x.l - y.l, x.a - y.a, x.b - y.b); };
  const v = Object.fromEntries(resolveTokens(root).tokens.map((t) => [t.name, t.value]));
  const cats = Object.keys(v).filter((n) => /^category-[a-z]+$/.test(n));
  const status = ['danger', 'warning', 'success', 'info'].flatMap((s) => [s, `${s}-text`]);
  const close = [];
  for (const theme of ['light', 'dark']) for (const c of cats) for (const s of status) {
    const d = distance(v[c][theme], v[s][theme]);
    if (d < 4.7) close.push(`${c} ~ ${s} ${theme} ${d.toFixed(1)}`);
  }
  assert.deepEqual(close, []);
});

test('the reference CSS never colours text with a category colour', () => {
  const css = readFileSync(new URL('../packages/web/src/reope.css', import.meta.url), 'utf8');
  const textUses = css.split(/[;{}]/).filter((d) => /^\s*(color|-webkit-text-fill-color)\s*:/.test(d) && /--cat\b|--reope-category-/.test(d));
  assert.deepEqual(textUses.map((d) => d.trim()), []);
});

const tokenValues = () => Object.fromEntries(resolveTokens(root).tokens.map((t) => [t.name, t.value]));
const oklabDistance = (a, b) => { const oklab = converter('oklab'); const [x, y] = [oklab(a), oklab(b)]; return 100 * Math.hypot(x.l - y.l, x.a - y.a, x.b - y.b); };

test('disabled-bg differs from control-hover in both themes', () => {
  const v = tokenValues();
  for (const th of ['light', 'dark']) {
    const d = oklabDistance(v['disabled-bg'][th], v['control-hover'][th]);
    assert.ok(d >= 2, `disabled-bg and control-hover are ${d.toFixed(1)} apart in ${th}, need 2`);
  }
});

test('tooltips have one colour pair', () => {
  const v = tokenValues();
  for (const n of ['tooltip-bg', 'tooltip-text']) for (const th of ['light', 'dark']) assert.ok(v[n]?.[th], `${n} in ${th}`);
  const pairs = JSON.parse(readFileSync(`${root}/contrast-pairs.json`, 'utf8'));
  assert.ok(pairs.some((p) => p.fg === 'tooltip-text' && p.bg === 'tooltip-bg' && p.min === 4.5), 'pair tooltip-text on tooltip-bg');
  const readme = readFileSync(new URL('../docs/artifact/README.md', import.meta.url), 'utf8');
  for (const line of readme.split(/\n|(?<=\.) /).filter((l) => /tooltip/i.test(l)))
    assert.doesNotMatch(line, /`(surface-raised|surface-inverse|text-inverse|surface|text)`/, line);
  assert.match(readme, /`tooltip-bg`/);
});

test('category solids share one lightness band per theme', () => {
  const oklch = converter('oklch');
  const v = tokenValues();
  const ls = Object.keys(v).filter((n) => /^category-[a-z]+$/.test(n)).map((n) => [n, oklch(v[n].dark).l]);
  const spread = Math.max(...ls.map((x) => x[1])) - Math.min(...ls.map((x) => x[1]));
  assert.ok(spread <= 0.12, `dark category L spread ${spread.toFixed(3)}: ${ls.map(([n, l]) => `${n} ${l.toFixed(3)}`).join(', ')}`);
});

test('brand olive is not the first category in dark', () => {
  const first = resolveTokens(root).tokens.find((t) => /^category-[a-z]+$/.test(t.name));
  assert.notEqual(first.name, 'category-olive');
  // The Dokk comp draws its largest series in the first category, not in olive (R26-F28).
  const dokk = readFileSync(new URL('../review/comps/dokk-admin.html', import.meta.url), 'utf8');
  const series = [...dokk.matchAll(/\['[\d.]+', '(\w+)', \[([\d, ]+)\]\]/g)].map((m) => [m[1], m[2].split(',').reduce((a, b) => a + Number(b), 0)]);
  assert.ok(series.length >= 3, 'chart series found');
  assert.notEqual(series.sort((a, b) => b[1] - a[1])[0][0], 'olive');
});

test('text-subtle is a dimmer tier than text-muted that still passes AA where it is used', async () => {
  const { wcagContrast } = await import('culori');
  const v = Object.fromEntries(resolveTokens(root).tokens.map((t) => [t.name, t.value]));
  assert.ok(v['text-subtle'], 'a text-subtle token');
  const pairs = JSON.parse(readFileSync(`${root}/contrast-pairs.json`, 'utf8')).filter((p) => p.fg === 'text-subtle');
  for (const bg of ['surface', 'surface-raised', 'input-bg', 'selection', 'control-hover']) assert.ok(pairs.some((p) => p.bg === bg && p.min === 4.5), `pair on ${bg}`);
  assert.deepEqual(checkContrast(resolveTokens(root), pairs), []);
  for (const theme of ['light', 'dark']) {
    const on = (n) => wcagContrast(v[n][theme], v.surface[theme]);
    assert.ok(on('text-muted') > on('text-subtle') && on('text-subtle') > on('text-disabled'), `${theme}: muted > subtle > disabled`);
  }
});
