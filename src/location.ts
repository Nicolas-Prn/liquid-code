import { homedir } from 'node:os';
import { join } from 'node:path';

/** Stable folder shared by the extension, the command line and the patched VS Code. */
export const DATA_DIR = join(homedir(), 'Library', 'Application Support', 'Liquid Glass for VS Code');
export const RUNTIME_ENTRY = join(DATA_DIR, 'runtime', 'main.mjs');
export const CONFIG_FILE = join(DATA_DIR, 'runtime', 'config.json');
export const GUARD_FILE = join(DATA_DIR, 'runtime', 'starting');
export const BACKUP_DIR = join(DATA_DIR, 'backup');
export const DISABLED_FILE = join(DATA_DIR, 'disabled');
