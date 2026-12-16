import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkContrast } from '../build/contrast.mjs';

const resolved = (tokens) => ({ themes: ['light', 'dark'], tokens });
const tok = (name, light, dark = light) => ({ name, layer: 'semantic', type: 'color', value: { light, dark }, usage: '.' });

test('passes ink on white', () => {
  const r = resolved([tok('text', '#242426'), tok('surface', '#ffffff')]);
  assert.deepEqual(checkContrast(r, [{ fg: 'text', bg: 'surface', min: 4.5 }]), []);
});

test('reports failing theme and ratio', () => {
  const r = resolved([tok('accent-text', '#8b7d3b', '#ffffff'), tok('surface', '#ffffff', '#242426')]);
  const f = checkContrast(r, [{ fg: 'accent-text', bg: 'surface', min: 4.5 }]);
  assert.equal(f.length, 1);
  assert.equal(f[0].theme, 'light');
  assert.equal(f[0].fg, 'accent-text');
  assert.equal(f[0].min, 4.5);
  assert.ok(Math.abs(f[0].ratio - 4.1) <= 0.05, `ratio ${f[0].ratio}`);
});

test('checks both themes', () => {
  const r = resolved([tok('text', '#242426', '#2a2a2a'), tok('surface', '#ffffff', '#242426')]);
  const f = checkContrast(r, [{ fg: 'text', bg: 'surface', min: 4.5 }]);
  assert.deepEqual(f.map((x) => x.theme), ['dark']);
});

test('unknown token in a pair fails', () => {
  const r = resolved([tok('surface', '#ffffff')]);
  assert.throws(() => checkContrast(r, [{ fg: 'nope', bg: 'surface', min: 4.5 }]), /nope/);
});
