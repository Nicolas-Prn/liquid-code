import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { chmodSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { RELAUNCH_SCRIPT, relaunchEnvironment } from '../dist/relaunch.mjs';

test('waits for VS Code to exit and retries while macOS refuses to open it', () => {
  const folder = mkdtempSync(join(tmpdir(), 'relaunch-'));
  const log = join(folder, 'log');
  const open = join(folder, 'open');
  writeFileSync(open, `#!/bin/sh\nkill -0 "$OLD" 2>/dev/null && echo early >> "${log}"\necho "$*" >> "${log}"\n[ "$(wc -l < "${log}")" -ge 3 ]\n`);
  chmodSync(open, 0o755);
  const orphan = spawnSync('/bin/sh', ['-c', 'sleep 0.6 >/dev/null 2>&1 & echo $!'], { encoding: 'utf8' }).stdout.trim();
  const result = spawnSync('/bin/sh', ['-c', RELAUNCH_SCRIPT, 'sh', orphan, '/Applications/Some App.app'], {
    env: { ...process.env, OLD: orphan, PATH: `${folder}:${process.env.PATH}` },
  });
  assert.equal(result.status, 0);
  assert.deepEqual(readFileSync(log, 'utf8').trim().split('\n'), Array(3).fill('-a /Applications/Some App.app'));
});

test('does not pass the variables of VS Code to the new instance', () => {
  const env = { HOME: '/Users/someone', PATH: '/bin', ELECTRON_RUN_AS_NODE: '1', VSCODE_ESM_ENTRYPOINT: 'x' };
  assert.deepEqual(relaunchEnvironment(env), { HOME: '/Users/someone', PATH: '/bin' });
});
