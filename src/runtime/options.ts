/** `menu` keeps the colours of the desktop while staying calm enough for text over pure white or black. */
const MATERIAL = 'menu';

export type WindowOptions = Record<string, unknown>;

/**
 * Glass has to be requested when the window is created. Chromium decides at that moment whether the page
 * is opaque, and it never clears an opaque page between frames: turning the glass on later leaves ghosts.
 */
export function glassOptions(options: WindowOptions = {}): WindowOptions {
  if (options.transparent || options.frame === false) return options;
  return { ...options, vibrancy: MATERIAL, visualEffectState: 'active', backgroundColor: '#00000000' };
}

type OpenHandler = (details: unknown) => { overrideBrowserWindowOptions?: WindowOptions } | undefined;

/** Windows opened from the page, such as an editor moved to its own window, get their options through this handler. */
export const glassOpenHandler = (handler: OpenHandler): OpenHandler => details => {
  const response = handler(details);
  if (!response?.overrideBrowserWindowOptions) return response;
  return { ...response, overrideBrowserWindowOptions: glassOptions(response.overrideBrowserWindowOptions) };
};
