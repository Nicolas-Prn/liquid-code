import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { addPatch, applyPatch, patchState, readState, removePatch, stripPatch } from '../dist/patch.mjs';

const ENTRY = '/Users/someone/Library/Application Support/Liquid Glass/runtime/main.mjs';
const ORIGINAL = 'const vscode = 1;\n//# sourceMappingURL=main.js.map\n';

function fakeApp(source = ORIGINAL) {
  const root = mkdtempSync(join(tmpdir(), 'liquid-glass-'));
  mkdirSync(join(root, 'out'));
  writeFileSync(join(root, 'out', 'main.js'), source);
  return { root, main: join(root, 'out', 'main.js'), backup: join(root, 'backup') };
}

test('removing the patch restores the original byte for byte', () => {
  const app = fakeApp();
  assert.equal(applyPatch(app.root, ENTRY, app.backup), true);
  assert.equal(readState(app.root, ENTRY), 'current');
  assert.equal(removePatch(app.root), true);
  assert.equal(readFileSync(app.main, 'utf8'), ORIGINAL);
});

test('applying twice changes nothing the second time', () => {
  const app = fakeApp();
  applyPatch(app.root, ENTRY, app.backup);
  const once = readFileSync(app.main, 'utf8');
  assert.equal(applyPatch(app.root, ENTRY, app.backup), false);
  assert.equal(readFileSync(app.main, 'utf8'), once);
});

test('a VS Code update is detected and patched again, with a backup of the new version only', () => {
  const app = fakeApp();
  applyPatch(app.root, ENTRY, app.backup);
  const updated = ORIGINAL.replace('1', '2');
  writeFileSync(app.main, updated);
  assert.equal(readState(app.root, ENTRY), 'absent');
  applyPatch(app.root, ENTRY, app.backup);
  assert.equal(readState(app.root, ENTRY), 'current');
  const backups = readdirSync(app.backup);
  assert.equal(backups.length, 1);
  assert.equal(readFileSync(join(app.backup, backups[0]), 'utf8'), updated);
});

test('a patch pointing at another runtime is reported as outdated and replaced', () => {
  const patched = addPatch(ORIGINAL, '/elsewhere/main.mjs');
  assert.equal(patchState(patched, ENTRY), 'outdated');
  assert.equal(stripPatch(addPatch(patched, ENTRY)), ORIGINAL);
});

test('a missing runtime never stops the patched file from running', async () => {
  const app = fakeApp('globalThis.started = true;\n');
  const patched = addPatch('globalThis.started = true;\n', join(app.root, 'missing.mjs'));
  const file = join(app.root, 'main.mjs');
  writeFileSync(file, patched);
  await import(file);
  await new Promise(resolve => setTimeout(resolve, 50));
  assert.equal(globalThis.started, true);
});
