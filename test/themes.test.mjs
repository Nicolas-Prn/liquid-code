import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { loadTheme } from '../scripts/build-themes.mjs';

const theme = name => JSON.parse(readFileSync(`themes/liquid-code-${name}.json`, 'utf8'));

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

const luminance = hex => {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(c => (c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4));
  return .2126 * r + .7152 * g + .0722 * b;
};
const contrast = (a, b) => (Math.max(luminance(a), luminance(b)) + .05) / (Math.min(luminance(a), luminance(b)) + .05);

for (const name of ['light', 'dark']) {
  test(`${name} keeps links, badges and buttons readable`, () => {
    const { colors } = theme(name);
    assert.ok(contrast(colors['textLink.foreground'], colors['editor.background']) >= 4.5, 'links');
    for (const part of ['button', 'badge', 'activityBarBadge']) {
      assert.ok(contrast(colors[`${part}.foreground`], colors[`${part}.background`]) >= 4.4, part);
    }
  });
}
