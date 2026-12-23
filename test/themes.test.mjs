import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { loadTheme } from '../scripts/build-themes.mjs';

const theme = name => JSON.parse(readFileSync(`themes/liquid-glass-${name}.json`, 'utf8'));

for (const [name, source] of [['light', 'ayu-light.json'], ['dark', '2026-dark.json']]) {
  test(`${name} keeps the upstream syntax colours untouched`, () => {
    const upstream = loadTheme(`themes/upstream/${source}`);
    const built = theme(name);
    assert.deepEqual(built.tokenColors, upstream.tokenColors);
    assert.equal(built.colors['editor.foreground'], upstream.colors['editor.foreground']);
  });

  test(`${name} stays solid on its own, for when the glass is off`, () => {
    const { colors } = theme(name);
    for (const key of ['editor.background', 'sideBar.background', 'panel.background', 'terminal.background', 'quickInput.background']) {
      assert.match(colors[key], /^#[0-9a-f]{6}$/i, key);
    }
  });
}
