// Rules the reference CSS and the review comps must keep, because ToolMaker and tool authors copy them.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const dir = new URL('../review/comps/', import.meta.url);
const css = readFileSync(new URL('../packages/web/src/reope.css', import.meta.url), 'utf8');
const pages = readdirSync(dir).filter((f) => f.endsWith('.html')).map((f) => [f, readFileSync(new URL(f, dir), 'utf8')]);

test('a selected row shows a checked box, not only a tint', () => {
  let rows = 0;
  for (const [f, html] of pages) for (const row of html.match(/<tr class="selected"[\s\S]*?<\/tr>/g) ?? []) {
    rows++;
    assert.match(row, /<input type="checkbox"[^>]*\bchecked\b/, `${f}: ${row.slice(0, 60)}`);
  }
  assert.ok(rows > 0, 'at least one comp shows a selected row');
});

test('a table with row check boxes says how many are selected', () => {
  for (const [f, html] of pages) if (/<tr class="selected"/.test(html)) assert.match(html, /\b\d+ selected\b/, f);
});

test('high-contrast rules never turn off forced colours on rows or cells, which hold controls', () => {
  const block = css.slice(css.indexOf('@media (forced-colors: active)'));
  for (const rule of block.match(/[^{}]+\{[^}]*forced-color-adjust:\s*none[^}]*\}/g) ?? [])
    assert.doesNotMatch(rule.split('{')[0], /\b(tr|td|th|tbody|table)\b/, rule.trim());
});

test('title bars use the small logo, which has strokes thick enough below 48 px', () => {
  for (const [f, html] of pages) {
    assert.doesNotMatch(html, /<img[^>]*reope-logo\.png/, `${f} uses the full-size logo in a bar`);
    if (/class="bar"/.test(html)) assert.match(html, /class="logo" role="img" aria-label="Reope"/, f);
  }
  assert.match(css, /\.logo\s*\{[^}]*mask[^}]*reope-logo-small\.png/);
});

test('every title bar ends in the 2 px brand line, the one fixed place for brand colour', () => {
  for (const sel of ['.bar', '.caption']) {
    const rule = css.match(new RegExp(`^\\${sel} \\{[^}]*\\}`, 'm'))?.[0] ?? '';
    assert.match(rule, /border-bottom:\s*2px solid var\(--reope-title-bar-line\)/, sel);
  }
});

// F3: the states every tool needs, drawn once so tool authors copy them.
const states = readFileSync(new URL('states.html', dir), 'utf8');
const section = (id) => states.match(new RegExp(`<article[^>]*id="${id}"[\\s\\S]*?</article>`))?.[0] ?? '';

test('a running task shows real progress and a way to cancel it', () => {
  const s = section('running');
  assert.match(s, /<progress[^>]*\bvalue="\d+"[^>]*\bmax="\d+"/);
  assert.match(s, /<progress[^>]*aria-labelledby="[^"]+"/);
  assert.match(s, /<button[^>]*>(Cancel|Stop)[^<]*<\/button>/);
  assert.match(s, /\d+ of \d+/, 'says how far it got in words');
});

test('a failed run marks the field, says how to fix it, and repeats it in the footer', () => {
  const s = section('failed');
  const input = s.match(/<input[^>]*aria-invalid="true"[^>]*>/)?.[0] ?? '';
  const id = input.match(/aria-describedby="([^"]+)"/)?.[1];
  assert.ok(id, 'invalid field points at its message');
  assert.match(s, new RegExp(`id="${id}"[^>]*>[^<]*\\w`), 'the message exists and has text');
  assert.match(s, /<footer>[\s\S]*class="message danger"[\s\S]*role="alert"|<footer>[\s\S]*role="alert"[\s\S]*class="message danger"/);
});

test('a delete asks first, names what goes, and the danger button says what it does', () => {
  const s = section('confirm');
  assert.match(s, /role="alertdialog"[^>]*aria-labelledby="[^"]+"[^>]*aria-describedby="[^"]+"/);
  const danger = s.match(/<button class="danger"[^>]*>([^<]+)</)?.[1] ?? '';
  assert.match(danger, /^Delete \w/, 'verb plus object, never OK or Yes');
  assert.match(s, /<button[^>]*autofocus[^>]*>Cancel</, 'Cancel takes focus, so Enter does not delete');
  assert.match(s, /can't undo|cannot be undone/i);
});

test('the reference CSS styles progress and danger buttons from tokens', () => {
  assert.match(css, /progress[^{]*\{[^}]*var\(--reope-progress-track\)/);
  assert.match(css, /::-webkit-progress-value[^{]*\{[^}]*var\(--reope-progress-fill\)/);
  assert.match(css, /button\.danger \{[^}]*var\(--reope-danger\)[^}]*var\(--reope-on-danger\)/);
});

// Critique 2026-12-15 (28/40) P1s.
const pane = readFileSync(new URL('toolmaker-panel.html', dir), 'utf8');

test('F1: the main button does the fix the user asked for, not a re-run', () => {
  const primary = pane.match(/<button class="primary"[^>]*>([^<]+)</)?.[1] ?? '';
  assert.match(primary, /^Set (all )?\d+ ratings?\b/, primary);
  assert.doesNotMatch(pane, /<li><button[^>]*>Set the missing ratings/, 'the fix is not also hidden in Next steps');
});

test('F2: selected rows get actions that name the selection', () => {
  for (const [f, html] of pages) {
    const n = (html.match(/<tr class="selected"/g) ?? []).length;
    if (!n) continue;
    const bar = html.match(/<div[^>]*role="toolbar"[\s\S]*?<\/div>/)?.[0] ?? '';
    assert.match(bar, new RegExp(`\\b${n} selected\\b`), `${f}: toolbar shows the count`);
    assert.match(bar, new RegExp(`<button[^>]*>[^<]*\\b${n} door`), `${f}: an action names how many it acts on`);
  }
});

test('F15: a finished run says what changed, what was skipped, and offers one next step', () => {
  const s = section('done');
  assert.match(s, /role="status"/, 'announced to screen readers');
  assert.match(s, /\d+ of \d+/, 'counts what changed');
  assert.match(s, /left as (it|they) w(as|ere)/, 'says what it did not change');
  assert.equal((s.match(/<button class="primary"/g) ?? []).length, 1, 'one main next step');
});

test('F10: in high contrast each chart series has its own pattern, also in legend and tooltip', () => {
  const block = css.slice(css.indexOf('@media (forced-colors: active)'));
  const fills = ['olive', 'burgundy', 'blue', 'plum', 'teal'].map((c) => block.match(new RegExp(`\\.cat-${c}\\s*\\{[^}]*--hc-fill:\\s*([^;}]+)`))?.[1]?.trim());
  assert.ok(fills.every(Boolean), `every category has --hc-fill: ${fills}`);
  assert.equal(new Set(fills).size, 5, 'all five differ');
  assert.match(block, /\.day i, \.legend i, \.tip i\s*\{[^}]*background:\s*var\(--hc-fill\)/);
});

// Critique 2026-12-15 (25/40) priority issues.
const readme = readFileSync(new URL('../docs/artifact/README.md', import.meta.url), 'utf8');

test('F1: on a page with a category chart, tags stay neutral so one colour has one meaning', () => {
  for (const [f, html] of pages) if (/class="legend"/.test(html)) assert.doesNotMatch(html, /class="tag cat-/, f);
  assert.match(readme, /one meaning per view/i, 'the brand book states the rule');
});

test('F2: each problem row is filed under words that say what is wrong', () => {
  const groups = [...pane.matchAll(/<th[^>]*scope="rowgroup"[^>]*>([\s\S]*?)<\/th>/g)].map((m) => m[1]);
  assert.ok(groups.some((g) => /No rating/.test(g)) && groups.some((g) => /Too low/.test(g)), groups.join(' | '));
  for (const g of groups) assert.match(g, /data-i=/, 'with an icon, not colour alone');
  assert.doesNotMatch(pane, /class="num muted">None/, 'the missing value is not the faintest text');
});

test('F4: while rows are selected, a main button that acts on every row says "all"', () => {
  for (const [f, html] of pages) if (/class="selbar"/.test(html)) {
    const primary = html.match(/<button class="primary"[^>]*>([^<]+)</)?.[1] ?? '';
    assert.match(primary, /\ball\b/, `${f}: ${primary}`);
  }
});

test('F8: stopping a running job says whether finished work is kept or undone', () => {
  const button = section('running').match(/<footer[\s\S]*<button[^>]*>([^<]+)</)?.[1] ?? '';
  assert.match(button, /undo|keep/i, button);
});

test('F36: a change to the model says how to undo it, before and after', () => {
  assert.match(section('done'), /Undo in Revit/, 'done state');
  assert.match(pane, /Undo in Revit/, 'ToolMaker, before the fix');
  assert.match(readme, /Undo in Revit/, 'the brand book states the rule');
});

test('F16: tool windows have a Help button and fields can carry a hint', () => {
  for (const f of ['toolmaker-panel.html', 'wpf-tool.html', 'dokk-admin.html'])
    assert.match(pages.find(([n]) => n === f)[1], /<button[^>]*aria-label="Help"/, f);
  const wpf = pages.find(([n]) => n === 'wpf-tool.html')[1];
  const id = wpf.match(/<span class="hint" id="([^"]+)"/)?.[1];
  assert.ok(id && wpf.includes(`aria-describedby="${id}"`), 'the hint is linked to its field');
  assert.match(css, /\.field \.hint[^{]*\{/);
});

// Critique 2026-12-15 (27/40) priority issues.
const tmStates = (() => { try { return readFileSync(new URL('toolmaker-states.html', dir), 'utf8'); } catch { return ''; } })();
const tmState = (id) => tmStates.match(new RegExp(`<article[^>]*id="${id}"[\\s\\S]*?</article>`))?.[0] ?? '';

test('F2: the ToolMaker pane shows what happens after the fix: running, done and failed', () => {
  assert.match(tmState('tm-running'), /<progress[^>]*value="\d+"[^>]*max="\d+"/, 'running shows real progress');
  assert.match(tmState('tm-running'), /role="status"/, 'progress is announced');
  assert.match(tmState('tm-running'), /<button[^>]*>Stop and undo</);
  assert.match(tmState('tm-done'), /role="status"[\s\S]*Undo in Revit/, 'done says how to undo');
  assert.match(tmState('tm-failed'), /role="alert"/);
  assert.match(tmState('tm-failed'), /undone|nothing changed/i, 'failed says what happened to the work done');
  assert.equal((tmState('tm-failed').match(/<button class="primary"/g) ?? []).length, 1, 'one way forward');
  assert.match(readFileSync(new URL('index.html', dir), 'utf8'), /toolmaker-states\.html/, 'the review page shows them');
});

test('F1: main, close and send controls name their keys, and tooltips show them', () => {
  const wpf = pages.find(([n]) => n === 'wpf-tool.html')[1];
  assert.match(wpf, /<button class="primary"[^>]*aria-keyshortcuts="Enter"[^>]*accesskey="r"/, 'Run: Enter and Alt+R');
  assert.match(wpf, /<button[^>]*aria-keyshortcuts="Escape"[^>]*>Close</, 'Close: Esc');
  assert.match(pane, /aria-label="Send"[^>]*aria-keyshortcuts="Enter"/);
  assert.match(pane, /placeholder="[^"]*Enter sends[^"]*"/);
  assert.match(readFileSync(new URL('comp.js', dir), 'utf8'), /aria-keyshortcuts/, 'comp.js adds the key to the tooltip');
  assert.match(readme, /aria-keyshortcuts/, 'the brand book states the rule');
});

test('F33: build steps never say the tool changed the model before the user sets anything', () => {
  assert.doesNotMatch(pane, /Ran it in your model/);
  assert.match(pane, /read only/);
});

test('F11: a running job shows its setup as readable text, not disabled fields', () => {
  assert.doesNotMatch(section('running'), /\bdisabled\b/);
  assert.match(section('running'), /class="readonly"/);
});

test('F3: editable table cells look editable at rest', () => {
  const rule = css.match(/td input:not\(\[type="checkbox"\]\)\s*\{[^}]*\}/)?.[0] ?? '';
  assert.doesNotMatch(rule, /border-color:\s*transparent/, rule);
});

// Critique 2026-12-16 (26/40) priority issues.
const wpfHtml = pages.find(([n]) => n === 'wpf-tool.html')[1];

test('F1: each issue group says how many rows it shows of how many, and offers the rest', () => {
  const groups = [...pane.matchAll(/<th[^>]*scope="rowgroup"[^>]*>([\s\S]*?)<\/th>/g)].map((m) => m[1]);
  for (const g of groups) {
    assert.match(g, /\d+ of \d+/, g);
    assert.match(g, /Show all \d+/, g);
  }
});

test('F2: in a result card the main button sits above the list, so a long list never hides it', () => {
  assert.ok(pane.indexOf('class="primary"') < pane.indexOf('<table'), 'main button before the table');
  assert.match(readme, /above the list/);
});

test('F7: every WPF button and field outside table rows has its own access key', () => {
  const body = wpfHtml.replace(/<header class="caption">[\s\S]*?<\/header>/, '').replace(/<tbody>[\s\S]*?<\/tbody>/g, '');
  const controls = body.match(/<(button|select|input)\b[^>]*>/g) ?? [];
  const keys = controls.map((c) => c.match(/accesskey="(\w)"/)?.[1]);
  assert.ok(keys.every(Boolean), controls.filter((c, i) => !keys[i]).join('\n'));
  assert.equal(new Set(keys).size, keys.length, `unique: ${keys}`);
  assert.match(readFileSync(new URL('comp.js', dir), 'utf8'), /accesskey/, 'the tooltip names the access key');
});

test('F5: an option that erases data says so under it', () => {
  const opt = wpfHtml.match(/<label class="check"><input[^>]*>Clear values with no match<\/label>(\s*<span class="hint"[^>]*>[^<]*<\/span>)?/)?.[0] ?? '';
  assert.match(opt, /aria-describedby="([^"]+)"/);
  assert.match(opt, /class="hint"[^>]*>[^<]*Undo in Revit/);
});

test('F13: the chat bubble does not borrow the selection colour', () => {
  const rule = css.match(/\.said\s*\{[^}]*\}/)?.[0] ?? '';
  assert.doesNotMatch(rule, /--reope-selection/);
  assert.match(rule, /border:/, 'it keeps its shape in high contrast');
});

test('Enter: the brand book says text cells take Enter, so it never runs a write from them', () => {
  assert.match(readme, /Enter[^.]*finish(es)? (the )?edit/i);
});

// Comps are frozen reference as of 2026-12-16: new screens, states or product copy go to the pilots (plan 6).
test('the comp set is frozen', () => {
  assert.deepEqual(pages.map(([n]) => n).sort(), ['dokk-admin.html', 'index.html', 'states.html', 'toolmaker-panel.html', 'toolmaker-states.html', 'wpf-tool.html']);
});

test('comps link the package CSS and draw icons from it, not from a CDN', () => {
  for (const [f, html] of pages) if (f !== 'index.html') {
    assert.match(html, /<link rel="stylesheet" href="\.\.\/\.\.\/packages\/web\/dist\/reope\.css">/, f);
    assert.doesNotMatch(html, /reope-draft\.css|reope-tokens\.css|fonts\.css/, f);
  }
  assert.doesNotMatch(readFileSync(new URL('comp.js', dir), 'utf8'), /https?:\/\//);
});
