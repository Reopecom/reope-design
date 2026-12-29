// reope.css in a real browser (local headless Edge or Chrome; skipped when there is none).
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';
import { browserPath, launch } from '../tools/cdp.mjs';
import { build } from '../build/build.mjs';

const root = new URL('..', import.meta.url).pathname.replace(/^\/(\w:)/, '$1');
const web = mkdtempSync(join(tmpdir(), 'reope-web-'));
build({ tokensDir: join(root, 'tokens'), outDir: mkdtempSync(join(tmpdir(), 'reope-tokens-')), webOutDir: web });
const reopeCss = pathToFileURL(join(web, 'reope.css')).href;
const skip = !browserPath && 'no Edge or Chrome found';
const browser = skip ? null : await launch();
after(() => browser?.close());
const page = (body, opts) => {
  const file = join(mkdtempSync(join(tmpdir(), 'reope-page-')), 'page.html');
  writeFileSync(file, `<!DOCTYPE html><html data-theme="light"><head><link rel="stylesheet" href="${reopeCss}">${body}`);
  return browser.open(pathToFileURL(file).href, opts);
};

test('tool_override_after_reope_css_wins (in a browser)', { skip }, async () => {
  const p = await page('<style>:root { --accent: #f60; }</style></head><body><button class="primary" style="background: var(--accent)">Run</button></body></html>');
  assert.equal(await p.eval('getComputedStyle(document.querySelector("button")).backgroundColor'), 'rgb(255, 102, 0)');
  await p.close();
});

// The class names are plain words, so an app can have the same ones. Its rule wins, even loaded first and with a weaker selector.
test('an_app_rule_beats_the_system_look', { skip }, async () => {
  const p = await page('</head><body><button class="primary">Run</button><div class="field"><span>Name</span></div></body></html>', { reducedMotion: true });
  await p.eval(`document.head.insertAdjacentHTML('afterbegin', '<style>button { background: rgb(1, 2, 3); } .field { display: flex; }</style>')`);
  assert.equal(await p.eval('getComputedStyle(document.querySelector("button")).backgroundColor'), 'rgb(1, 2, 3)');
  assert.equal(await p.eval('getComputedStyle(document.querySelector(".field")).display'), 'flex');
  assert.equal(await p.eval('getComputedStyle(document.querySelector("button")).cursor'), 'pointer', 'what the app leaves alone stays ours');
  await p.close();
});

test('aliases_follow_nested_theme (in a browser)', { skip }, async () => {
  const p = await page('</head><body><div id="d" data-theme="dark"><p style="background: var(--bg)">Dark</p></div><p id="l" style="background: var(--bg)">Light</p></body></html>');
  assert.equal(await p.eval('getComputedStyle(document.querySelector("#d p")).backgroundColor'), 'rgb(16, 15, 14)');
  assert.equal(await p.eval('getComputedStyle(document.querySelector("#l")).backgroundColor'), 'rgb(244, 244, 242)');
  await p.close();
});

// R26-F14 and spec 6.7 item 6: nothing overflows at the narrowest docked pane, and the main button there is full width.
for (const comp of ['toolmaker-panel.html', 'toolmaker-states.html']) test(`no_overflow_at_320: ${comp}`, { skip }, async () => {
  for (const density of ['compact', 'comfortable']) for (const theme of ['light', 'dark']) {
    const p = await browser.open(`${pathToFileURL(join(root, 'review/comps', comp)).href}?t=${theme}&density=${density}`, { width: 320, height: 700 });
    // Only boxes a reader can see the edge of: a ghost button that bleeds into the pane padding is not an overflow.
    const over = await p.eval(`[...document.querySelectorAll('body *')].filter((e) => !e.closest('.scroll-x, td.clip') && e.clientWidth > 0
      && e.scrollWidth > e.clientWidth + 1 && ((s) => s.overflowX !== 'visible' || parseFloat(s.borderRightWidth) > 0 || s.backgroundColor !== 'rgba(0, 0, 0, 0)'
        || /^(BUTTON|INPUT|SELECT|TEXTAREA|TD|TH)$/.test(e.tagName))(getComputedStyle(e))).map((e) => e.tagName.toLowerCase() + (e.className ? '.' + e.className : '') + ' ' + e.scrollWidth + '>' + e.clientWidth)`);
    assert.deepEqual(over, [], `${comp} ${theme} ${density}`);
    const widths = await p.eval(`[...document.querySelectorAll('.actions > button.primary')].map((b) => [b.offsetWidth, b.parentElement.clientWidth])`);
    for (const [b, row] of widths) assert.equal(b, row, `${comp} ${theme} ${density}: main button fills its action row`);
    await p.close();
  }
});

// Inter's cv05 gives lowercase l a tail, so l never reads as I. The font shorthand resets font-feature-settings, so check where it lands.
test('inter_cv05_reaches_sans_text_not_code (in a browser)', { skip }, async () => {
  const p = await page('</head><body><h2>Title</h2><button>Run</button><input value="l1I"><table><tr><td>Cell</td></tr></table><code>id</code>'
    + '<span id="on">llllllllll</span><span id="off" style="font-feature-settings: normal">llllllllll</span></body></html>');
  const ffs = (sel) => p.eval(`getComputedStyle(document.querySelector(${JSON.stringify(sel)})).fontFeatureSettings`);
  for (const sel of ['body', 'h2', 'button', 'input', 'td']) assert.match(await ffs(sel), /"cv05"/, sel);
  assert.doesNotMatch(await ffs('code'), /cv05/, 'code');
  // The tailed l is wider than the plain one, so this fails when Inter or its cv05 glyph is missing.
  const [on, off] = await p.eval('document.fonts.ready.then(() => ["on", "off"].map((id) => document.getElementById(id).getBoundingClientRect().width))');
  assert.ok(on > off, `cv05 l ${on}px, plain l ${off}px`);
  await p.close();
});

// Dokk pilot: the compact edit look is opt-in (table.edit), and a row of add controls (tr.add) is a form row: every control
// there is the control height with the strong edge, so an input, a select and a + button line up.
test('cell_controls_line_up (in a browser)', { skip }, async () => {
  const row = '<td><input aria-label="Name"></td><td><select aria-label="Org"><option>Reope</option></select></td><td><button class="icon" aria-label="Add"></button></td>';
  const p = await page(`</head><body><table id="plain"><tr>${row}</tr></table><table class="edit"><tr id="cell">${row}</tr><tr class="add">${row}</tr></table></body></html>`);
  const box = (sel) => p.eval(`[...document.querySelectorAll(${JSON.stringify(sel)})].map((e) => { const s = getComputedStyle(e); return [e.getBoundingClientRect().height, s.borderTopColor, s.paddingLeft]; })`);
  const strong = await p.eval('getComputedStyle(document.documentElement).getPropertyValue("--reope-border-strong").trim()');
  const rgb = await p.eval(`(() => { const d = document.body.appendChild(document.createElement('i')); d.style.color = ${JSON.stringify(strong)}; return getComputedStyle(d).color; })()`);
  const [plainInput, plainSelect] = await box('#plain :is(input, select)');
  assert.deepEqual(plainInput, [28, rgb, '8px'], 'a plain table leaves its inputs alone');
  assert.equal(plainSelect[0], 28);
  assert.equal((await box('#cell input'))[0][0], 22, 'table.edit keeps the compact cell');
  for (const [h, edge, pad] of await box('tr.add :is(input, select)')) assert.deepEqual([h, edge, pad], [28, rgb, '8px'], 'add row input and select');
  const [[addButton]] = await box('tr.add button.icon');
  assert.equal(addButton, 28, 'the add button is as high as the fields');
  assert.equal(await p.eval('document.querySelector("tr.add button.icon").getBoundingClientRect().width'), 28, 'and square');
  await p.close();
});

// An empty select reads like a placeholder: muted, never italic. A chosen value and a disabled select keep their own colours.
test('empty_select_is_muted_not_italic (in a browser)', { skip }, async () => {
  const opts = '<option value="">Any org</option><option value="r">Reope</option>';
  const p = await page(`</head><body><select id="empty">${opts}</select><select id="set">${opts.replace('value="r"', 'value="r" selected')}</select><select id="off" disabled>${opts}</select></body></html>`);
  const token = (n) => p.eval(`(() => { const d = document.body.appendChild(document.createElement('i')); d.style.color = getComputedStyle(document.documentElement).getPropertyValue('--reope-${n}'); return getComputedStyle(d).color; })()`);
  const look = (id) => p.eval(`(() => { const s = getComputedStyle(document.getElementById('${id}')); return [s.color, s.fontStyle]; })()`);
  assert.deepEqual(await look('empty'), [await token('text-muted'), 'normal']);
  assert.deepEqual(await look('set'), [await token('text'), 'normal']);
  assert.deepEqual(await look('off'), [await token('text-disabled'), 'normal']);
  await p.close();
});

// The switch fits a control row with its label on the left, its thumb moves when on, and it keeps a track and thumb in high contrast.
test('switch_fits_the_control_row (in a browser)', { skip }, async () => {
  const body = '</head><body><label class="switch" style="width: 300px"><span>Self managed</span><input type="checkbox" role="switch" id="off"></label>'
    + '<label class="switch"><span>On</span><input type="checkbox" role="switch" id="on" checked></label></body></html>';
  for (const forcedColors of [false, true]) {
    const p = await page(body, { forcedColors });
    const at = (id) => p.eval(`(() => { const e = document.getElementById('${id}'), r = e.getBoundingClientRect(), l = e.parentElement.getBoundingClientRect(), s = getComputedStyle(e);
      return { h: r.height, w: r.width, right: l.right - r.right, row: l.height, pos: s.backgroundPosition, img: s.backgroundImage !== 'none', edge: s.borderTopStyle }; })()`);
    const off = await at('off'), on = await at('on');
    assert.ok(off.h >= 16 && off.h <= 28 && off.w > off.h, `switch ${off.w}x${off.h}`);
    assert.equal(off.right, 0, 'the switch sits at the right of its row');
    assert.equal(off.row, 28, 'the row is the control height');
    assert.notEqual(on.pos, off.pos, 'the thumb moves when on');
    assert.ok(off.img && on.img && off.edge === 'solid', `thumb and track drawn (forced colours ${forcedColors})`);
    await p.close();
  }
});

// Master-detail: a wide split keeps the list beside the detail, which scrolls on its own; a narrow one makes the detail the page,
// with a back link instead of the close button.
test('master_detail_keeps_the_list_until_narrow (in a browser)', { skip }, async () => {
  const split = (w) => `<div style="width: ${w}px"><div class="split"><section class="group" id="list-${w}"><table><tbody><tr aria-current="true"><td><a href="?app=1">Door ratings</a></td></tr></tbody></table></section>`
    + `<section class="group detail" id="detail-${w}"><header><a class="back" href="?">Back to apps</a><h2>Door ratings</h2><button class="icon subtle close" aria-label="Close"></button></header><p>Detail</p></section></div></div>`;
  const p = await page(`</head><body>${split(1100)}${split(600)}</body></html>`, { width: 1200, height: 800 });
  const shown = (sel) => p.eval(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); return !!e && getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().width > 0; })()`);
  assert.deepEqual([await shown('#list-1100'), await shown('#detail-1100'), await shown('#detail-1100 .back'), await shown('#detail-1100 .close')], [true, true, false, true], 'wide');
  assert.equal(await p.eval('getComputedStyle(document.querySelector("#detail-1100")).overflowY'), 'auto', 'the detail scrolls on its own');
  assert.deepEqual([await shown('#list-600'), await shown('#detail-600'), await shown('#detail-600 .back'), await shown('#detail-600 .close')], [false, true, true, false], 'narrow');
  assert.equal(await p.eval('Math.round(document.querySelector("#detail-600").getBoundingClientRect().width)'), 600, 'the detail takes the page');
  await p.close();
});

// The side list folds into one button in a narrow window, and the title row of a page stays above its text inside a card.
test('side_list_folds_in_a_narrow_window (in a browser)', { skip }, async () => {
  const preview = (n, width) => browser.open(pathToFileURL(join(root, `packages/web/previews/${n}.html`)).href, { width, height: 800 });
  const shown = (p) => p.eval('[".side-toggle", ".side-list"].map((s) => document.querySelector(s).getBoundingClientRect().height > 0)');
  const wide = await preview('SideNav', 1000);
  assert.deepEqual(await shown(wide), [false, true], 'wide');
  await wide.close();
  const p = await preview('SideNav', 375);
  assert.deepEqual(await shown(p), [true, false], 'narrow');
  await p.eval('document.querySelector(".side-toggle").click()');
  await new Promise((r) => setTimeout(r, 100));
  assert.deepEqual(await shown(p), [true, true], 'open');
  await p.close();
  const h = await preview('PageHeader', 1000);
  assert.ok(await h.eval('[...document.querySelectorAll(".page-header > p")].every((t) => t.getBoundingClientRect().top >= t.previousElementSibling.getBoundingClientRect().bottom)'), 'the text is under the title');
  await h.close();
});

// The bar with Save or Undo stays at the foot of the window while a long form scrolls, over the form's own controls.
test('foot_bar_stays_in_view (in a browser)', { skip }, async () => {
  const p = await page('</head><body><section class="group stack"><div style="height: 2000px"><button style="position: absolute; top: 560px">Under</button></div><div class="foot-bar"><p>A long sentence that says what waits and why</p><div class="actions"><button class="primary">Save</button><button>Discard</button></div></div></section></body></html>', { width: 320, height: 600 });
  const [bottom, tops, left] = await p.eval('(() => { const r = (s) => [...document.querySelectorAll(s)].map((e) => e.getBoundingClientRect()); return [r(".foot-bar")[0].bottom, r(".foot-bar button").map((b) => b.top), r(".foot-bar p")[0].left - r(".foot-bar")[0].left]; })()');
  assert.equal(bottom, 600, 'at the foot of the window');
  assert.equal(tops[0], tops[1], 'the buttons stay on one row');
  assert.ok(left < 20, 'the text starts at the left');
  await p.close();
});

// A size container has no width of its own, so a parent that shrinks to fit must not collapse the split to nothing.
test('split_fills_a_parent_that_shrinks_to_fit (in a browser)', { skip }, async () => {
  const p = await page(`</head><body><div style="display: flex; flex-direction: column; align-items: flex-start"><div class="split"><section class="group">List</section><section class="group detail">Detail</section></div></div></body></html>`, { width: 375, height: 800 });
  assert.deepEqual(await p.eval('[".split", ".detail"].map((s) => document.querySelector(s).getBoundingClientRect().width)'), [375, 375]);
  await p.close();
});

// The open item has one mark, for a table row and a card in a list: the tint and a line all the way round, which moves nothing
// and stays in high contrast. A table row is bold instead, and gets the line only in high contrast.
test('open_item_has_an_outline (in a browser)', { skip }, async () => {
  const list = (id, open) => `<div id="${id}"><table><tbody><tr class="item"${open}><td>Door ratings</td></tr></tbody></table><ul><li class="item"${open}>Team</li><li class="group item"${open}>Team</li></ul></div>`;
  for (const forcedColors of [false, true]) {
    const p = await page(`</head><body>${list('open', ' aria-current="true"')}${list('rest', '')}</body></html>`, { forcedColors });
    const items = (id) => p.eval(`[...document.querySelectorAll('#${id} .item')].map((e) => { const s = getComputedStyle(e), r = e.getBoundingClientRect(); return { line: s.outlineStyle, inside: parseFloat(s.outlineOffset) === -parseFloat(s.outlineWidth), bg: s.backgroundColor, bold: getComputedStyle(e.querySelector('td') ?? e).fontWeight, size: [r.width, r.height] }; })`);
    const open = await items('open'), rest = await items('rest');
    assert.equal(open.length, 3);
    for (const [i, o] of open.entries()) {
      const row = i === 0;
      if (row) assert.ok(o.bold > rest[i].bold, 'an open row is bold');
      if (row && !forcedColors) assert.equal(o.line, 'none', 'and has no line');
      else assert.ok(o.line === 'solid' && o.inside, `item ${i} has a line inside its edge (forced colours ${forcedColors})`);
      assert.deepEqual(row ? o.size[1] : o.size, row ? rest[i].size[1] : rest[i].size, 'and keeps its size');
      if (!forcedColors) assert.notEqual(o.bg, rest[i].bg, 'and the tint');
    }
    await p.close();
  }
});

// Segmented: one row of joined buttons that wraps instead of clipping, marks the chosen one without colour and without a width
// jump, and stays a 24 px target in the compact density.
test('segmented_wraps_and_marks_the_chosen_one (in a browser)', { skip }, async () => {
  const group = (id, chosen) => `<div class="segmented" role="group" aria-label="Period" id="${id}">${['Last 24 hours', 'Last 7 days', 'Last 30 days', 'All time']
    .map((l, i) => `<button type="button" aria-pressed="${i === chosen}">${l}</button>`).join('')}</div>`;
  const p = await page(`</head><body data-density="compact"><div style="width: 600px">${group('wide', 1)}${group('none', -1)}</div><div style="width: 200px" id="pane">${group('narrow', 1)}</div></body></html>`);
  const boxes = (id) => p.eval(`[...document.querySelectorAll('#${id} button')].map((b) => { const r = b.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, right: r.right, edge: getComputedStyle(b).borderTopColor }; })`);
  const wide = await boxes('wide'), none = await boxes('none'), narrow = await boxes('narrow');
  assert.equal(new Set(wide.map((b) => b.y)).size, 1, 'one row when there is room');
  for (let i = 1; i < 4; i++) assert.ok(Math.abs(wide[i].x - (wide[i - 1].right - 1)) < 0.1, 'joined: neighbours share one edge');
  assert.deepEqual(wide.map((b) => b.w), none.map((b) => b.w), 'choosing one moves nothing');
  assert.notEqual(wide[1].edge, wide[2].edge, 'the chosen one has its own edge, not only a tint');
  assert.ok(new Set(narrow.map((b) => b.y)).size > 1, 'wraps in a narrow pane');
  const pane = await p.eval('document.getElementById("pane").getBoundingClientRect().right');
  for (const b of [...wide, ...narrow]) assert.ok(b.h >= 24 && b.w >= 24, `target ${b.w}x${b.h}`);
  for (const b of narrow) assert.ok(b.right <= pane, 'nothing is clipped');
  await p.close();
});

// Filter bar: every row in the panel starts on one left edge, Export ends the period row, From and To wrap together, and fields stand two to a row in a narrow bar,
// also inside a parent that shrinks to fit.
test('filterbar_has_one_left_edge (in a browser)', { skip }, async () => {
  const field = (l) => `<div class="field"><label>${l}</label><input type="date" aria-label="${l}"></div>`;
  const bar = (w) => `<div style="width: ${w}px; display: flex; flex-direction: column; align-items: flex-start"><form class="filterbar" id="b${w}"><div class="top"><div class="segmented"><button type="button">All time</button></div><div class="actions"><button type="button">Export</button></div></div>`
    + `<div class="filter-panel"><div class="filters">${field('Org')}${field('App')}<div class="pair">${field('From')}${field('To')}</div><div class="actions"><button>Show</button></div></div></div></form></div>`;
  const p = await page(`</head><body>${[1100, 600, 340].map(bar).join('')}</body></html>`, { width: 1200, height: 900 });
  const at = (w, sel) => p.eval(`[...document.querySelectorAll('#b${w} ${sel}')].map((e) => { const r = e.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width) }; })`);
  for (const w of [1100, 600, 340]) {
    const [bar] = await at(w, '');
    assert.equal(bar.w, w, 'the bar fills its parent');
    const [panel] = await at(w, '.filter-panel');
    assert.deepEqual([(await at(w, '.segmented button'))[0].x, panel.x, panel.w], [bar.x, bar.x, w], `${w}: the periods and the panel on one left edge`);
    const [out] = await at(w, '.top > .actions button');
    assert.equal(out.x + out.w, bar.x + bar.w, `${w}: Export at the end of the period row`);
  }
  assert.deepEqual((await at(1100, '.field')).map((f) => f.w), [160, 160, 160, 160]);
  const [org, , from, to] = await at(600, '.field');
  assert.ok(from.y > org.y && from.y === to.y, 'From and To move to the next row together');
  const [a, b, c, d] = await at(340, '.field');
  assert.ok(a.y === b.y && a.w === b.w && a.w > 130, 'two to a row in a narrow bar');
  const [row] = await at(340, '.filters');
  assert.ok(c.w === row.w && d.w === row.w && d.y > c.y, 'and dates at full width');
  await p.close();
});

// A panel is for two or more things to fill in: one field has none, and the only filter ends the period row.
test('one_field_has_no_panel (in a browser)', { skip }, async () => {
  const field = (l) => `<div class="field"><label>${l}</label><select aria-label="${l}"><option>Any ${'long '.repeat(20)}</option></select></div>`;
  const row = (fields) => `<div class="filters">${fields}<div class="actions"><button>Show</button></div></div>`;
  const bar = (id, rows, top = '') => `<form class="filterbar" id="${id}">${top}${rows && `<div class="filter-panel">${rows}</div>`}</form>`;
  const p = await page(`</head><body>${bar('one', row(field('Id')))}${bar('two', row(field('Org') + field('App')))}`
    + bar('dates', row(`<div class="pair">${field('From')}${field('To')}</div>`)) + bar('mixed', `<div class="filters"><div class="pair">${field('From')}</div></div>${row(field('Org'))}`)
    + bar('top', '', `<div class="top"><div class="segmented"><button type="button">All time</button></div><div class="actions">${field('Org')}</div></div>`) + '</body></html>', { width: 900, height: 700 });
  const edge = (id) => p.eval(`getComputedStyle(document.querySelector('#${id} .filter-panel')).borderTopWidth`);
  assert.deepEqual([await edge('one'), await edge('two'), await edge('dates'), await edge('mixed')], ['0px', '1px', '1px', '1px']);
  const only = await p.eval(`(() => { const r = (s) => document.querySelector('#top ' + s).getBoundingClientRect(); const s = r('select'), l = r('label'), b = r('.top'); return { w: s.width, end: Math.round(b.right - s.right), beside: l.right <= s.left && l.top < s.bottom && l.bottom > s.top }; })()`);
  assert.deepEqual(only, { w: 160, end: 0, beside: true });
  await p.close();
});

// Info: the text stands by its button, also at the window's right edge and over a box that cuts what is outside it.
test('info_text_stands_by_its_button (in a browser)', { skip }, async () => {
  const p = await browser.open(pathToFileURL(join(root, 'packages/web/previews/Info.html')).href, { width: 700, height: 500 });
  const box = (sel) => p.eval(`(() => { const r = document.querySelector('${sel}').getBoundingClientRect(); return { x: r.x, y: r.y, right: r.right, bottom: r.bottom, w: r.width }; })()`);
  await p.eval(`Object.assign(document.querySelector('.info-tip').closest('section').style, { overflow: 'hidden', height: '40px' }); document.querySelector('.info-tip > button').focus()`);
  await p.settle();
  const button = await box('.info-tip > button'), text = await box('.info-text');
  assert.ok(text.w > 100 && text.y >= button.bottom && text.y - button.bottom < 12 && Math.abs(text.x - button.x) < 2, JSON.stringify({ button, text }));
  await p.eval(`Object.assign(document.querySelector('.info-tip').style, { position: 'fixed', right: '4px', top: '200px' })`);
  await p.settle();
  const edge = await box('.info-text');
  assert.ok(edge.w > 100 && edge.x >= 0 && edge.right <= 700, JSON.stringify(edge));
  await p.close();
});

// The Runs table in the Table preview: 640 px of columns, 18 px for the chevron and 128 px for the message, in a card with 12 px of padding a side.
test('table_fits_itself_to_its_room', { skip }, async () => {
  const p = await browser.open(pathToFileURL(join(root, 'packages/web/previews/Table.html')).href, { width: 1900, height: 900 });
  const at = async (width) => {
    await p.eval(`document.querySelector('table.fitted').closest('section').style.width = '${width}px'`);
    await p.settle();
    return p.eval(`(() => {
      const t = document.querySelector('table.fitted'), box = t.parentElement, r = (e) => e.getBoundingClientRect(), row = t.tBodies[0].rows[0], head = t.tHead.rows[0];
      return { heads: [...head.cells].map((c) => c.textContent).join(), scrolls: box.scrollWidth > box.clientWidth + 1,
        lined: [...row.cells].every((c, i) => Math.abs(r(c).left - r(head.cells[i]).left) < 1), detail: Math.round(r(t.querySelector('.detail-row td')).width - r(t).width),
        below: r(row.cells[row.cells.length - 1]).top >= r(row.cells[0]).bottom - 1 };
    })()`);
  };
  const fits = { scrolls: false, lined: true, detail: 0 };
  assert.deepEqual(await at(820), { ...fits, heads: 'Started,Result,Tool,Project,Seconds,Message', below: false });
  assert.deepEqual(await at(740), { ...fits, heads: 'Started,Result,Tool,Project,Message', below: false });
  assert.deepEqual(await at(580), { ...fits, heads: 'Started,Result,Tool,Message', below: false });
  assert.deepEqual(await at(360), { ...fits, heads: 'Started,Result,Tool,Message', below: true });
  assert.deepEqual(await at(820), { ...fits, heads: 'Started,Result,Tool,Project,Seconds,Message', below: false }, 'and back again');
  await p.close();
});

// The two Levels tables in the Table preview: wide, and 320 px where Height and Use stand under the row.
test('table_add_row_adds_with_the_keyboard_at_every_width', { skip }, async () => {
  const p = await browser.open(pathToFileURL(join(root, 'packages/web/previews/Table.html')).href, { width: 1900, height: 900 });
  await p.settle();
  const press = (key, code) => p.send('Input.dispatchKeyEvent', { type: 'keyDown', key, code: key, windowsVirtualKeyCode: code, text: key === 'Enter' ? '\r' : undefined });
  for (const n of [0, 1]) {
    const t = `[...document.querySelectorAll('table:has(tr.add)')][${n}]`;
    const look = await p.eval(`(() => { const t = ${t}, box = t.closest('.scroll-x'), r = (e) => e.getBoundingClientRect(), add = t.querySelector('tr.add');
      const text = document.createRange(); text.selectNodeContents(t.querySelector('tr:not(.add) td')); const input = add.querySelector('input'), css = getComputedStyle(input);
      return { fits: box.scrollWidth <= box.clientWidth + 1, fields: [...add.querySelectorAll('input')].filter((i) => r(i).width > 40).length, offset: Math.round(r(text).left - r(input).left - parseFloat(css.paddingLeft) - 1) }; })()`);
    assert.deepEqual(look, { fits: true, fields: 3, offset: n ? -9 : 0 }, `table ${n}`);
    await p.eval(`${t}.querySelector('tr.add input').focus()`);
    await press('Enter', 13);
    assert.equal(await p.eval(`${t}.querySelectorAll('tbody tr:not(.add)').length`), 3, 'an empty name adds nothing');
    await p.send('Input.insertText', { text: 'Level 03' });
    await p.settle();
    await press('Enter', 13);
    await p.settle();
    assert.deepEqual(await p.eval(`[${t}.querySelectorAll('tbody tr:not(.add)').length, document.activeElement === ${t}.querySelector('tr.add input'), document.activeElement.value]`), [4, true, '']);
  }
  await p.close();
});
