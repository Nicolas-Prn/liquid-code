declare module 'electron' {
  type OpenHandler = (details: unknown) => { overrideBrowserWindowOptions?: Record<string, unknown> } | undefined;
  interface WebContents {
    getURL(): string;
    on(event: 'dom-ready' | 'did-finish-load', listener: () => void): void;
    insertCSS(css: string): Promise<string>;
    removeInsertedCSS(key: string): Promise<void>;
    setWindowOpenHandler(handler: OpenHandler): void;
  }
  export class BrowserWindow {
    constructor(options?: Record<string, unknown>);
    static getAllWindows(): BrowserWindow[];
    webContents: WebContents;
    isDestroyed(): boolean;
    once(event: 'closed', listener: () => void): void;
    setVibrancy(material: string | null): void;
    setBackgroundColor(color: string): void;
  }
  interface NativeImage {
    isEmpty(): boolean;
  }
  export const nativeImage: { createEmpty(): NativeImage; createFromPath(path: string): NativeImage };
  export const app: {
    on(event: 'browser-window-created', listener: (event: unknown, window: BrowserWindow) => void): void;
    whenReady(): Promise<void>;
    dock?: { setIcon(image: NativeImage): void };
  };
  export const nativeTheme: {
    readonly shouldUseDarkColors: boolean;
    on(event: 'updated', listener: () => void): void;
    off(event: 'updated', listener: () => void): void;
  };
  const electron: object;
  export default electron;
}
