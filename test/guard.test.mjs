import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { StartGuard } from '../dist/guard.mjs';

const guard = () => new StartGuard(join(mkdtempSync(join(tmpdir(), 'liquid-glass-')), 'starting'));

test('two failed starts in a row switch the glass off', () => {
  const g = guard();
  g.begin();
  assert.equal(g.tripped, false);
  g.begin();
  assert.equal(g.tripped, true);
});

test('a successful start clears earlier failures', () => {
  const g = guard();
  g.begin();
  g.succeed();
  g.begin();
  assert.equal(g.tripped, false);
});
