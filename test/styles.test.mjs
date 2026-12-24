import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const css = readFileSync(new URL('../styles/glass.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

test('never uses :has(), which multiplies the cost of scrolling in notebooks', () => {
  assert.doesNotMatch(css, /:has\(/);
});
