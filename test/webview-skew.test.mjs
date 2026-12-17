// Version skew (spec §6.5b): Revit loads one C# half for every add-in while each tool bundles its own web half, so each
// pair's messages.json is the contract between them. The unit tests in each half prove it ignores what it does not know.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname.replace(/^\/(\w:)/, '$1');
const webview = join(root, 'packages/webview');
const files = (dir, ext) => (existsSync(dir) ? readdirSync(dir).filter((f) => ext.test(f)).map((f) => readFileSync(join(dir, f), 'utf8')) : []);
// A header is a quoted string that starts with $, as in "$theme" or '$progress-end'.
const headers = (sources) => new Set(sources.flatMap((s) => [...s.matchAll(/["'](\$[\w-]+)["']/g)].map((m) => m[1])));

test('each pair lists its messages and both halves ignore unknown ones', () => {
  const pairs = readdirSync(webview, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
  const listed = new Set();
  for (const pair of pairs) {
    const path = join(webview, pair, 'messages.json');
    assert.ok(existsSync(path), `${pair} has no messages.json`);
    for (const m of JSON.parse(readFileSync(path, 'utf8'))) {
      assert.deepEqual(Object.keys(m).sort(), ['direction', 'fields', 'header', 'since'], `${pair}: ${m.header}`);
      assert.match(m.header, /^\$[\w-]+$/);
      assert.ok(['to-page', 'to-host'].includes(m.direction), `${m.header}: direction ${m.direction}`);
      listed.add(m.header);
    }
  }
  const csharp = headers(pairs.flatMap((pair) => files(join(webview, pair, 'csharp'), /\.cs$/)));
  const web = headers(files(join(root, 'packages/web/src/revit'), /\.tsx?$/));
  for (const [half, used] of [['C#', csharp], ['web', web]])
    for (const h of used) assert.ok(listed.has(h), `${half} half uses ${h}, which no messages.json lists`);
  // Both halves of every listed message exist, so neither waits for a message nobody sends.
  for (const h of listed) assert.ok(csharp.has(h) && web.has(h), `${h} is listed but missing from the ${csharp.has(h) ? 'web' : 'C#'} half`);
});
