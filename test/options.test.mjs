import assert from 'node:assert/strict';
import { test } from 'node:test';
import { glassOpenHandler, glassOptions, materialFor } from '../dist/options.mjs';

test('a regular window keeps its options and gains the glass', () => {
  const options = glassOptions({ width: 800, backgroundColor: '#ffffff' });
  assert.equal(options.width, 800);
  assert.equal(options.backgroundColor, '#00000000');
  assert.equal(options.vibrancy, 'hud');
  assert.equal(glassOptions({}, true).vibrancy, 'menu');
});

test('frameless and already transparent windows are left alone', () => {
  for (const options of [{ transparent: true }, { frame: false }]) assert.equal(glassOptions(options), options);
});

test('refused windows stay refused', () => {
  assert.deepEqual(glassOpenHandler(() => ({ action: 'deny' }))({}), { action: 'deny' });
});

test('dark mode avoids the material that turns light grey over white windows', () => {
  assert.equal(materialFor(true), 'menu');
  assert.equal(materialFor(false), 'hud');
});
