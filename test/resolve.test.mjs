import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolveTokens } from '../build/resolve.mjs';

const fx = (name) => new URL(`./fixtures/${name}`, import.meta.url).pathname.replace(/^\/(\w:)/, '$1');
const byName = (r, n) => r.tokens.find((t) => t.name === n);

test('resolves alias to hex', () => {
  const r = resolveTokens(fx('basic'));
  assert.deepEqual(r.themes, ['light', 'dark']);
  assert.equal(byName(r, 'accent').value.light, '#8b7d3b');
  assert.match(byName(r, 'accent').value.dark, /^#[0-9a-f]{6}$/);
  assert.equal(byName(r, 'accent').layer, 'semantic');
  assert.equal(byName(r, 'olive-500').layer, 'primitive');
  assert.equal(byName(r, 'olive-500').usage, 'Brand olive.');
});

test('alias to a themed token takes the same theme', () => {
  const r = resolveTokens(fx('basic'));
  assert.deepEqual(byName(r, 'accent-hover').value, byName(r, 'accent').value);
});

test('missing theme value fails', () => {
  assert.throws(() => resolveTokens(fx('missing-dark')), (e) => /surface/.test(e.message) && /dark/.test(e.message));
});

test('broken alias fails with chain', () => {
  assert.throws(() => resolveTokens(fx('cycle')), (e) => e.message.includes('a -> b -> a'));
});

test('out-of-gamut oklch maps to valid hex', (t) => {
  const warn = t.mock.method(console, 'warn', () => {});
  const r = resolveTokens(fx('gamut'));
  assert.match(byName(r, 'wild').value, /^#[0-9a-f]{6}$/);
  assert.equal(warn.mock.callCount(), 1);
  assert.match(String(warn.mock.calls[0].arguments[0]), /wild/);
});

test('token without usage fails', () => {
  assert.throws(() => resolveTokens(fx('no-usage')), /bare/);
});

test('alias to missing token fails naming it', () => {
  assert.throws(() => resolveTokens(fx('missing-ref')), (e) => e.message.includes('a -> nope-1') && /missing/.test(e.message));
});

test('non-colour semantic token may be a plain value', () => {
  const r = resolveTokens(fx('plain-scale'));
  assert.equal(byName(r, 'space-2').value, '8px');
});

test('token name outside [a-z0-9-] fails and names the file', () => {
  for (const [fixture, bad] of [['bad-name', '0.5'], ['bad-name-space', 'big gap']]) {
    assert.throws(() => resolveTokens(fx(fixture)), (e) => e.message.includes(bad) && e.message.includes('space.json'));
  }
});
