import electron, { BrowserWindow as NativeBrowserWindow, nativeTheme } from 'electron';
import { glassOptions, type WindowOptions } from './options';

/**
 * Stands in for the `electron` module inside VS Code's own main file only, through the resolve hook in
 * main.ts. Everything is passed through unchanged except the options of new windows.
 */
export * from 'electron';

export const BrowserWindow = new Proxy(NativeBrowserWindow, {
  construct: (target, [options]: [WindowOptions?]) => new target(glassOptions(options, nativeTheme.shouldUseDarkColors)),
});

export default new Proxy(electron, {
  get: (target, key) => (key === 'BrowserWindow' ? BrowserWindow : Reflect.get(target, key)),
});
