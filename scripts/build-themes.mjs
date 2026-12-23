import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { overrides } from './theme-overrides.mjs';

/** Parses the JSONC dialect used by VS Code themes. */
export function parseJsonc(text) {
  const withoutComments = text.replace(/("(?:\\.|[^"\\])*")|\/\/[^\n]*|\/\*[\s\S]*?\*\//g, (_, string) => string ?? '');
  return JSON.parse(withoutComments.replace(/("(?:\\.|[^"\\])*")|,(?=\s*[}\]])/g, (_, string) => string ?? ''));
}

/** Loads a theme and flattens its chain of `include` files, parents first. */
export function loadTheme(path) {
  const theme = parseJsonc(readFileSync(path, 'utf8'));
  const parent = theme.include ? loadTheme(join(dirname(path), theme.include)) : {};
  return {
    colors: { ...parent.colors, ...theme.colors },
    tokenColors: [...(parent.tokenColors ?? []), ...(theme.tokenColors ?? [])],
    semanticTokenColors: { ...parent.semanticTokenColors, ...theme.semanticTokenColors },
  };
}

const variants = [
  { name: 'Liquid Glass Light', type: 'light', source: 'ayu-light.json', output: 'liquid-glass-light.json' },
  { name: 'Liquid Glass Dark', type: 'dark', source: '2026-dark.json', output: 'liquid-glass-dark.json' },
];

for (const { name, type, source, output } of variants) {
  const upstream = loadTheme(join('themes/upstream', source));
  const theme = {
    $schema: 'vscode://schemas/color-theme',
    name,
    type,
    semanticHighlighting: true,
    colors: { ...upstream.colors, ...overrides[type] },
    tokenColors: upstream.tokenColors,
    semanticTokenColors: upstream.semanticTokenColors,
  };
  writeFileSync(join('themes', output), JSON.stringify(theme, null, 2) + '\n');
}
