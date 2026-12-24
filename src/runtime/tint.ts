export interface GlassConfig {
  clarity: number;
  dockIcon: boolean;
}

export const DEFAULT_CONFIG: GlassConfig = { clarity: 50, dockIcon: true };

/**
 * Opacity of each surface at clarity 0, 50 and 100. The editor always keeps the strongest tint so
 * that code stays legible; the shell is almost bare so that light and colour come through.
 */
const RANGES = {
  light: { shell: [0.85, 0.05, 0], panel: [0.9, 0.2, 0.04], editor: [0.96, 0.62, 0.25], overlay: [0.95, 0.6, 0.42] },
  dark: { shell: [0.85, 0.26, 0], panel: [0.9, 0.2, 0.04], editor: [0.95, 0.62, 0.4], overlay: [0.95, 0.56, 0.38] },
} as const;

export function parseConfig(text: string): GlassConfig {
  try {
    const { clarity, dockIcon } = JSON.parse(text) as Partial<GlassConfig>;
    return {
      clarity: typeof clarity === 'number' && Number.isFinite(clarity) ? Math.min(100, Math.max(0, clarity)) : DEFAULT_CONFIG.clarity,
      dockIcon: typeof dockIcon === 'boolean' ? dockIcon : DEFAULT_CONFIG.dockIcon,
    };
  } catch {}
  return DEFAULT_CONFIG;
}

function alphaAt([solid, balanced, clear]: readonly [number, number, number], clarity: number): number {
  return clarity <= 50 ? solid + (balanced - solid) * (clarity / 50) : balanced + (clear - balanced) * ((clarity - 50) / 50);
}

/** Turns the clarity setting into the custom properties read by glass.css. */
export function tintCss({ clarity }: Pick<GlassConfig, 'clarity'>): string {
  return Object.entries(RANGES)
    .map(([mode, surfaces]) => {
      const properties = Object.entries(surfaces)
        .map(([name, stops]) => `--lg-${name}-alpha:${alphaAt(stops, clarity).toFixed(3)}`)
        .join(';');
      return `.monaco-workbench[class*="themes-liquid-code-${mode}"]{${properties}}`;
    })
    .join('\n');
}
