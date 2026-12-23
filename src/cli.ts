import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { disableGlass, enableGlass, glassState } from './glass';

const [command, ...rest] = process.argv.slice(2);
const appFlag = rest.indexOf('--app');
const appPath = (appFlag >= 0 && rest[appFlag + 1]) || '/Applications/Visual Studio Code.app';
const appRoot = join(appPath, 'Contents', 'Resources', 'app');

try {
  if (command === 'enable') {
    const changed = enableGlass(appRoot, join(dirname(fileURLToPath(import.meta.url)), 'runtime'));
    console.log(changed ? 'Glass enabled. Quit and reopen VS Code.' : 'Glass is already enabled.');
  } else if (command === 'disable') {
    console.log(disableGlass(appRoot) ? 'VS Code restored. Quit and reopen it.' : 'VS Code is already unmodified.');
  } else if (command === 'status') {
    console.log(`${appPath}: patch ${glassState(appRoot)}`);
  } else {
    console.log('Usage: cli.mjs <enable|disable|status> [--app <path to VS Code.app>]');
    process.exitCode = command ? 1 : 0;
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  console.error('If macOS denied access, allow this app in System Settings > Privacy & Security > App Management.');
  process.exitCode = 1;
}
