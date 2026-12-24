import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';

/**
 * The whole modification made to VS Code: one marked line at the start of `out/main.js`.
 *
 * It has to come first because the file ends by loading the rest of the application. The import's failure is
 * swallowed, so a missing, broken or incompatible runtime leaves VS Code exactly as Microsoft ships it. No file covered by VS Code's own
 * integrity checksums is touched.
 */
const START = '/* liquid-code:start */';
const END = '/* liquid-code:end */';
const BLOCK = /\/\* liquid-code:start \*\/[\s\S]*?\/\* liquid-code:end \*\/\n/g;

export type PatchState = 'absent' | 'current' | 'outdated';

export const mainFile = (appRoot: string): string => join(appRoot, 'out', 'main.js');

export function patchLine(runtimeEntry: string): string {
  return `${START}await import(${JSON.stringify(pathToFileURL(runtimeEntry).href)}).catch(() => {});${END}\n`;
}

export const stripPatch = (source: string): string => source.replace(BLOCK, '');

export const addPatch = (source: string, runtimeEntry: string): string => patchLine(runtimeEntry) + stripPatch(source);

export function patchState(source: string, runtimeEntry: string): PatchState {
  if (!source.includes(START)) return 'absent';
  return source === addPatch(source, runtimeEntry) ? 'current' : 'outdated';
}

export const readState = (appRoot: string, runtimeEntry: string): PatchState =>
  patchState(readFileSync(mainFile(appRoot), 'utf8'), runtimeEntry);

/** Replaces the file in one step, so an interruption can never leave VS Code with half a file. */
function replaceFile(path: string, content: string): void {
  const temporary = `${path}.liquid-code-tmp`;
  try {
    writeFileSync(temporary, content, { mode: statSync(path).mode });
    renameSync(temporary, path);
  } finally {
    rmSync(temporary, { force: true });
  }
}

/** Adds or refreshes the patch, keeping a copy of the original file. Returns whether anything changed. */
export function applyPatch(appRoot: string, runtimeEntry: string, backupDir: string): boolean {
  const path = mainFile(appRoot);
  const source = readFileSync(path, 'utf8');
  if (patchState(source, runtimeEntry) === 'current') return false;
  const original = stripPatch(source);
  const backup = join(backupDir, `main.${createHash('sha256').update(original).digest('hex').slice(0, 12)}.js`);
  if (!existsSync(backup)) {
    rmSync(backupDir, { recursive: true, force: true });
    mkdirSync(backupDir, { recursive: true });
    writeFileSync(backup, original);
  }
  replaceFile(path, addPatch(original, runtimeEntry));
  return true;
}

/** Removes the patch and gives back the original file, byte for byte. Returns whether anything changed. */
export function removePatch(appRoot: string): boolean {
  const path = mainFile(appRoot);
  const source = readFileSync(path, 'utf8');
  const original = stripPatch(source);
  if (original === source) return false;
  replaceFile(path, original);
  return true;
}

/** Copies the runtime out of the versioned extension folder so the patched path survives extension updates. */
export function installRuntime(sourceDir: string, runtimeEntry: string): void {
  const target = dirname(runtimeEntry);
  mkdirSync(target, { recursive: true });
  for (const file of ['glass.css', 'dock-light.png', 'dock-dark.png', 'electron-shim.mjs', 'main.mjs']) copyFileSync(join(sourceDir, file), join(target, file));
}
