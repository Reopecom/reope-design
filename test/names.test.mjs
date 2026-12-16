import { test } from 'node:test';
import assert from 'node:assert/strict';
import { toCSharpName, toCamel, checkUnique } from '../build/names.mjs';

test('kebab to PascalCase', () => assert.equal(toCSharpName('text-muted'), 'TextMuted'));
test('digit segments join with underscore', () => assert.equal(toCSharpName('space-0-5'), 'Space0_5'));
test('leading digit gets a prefix', () => assert.equal(toCSharpName('2xl'), 'T2xl'));
test('text-size-2xl stays readable', () => assert.equal(toCSharpName('text-size-2xl'), 'TextSize2xl'));
test('camel for TS', () => assert.equal(toCamel('text-muted'), 'textMuted'));
test('colliding names throw naming both', () => {
  assert.throws(() => checkUnique(['a-b', 'a_b'], toCSharpName), (e) => e.message.includes('a-b') && e.message.includes('a_b'));
});
