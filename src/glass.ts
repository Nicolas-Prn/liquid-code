import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { StartGuard } from './runtime/guard';
import type { GlassConfig } from './runtime/tint';
import { applyPatch, installRuntime, readState, removePatch, type PatchState } from './patch';
import { BACKUP_DIR, CONFIG_FILE, DATA_DIR, DISABLED_FILE, GUARD_FILE, RUNTIME_ENTRY } from './location';

/** Installs the runtime and patches VS Code. Returns whether a restart is needed. */
export function enableGlass(appRoot: string, runtimeSource: string): boolean {
  installRuntime(runtimeSource, RUNTIME_ENTRY);
  const wasOff = existsSync(DISABLED_FILE) || isPaused();
  rmSync(DISABLED_FILE, { force: true });
  rmSync(GUARD_FILE, { force: true });
  return applyPatch(appRoot, RUNTIME_ENTRY, BACKUP_DIR) || wasOff;
}

/** Gives VS Code its original file back and remembers the choice across updates. */
export function disableGlass(appRoot: string): boolean {
  mkdirSync(DATA_DIR, { recursive: true });
  writeFileSync(DISABLED_FILE, '');
  return removePatch(appRoot);
}

/** Whether safe mode switched the glass off after repeated failed starts. */
export const isPaused = (): boolean => new StartGuard(GUARD_FILE).tripped;
export const isDisabled = (): boolean => existsSync(DISABLED_FILE);
export const refreshRuntime = (runtimeSource: string): void => installRuntime(runtimeSource, RUNTIME_ENTRY);
export const glassState = (appRoot: string): PatchState => readState(appRoot, RUNTIME_ENTRY);

export function writeConfig(config: GlassConfig): void {
  writeFileSync(CONFIG_FILE, JSON.stringify(config));
}
