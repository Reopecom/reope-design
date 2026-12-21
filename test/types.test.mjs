// The package's Preact source type-checks under strict TypeScript, as it does in a consumer that imports it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';

const root = new URL('..', import.meta.url).pathname.replace(/^\/(\w:)/, '$1');
const tsc = createRequire(import.meta.url).resolve('typescript/bin/tsc');

test('the preact package type-checks, with Button type, disabled and form', () => {
  const run = spawnSync(process.execPath, [tsc, '-p', 'packages/web/tsconfig.json'], { cwd: root, encoding: 'utf8' });
  assert.equal(run.status, 0, run.stdout + run.stderr);
});
