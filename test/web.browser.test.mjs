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

test('aliases_follow_nested_theme (in a browser)', { skip }, async () => {
  const p = await page('</head><body><div id="d" data-theme="dark"><p style="background: var(--bg)">Dark</p></div><p id="l" style="background: var(--bg)">Light</p></body></html>');
  assert.equal(await p.eval('getComputedStyle(document.querySelector("#d p")).backgroundColor'), 'rgb(16, 15, 14)');
  assert.equal(await p.eval('getComputedStyle(document.querySelector("#l")).backgroundColor'), 'rgb(244, 244, 242)');
  await p.close();
});
