# Changelog

## Unreleased

- Text on the current line no longer looks doubled, with a frame around it, when VS Code runs in screen reader mode.

## 1.3.4

- Adapt plots displayed by the Jupyter Notebook Renderer as well as the VS Code built-in renderer.

## 1.3.3

- Transparent Matplotlib PNGs in notebooks adapt black and white labels and axes to Liquid Code Light and Dark without rerunning cells.
- Multiline selections use square corners by default so the highlight stops at the selected text on glass.

## 1.3.2

- Dialogs, menus, the settings window and search fields no longer show a second, tighter set of corners behind their own.

## 1.3.1

- Liquid Code is now under the MIT + No Claude licence (MITNC-1.0), across its whole history. The syntax themes from Ayu and VS Code stay under the MIT licence.

## 1.3.0

- New logo and Dock icons: a folded ribbon of glass, on a light or dark tile.

## 1.2.2

- Empty checkboxes are visible in light mode.
- Settings and other floating windows are fully solid, with no trace of the text behind them.

## 1.2.1

- Clean corners everywhere: no square shadow around the cards, no double outline in dark mode, no leftover from VS Code's own smaller corners.
- Active tabs are rounded capsules, and the terminal header is glass like the rest.
- Settings and other floating windows no longer let the text behind them show through.
- Links, badges, buttons and placeholders are readable in light mode.
- Scrollbars are floating pills. Dropdowns, notebook toolbars and the "+ Code" buttons match the glass.

## 1.2.0

- The Dock icon follows the light or dark appearance while VS Code runs. Set `liquidCode.dockIcon` to `false` to keep the VS Code icon.

## 1.1.0

- The project is now called Liquid Code. Settings and commands start with `liquidCode`, and the themes are Liquid Code Light and Liquid Code Dark. If you used 1.0.0, run its **Disable Glass and Restore VS Code** command and uninstall it before installing this version.
- Light mode lets much more of the desktop through.
- Notebook cells are translucent.
- Notebooks scroll at full frame rate again. A style rule made VS Code redo up to twenty times more work for each frame.

## 1.0.0

- Liquid Glass Light and Liquid Glass Dark themes.
- Native window material that follows the wallpaper and the windows behind VS Code.
- One-line, reversible patch with automatic repair after VS Code updates and a safe mode.
- `liquidGlass.clarity` setting, applied live.
