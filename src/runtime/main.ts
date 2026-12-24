import { app, BrowserWindow, nativeImage, nativeTheme } from 'electron';
import { readFileSync, watch } from 'node:fs';
import { registerHooks } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { StartGuard } from './guard';
import { dockIconFor, glassOpenHandler, materialFor } from './options';
import { parseConfig, tintCss } from './tint';

/**
 * Runs inside VS Code's main process, loaded by the patched line in `out/main.js` before the rest of
 * the application. Requests the macOS window material for each window and styles the workbench on top of it.
 */
const here = dirname(fileURLToPath(import.meta.url));
const guard = new StartGuard(join(here, 'starting'));
const injected = new WeakMap<BrowserWindow, string>();

function read(name: string): string {
  try {
    return readFileSync(join(here, name), 'utf8');
  } catch {
    return '';
  }
}

/** Gives VS Code's main file our `electron` stand-in; every other importer keeps the real module. */
function interceptWindowCreation(): void {
  registerHooks({
    resolve(specifier, context, next) {
      if (specifier === 'electron' && context.parentURL?.endsWith('/out/mainImpl.js')) {
        return { url: new URL('./electron-shim.mjs', import.meta.url).href, format: 'module', shortCircuit: true };
      }
      return next(specifier, context);
    },
  });
}

/**
 * VS Code repaints the window with the theme's solid background whenever it saves its splash colours.
 * That call is neutralised on this window. Returns a function that gives the solid background back.
 */
function holdTransparency(window: BrowserWindow): () => void {
  const setBackgroundColor = window.setBackgroundColor.bind(window);
  window.setBackgroundColor = () => setBackgroundColor('#00000000');
  return () => {
    window.setBackgroundColor = setBackgroundColor;
    window.setVibrancy(null);
    setBackgroundColor(nativeTheme.shouldUseDarkColors ? '#191a1b' : '#f8f9fa');
  };
}

const isWorkbench = (window: BrowserWindow): boolean => {
  const url = window.webContents.getURL();
  return url === 'about:blank' || /\/workbench\/workbench(-dev)?\.html/.test(url);
};

async function style(window: BrowserWindow): Promise<void> {
  if (window.isDestroyed() || !isWorkbench(window)) return;
  const previous = injected.get(window);
  injected.set(window, await window.webContents.insertCSS(`${read('glass.css')}\n${tintCss(parseConfig(read('config.json')))}`));
  if (previous) await window.webContents.removeInsertedCSS(previous);
}

const styleSafely = (window: BrowserWindow): void => void style(window).catch(() => {});

function follow(window: BrowserWindow): void {
  const dark = (): boolean => nativeTheme.shouldUseDarkColors;
  const useMaterial = (): void => window.setVibrancy(materialFor(dark()));
  const release = holdTransparency(window);
  const makeSolid = (): void => {
    nativeTheme.off('updated', useMaterial);
    release();
  };
  nativeTheme.on('updated', useMaterial);
  window.once('closed', () => nativeTheme.off('updated', useMaterial));
  const { webContents } = window;
  const setWindowOpenHandler = webContents.setWindowOpenHandler.bind(webContents);
  webContents.setWindowOpenHandler = handler => setWindowOpenHandler(glassOpenHandler(handler, dark));
  webContents.on('dom-ready', () => {
    injected.delete(window);
    if (isWorkbench(window)) styleSafely(window);
    else makeSolid();
  });
  webContents.on('did-finish-load', () => guard.succeed());
}

/**
 * Matches the Dock icon to the appearance. macOS only keeps it while VS Code runs, so the application's own
 * icon is never modified. An empty image gives that icon back.
 */
function followDockIcon(): () => void {
  let shown: string | undefined;
  const update = (): void => {
    const wanted = parseConfig(read('config.json')).dockIcon ? dockIconFor(nativeTheme.shouldUseDarkColors) : undefined;
    if (wanted === shown) return;
    const image = wanted ? nativeImage.createFromPath(join(here, wanted)) : nativeImage.createEmpty();
    if (wanted && image.isEmpty()) return;
    app.dock?.setIcon(image);
    shown = wanted;
  };
  nativeTheme.on('updated', update);
  void app.whenReady().then(update).catch(() => {});
  return update;
}

if (process.platform === 'darwin' && !guard.tripped) {
  interceptWindowCreation();
  const updateDockIcon = followDockIcon();

  let counted = false;
  app.on('browser-window-created', (_event, window) => {
    if (!counted) guard.begin();
    counted = true;
    follow(window);
  });

  let pending: NodeJS.Timeout | undefined;
  watch(here, (_event, file) => {
    if (file !== 'config.json' && file !== 'glass.css') return;
    clearTimeout(pending);
    pending = setTimeout(() => {
      BrowserWindow.getAllWindows().forEach(styleSafely);
      updateDockIcon();
    }, 80);
  });
}
