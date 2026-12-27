import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const css = readFileSync(new URL('../styles/glass.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

test('never uses :has(), which multiplies the cost of scrolling in notebooks', () => {
  assert.doesNotMatch(css, /:has\(/);
});

test('card shadows fit in the 4px VS Code leaves around a card', () => {
  const shadows = [...css.matchAll(/--lg-plate-shadow:([^;]+);/g)].map(match => match[1]);
  assert.equal(shadows.length, 2);
  for (const shadow of shadows) {
    for (const layer of shadow.replace(/rgb\([^)]*\)/g, '').split(',')) {
      const [x, y, blur = 0, spread = 0] = layer.match(/-?[\d.]+/g).map(Number);
      assert.ok(Math.max(Math.abs(x), Math.abs(y)) + blur + spread <= 4, shadow);
    }
  }
});

test('the rim resets the geometry VS Code gives to its own corner fillers', () => {
  const rim = css.slice(css.indexOf('.part.editor::after'), css.indexOf('background: var(--lg-rim)'));
  for (const reset of ['inset: 0', 'width: auto', 'height: auto', 'translate: none', 'clip-path: none']) {
    assert.ok(rim.includes(`${reset} !important`), reset);
  }
});

test("hides VS Code's copy of the text, which only the opaque editor background covers otherwise", () => {
  assert.match(css, /\.monaco-editor \.native-edit-context\s*\{[^}]*opacity:\s*0\s*[;}]/);
});
