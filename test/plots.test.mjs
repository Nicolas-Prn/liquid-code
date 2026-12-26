import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { isPlot, recolor } from '../src/plots.mjs';

test('only opt into bounded RGBA images with a Matplotlib software marker', () => {
  const png = Buffer.alloc(80);
  png.writeUInt32BE(13, 8);
  png.write('IHDR', 12);
  png.writeUInt32BE(1200, 16);
  png.writeUInt32BE(600, 20);
  png[25] = 6;
  png.writeUInt32BE(19, 33);
  png.write('tEXtSoftware\0Matplotlib', 37);
  assert.ok(isPlot(png));
  assert.ok(!isPlot(png.subarray(0, 52)));
  png.write('IDAT', 37);
  assert.ok(!isPlot(png));
  png.write('tEXt', 37);
  png.writeUInt32BE(50000, 20);
  assert.ok(!isPlot(png));
});

test('theme changes preserve alpha, colours and opaque photos, including edges', () => {
  const data = new Uint8ClampedArray(40 * 40 * 4);
  const image = { data, width: 40, height: 40 };
  const at = (x, y) => 4 * (40 * y + x);
  for (let i = 1; i < 39; i++) {
    data[at(i, 8) + 3] = 255;
    data[at(8, i) + 3] = 255;
  }
  for (let y = 15; y < 35; y++) {
    for (let x = 15; x < 35; x++) data[at(x, y) + 3] = 255;
  }
  data.set([0, 0, 0, 102], at(3, 5));
  data.set([0, 70, 200, 255], at(4, 5));
  const original = data.slice();
  assert.ok(recolor(image, true));
  assert.equal(data[at(8, 8)], 255);
  assert.deepEqual([...data.slice(at(3, 5), at(5, 5))], [255, 255, 255, 102, 0, 70, 200, 255]);
  for (let y = 15; y < 35; y++) assert.deepEqual(data.slice(at(15, y), at(35, y)), original.slice(at(15, y), at(35, y)));
  assert.ok(recolor(image, false));
  assert.deepEqual(data, original);
  data.fill(255);
  data.set([0, 0, 0, 255], at(2, 2));
  assert.equal(recolor(image, true), false);
});

test('Monaco does not paint corner fillers beyond multiline selections by default', () => {
  const manifest = JSON.parse(readFileSync('package.json', 'utf8'));
  assert.equal(manifest.contributes.configurationDefaults['editor.roundedSelection'], false);
});

test('both VS Code and Jupyter renderers have a Liquid Code hook', () => {
  const manifest = JSON.parse(readFileSync('package.json', 'utf8'));
  const hooks = manifest.contributes.notebookRenderer;
  for (const id of ['vscode.builtin-renderer', 'jupyter-notebook-renderer']) {
    const hook = hooks.find(h => h.entrypoint.extends === id);
    assert.ok(hook, id);
    assert.ok(readFileSync(hook.entrypoint.path, 'utf8').includes(id));
  }
});

test('late Jupyter image mounts and replacements release their listeners', async t => {
  const { extend } = await import('../src/plots.mjs');
  const callbacks = [];
  class Observer {
    constructor(callback) { callbacks.push(callback); }
    observe() {}
    disconnect() { callbacks.pop(); }
  }
  t.after(() => { delete globalThis.MutationObserver; delete globalThis.document; });
  globalThis.MutationObserver = Observer;
  globalThis.document = { body: {} };
  const renderer = { renderOutputItem() {} };
  await extend({ getRenderer: () => renderer }, 'jupyter-notebook-renderer');
  const png = Buffer.alloc(80);
  png.writeUInt32BE(13, 8);
  png.writeUInt32BE(64, 16);
  png.writeUInt32BE(64, 20);
  png[25] = 6;
  png.writeUInt32BE(19, 33);
  png.write('tEXtSoftware\0Matplotlib', 37);
  let image;
  const mounted = new Set();
  const mount = src => ({
    src, addEventListener() { mounted.add(src); }, removeEventListener() { mounted.delete(src); },
  });
  await renderer.renderOutputItem({ id: 'a', mime: 'image/png', data: () => png }, { querySelector: () => image });
  image = mount('first');
  callbacks[1]();
  assert.deepEqual([...mounted], ['first']);
  image = mount('second');
  callbacks[1]();
  assert.deepEqual([...mounted], ['second']);
  renderer.disposeOutputItem('a');
  assert.equal(mounted.size, 0);
  assert.equal(callbacks.length, 1);
});
