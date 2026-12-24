/**
 * macOS material behind each appearance. `hud` lets the most colour through and suits dark text. In dark
 * mode it turns light grey over a white window, where light text disappears, so `menu` is used instead.
 */
export const materialFor = (dark: boolean): 'hud' | 'menu' => (dark ? 'menu' : 'hud');

/** Dock icon that goes with each appearance. */
export const dockIconFor = (dark: boolean): string => `dock-${dark ? 'dark' : 'light'}.png`;

export type WindowOptions = Record<string, unknown>;

/**
 * Glass has to be requested when the window is created. Chromium decides at that moment whether the page
 * is opaque, and it never clears an opaque page between frames: turning the glass on later leaves ghosts.
 */
export function glassOptions(options: WindowOptions = {}, dark = false): WindowOptions {
  if (options.transparent || options.frame === false) return options;
  return { ...options, vibrancy: materialFor(dark), visualEffectState: 'active', backgroundColor: '#00000000' };
}

type OpenHandler = (details: unknown) => { overrideBrowserWindowOptions?: WindowOptions } | undefined;

/** Windows opened from the page, such as an editor moved to its own window, get their options through this handler. */
export const glassOpenHandler = (handler: OpenHandler, dark: () => boolean): OpenHandler => details => {
  const response = handler(details);
  if (!response?.overrideBrowserWindowOptions) return response;
  return { ...response, overrideBrowserWindowOptions: glassOptions(response.overrideBrowserWindowOptions, dark()) };
};
