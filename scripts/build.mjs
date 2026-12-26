import { build } from 'esbuild';
import { cpSync, rmSync } from 'node:fs';

rmSync('dist', { recursive: true, force: true });

const shared = { bundle: true, platform: 'node', target: 'node22', logLevel: 'info' };

await Promise.all([
  build({ ...shared, entryPoints: ['src/extension.ts'], outfile: 'dist/extension.js', format: 'cjs', external: ['vscode'] }),
  build({ ...shared, entryPoints: ['src/cli.ts'], outfile: 'dist/cli.mjs', format: 'esm', banner: { js: '#!/usr/bin/env node' } }),
  build({ ...shared, entryPoints: ['src/patch.ts'], outfile: 'dist/patch.mjs', format: 'esm' }),
  build({ ...shared, entryPoints: ['src/relaunch.ts'], outfile: 'dist/relaunch.mjs', format: 'esm' }),
  build({ ...shared, entryPoints: ['src/runtime/guard.ts'], outfile: 'dist/guard.mjs', format: 'esm' }),
  build({ ...shared, entryPoints: ['src/runtime/tint.ts'], outfile: 'dist/tint.mjs', format: 'esm' }),
  build({ ...shared, entryPoints: ['src/runtime/options.ts'], outfile: 'dist/options.mjs', format: 'esm' }),
  build({ ...shared, entryPoints: ['src/runtime/electron-shim.ts'], outfile: 'dist/runtime/electron-shim.mjs', format: 'esm', external: ['electron'] }),
  build({ ...shared, entryPoints: ['src/runtime/main.ts'], outfile: 'dist/runtime/main.mjs', format: 'esm', external: ['electron'] }),
]);
cpSync('styles/glass.css', 'dist/runtime/glass.css');
for (const icon of ['dock-light.png', 'dock-dark.png']) cpSync(`media/${icon}`, `dist/runtime/${icon}`);
await build({ entryPoints: ['src/plots.mjs', 'src/jupyter.mjs'], bundle: true, format: 'esm', outdir: 'dist' });
