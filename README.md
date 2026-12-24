<p align="center">
  <img src="docs/images/banner.png" alt="Liquid Code: VS Code over the coast of Big Sur, by day in light mode and by night in dark mode" width="100%">
</p>

<p align="center">
  <a href="https://github.com/Nicolas-Prn/liquid-code/releases/latest"><b>Download</b></a>
  &nbsp;·&nbsp; <a href="#install">Install</a>
  &nbsp;·&nbsp; <a href="#when-vs-code-updates">Updates</a>
  &nbsp;·&nbsp; <a href="#how-it-works">How it works</a>
  &nbsp;·&nbsp; <a href="#go-back-to-stock-vs-code">Go back</a>
</p>

Liquid Code gives VS Code on macOS a real translucent window, inspired by Liquid Glass. The sidebar, the editor, notebooks and the terminal take on the colours of your wallpaper and of the windows behind them, and follow light and dark mode. Your fonts stay as they are.

> [!IMPORTANT]
> This is an unofficial mod. A theme cannot make a VS Code window translucent, so Liquid Code adds one line to a file inside the app. Microsoft does not support that, and it breaks the app's signature seal until you remove it. [Going back](#go-back-to-stock-vs-code) restores the original file, byte for byte.

## Light and dark

| Light, with Ayu syntax colours | Dark, with VS Code's Dark 2026 colours |
| :---: | :---: |
| ![Editor in light mode](docs/images/editor-light.png) | ![Editor in dark mode](docs/images/editor-dark.png) |
| ![Notebook in light mode](docs/images/notebook-light.png) | ![Notebook in dark mode](docs/images/notebook-dark.png) |

The command palette, search box, menus and settings float above the code as thicker panes of glass.

<p align="center"><img src="docs/images/palette-light.png" alt="Command palette floating over a notebook" width="80%"></p>

## Install

You need macOS and VS Code 1.120 or later. Liquid Code is tested on VS Code 1.151 with macOS 27 on Apple silicon.

1. Download `liquid-code-1.2.2.vsix` from the [latest release](https://github.com/Nicolas-Prn/liquid-code/releases/latest).
2. In VS Code, run **Extensions: Install from VSIX…** from the command palette and pick the file.
3. Accept the offer to enable the glass, or run **Liquid Code: Enable Glass**, then restart VS Code.

If macOS blocks the change, allow VS Code in **System Settings › Privacy & Security › App Management** and run the command again.

To follow the system appearance, add this to your settings:

```json
"window.autoDetectColorScheme": true,
"workbench.preferredLightColorTheme": "Liquid Code Light",
"workbench.preferredDarkColorTheme": "Liquid Code Dark"
```

## Settings

| Setting | Default | What it does |
| --- | --- | --- |
| `liquidCode.clarity` | `50` | How much shows through, from `0` (nearly solid) to `100` (clearest). Applies immediately. |
| `liquidCode.dockIcon` | `true` | Shows the Liquid Code icon in the Dock while VS Code runs, in a light or dark version. Turn it off to keep the VS Code icon. Applies immediately. |
| `liquidCode.reapplyAfterUpdate` | `true` | Puts the glass back after a VS Code update. |

The extension also turns on VS Code's smooth scrolling and smooth caret by default. Your own settings take precedence.

If you turn on **Reduce transparency** in VS Code or macOS, the window becomes solid.

## When VS Code updates

You can update VS Code as usual.

- **An update removes the glass.** VS Code opens normally with a solid version of the theme. The extension puts the line back and offers a restart, which can wait.
- **An update breaks the glass.** Errors in the glass code are caught, so VS Code opens without it.
- **VS Code fails to start twice in a row.** The glass switches itself off, and VS Code tells you once it is open.

## Go back to stock VS Code

Run **Liquid Code: Disable Glass and Restore VS Code**, then restart. Do this before you uninstall the extension.

You can also reinstall VS Code over itself. Your settings and extensions are kept.

## How it works

```mermaid
flowchart LR
  A["VS Code starts"] --> B["One added line<br>loads the runtime"]
  B --> C["Window is created<br>with a macOS material"]
  C --> D["Stylesheet tints<br>the surfaces"]
  B -. "on any error" .-> E["Stock VS Code"]
```

- **The window** uses a macOS vibrancy material, which blurs what is behind it. It has to be requested when the window is created, so the runtime supplies the options at that moment, in memory. `out/main.js` is the only file changed on disk.
- **The surfaces** are tinted by one stylesheet, [`styles/glass.css`](styles/glass.css). It only applies while a Liquid Code theme is active.
- **The colours** are generated from the upstream themes by [`scripts/build-themes.mjs`](scripts/build-themes.mjs). Syntax colours are left untouched.

### Limits

- The material is macOS vibrancy, not Apple's `NSGlassEffectView`. That view needs a native module, which VS Code's signature does not allow it to load. There is no edge refraction.
- Light mode keeps Ayu's soft syntax colours, which have low contrast even on a solid background.
- Windows and Linux are not supported.

## Development

```sh
npm install
npm test
npm run package
```

To try a build without touching your own VS Code, copy the app and patch the copy:

```sh
cp -Rc "/Applications/Visual Studio Code.app" /tmp/Test.app
node dist/cli.mjs enable --app /tmp/Test.app
```

Issues and pull requests are welcome. If the glass stops working after an update, please include your VS Code version.

## Credits

Syntax colours come from [Ayu](https://github.com/ayu-theme/vscode-ayu) and [VS Code](https://github.com/microsoft/vscode), both under the MIT licence. See [NOTICE.md](NOTICE.md).

Liquid Code is source-available under the [MIT + No Claude licence](LICENSE) (MITNC-1.0): MIT terms for everyone except Anthropic, which gets no rights. It is not affiliated with Microsoft or Apple. Visual Studio Code is a trademark of Microsoft.
