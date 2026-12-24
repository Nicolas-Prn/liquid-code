import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseConfig, tintCss } from '../dist/tint.mjs';

const alpha = (css, mode, surface) =>
  Number(css.match(new RegExp(`code-${mode}"\\]\\{[^}]*--lg-${surface}-alpha:([\\d.]+)`))[1]);

test('more clarity never makes a surface more solid', () => {
  for (const mode of ['light', 'dark']) {
    for (const surface of ['shell', 'panel', 'editor', 'overlay']) {
      const values = [0, 25, 50, 75, 100].map(clarity => alpha(tintCss({ clarity }), mode, surface));
      assert.deepEqual(values, [...values].sort((a, b) => b - a), `${mode} ${surface}`);
    }
  }
});

test('the editor is always more tinted than the surfaces around it', () => {
  for (const clarity of [0, 50, 100]) {
    for (const mode of ['light', 'dark']) {
      const css = tintCss({ clarity });
      for (const other of ['shell', 'panel']) assert.ok(alpha(css, mode, 'editor') >= alpha(css, mode, other));
    }
  }
});

test('invalid settings fall back to safe values', () => {
  assert.equal(parseConfig('').clarity, 50);
  assert.equal(parseConfig('{"clarity":"high"}').clarity, 50);
  assert.equal(parseConfig('{"clarity":900}').clarity, 100);
  assert.equal(parseConfig('{"clarity":-4}').clarity, 0);
});

test('the dock icon follows its setting and is on by default', () => {
  assert.equal(parseConfig('').dockIcon, true);
  assert.equal(parseConfig('{"clarity":50}').dockIcon, true);
  assert.equal(parseConfig('{"dockIcon":"no"}').dockIcon, true);
  assert.deepEqual(parseConfig('{"dockIcon":false}'), { clarity: 50, dockIcon: false });
});
