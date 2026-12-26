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

Matplotlib draws its plots on an opaque background. The notebooks above use the optional setting from [Transparent plots](#transparent-plots).

The command palette, search box and notifications float above the code as thicker panes of glass.

<p align="center"><img src="docs/images/palette-light.png" alt="Command palette floating over a notebook" width="80%"></p>

## Install

You need macOS and VS Code 1.120 or later. Liquid Code is tested on VS Code 1.151 with macOS 27 on Apple silicon.

1. Download the `.vsix` file from the [latest release](https://github.com/Nicolas-Prn/liquid-code/releases/latest).
2. In VS Code, run **Extensions: Install from VSIX…** from the command palette and pick the file.
3. Accept the offer to enable the glass, or run **Liquid Code: Enable Glass**, then restart VS Code.

If macOS blocks the change, allow VS Code in **System Settings › Privacy & Security › App Management** and run the command again.

To follow the system appearance, add this to your settings:

```json
"window.autoDetectColorScheme": true,
"workbench.preferredLightColorTheme": "Liquid Code Light",
"workbench.preferredDarkColorTheme": "Liquid Code Dark"
```

### Let an AI agent install it

If you use an agent that can run commands on your Mac, such as Claude Code, Codex or Cursor, paste this prompt. It asks before it changes anything, and leaves the restart to you.

```text
Install Liquid Code on my Mac. It is an unofficial mod that makes the VS Code window translucent:
https://github.com/Nicolas-Prn/liquid-code

Talk to me in my language, in plain words.

1. Read the README first. Then tell me what the mod changes and how to undo it, ask whether I want
   the glass and whether VS Code should follow the light and dark mode of macOS, and wait for my answer.
2. Check that this is a Mac and that "/Applications/Visual Studio Code.app" is version 1.120 or later.
   If VS Code is somewhere else, ask me where. If it is missing or too old, stop and tell me.
3. Get the latest release from https://api.github.com/repos/Nicolas-Prn/liquid-code/releases/latest
   Download its .vsix file to a temporary folder and check it against the sha256 "digest" given there.
   If they differ, stop.
4. Install the file:
   "/Applications/Visual Studio Code.app/Contents/Resources/app/bin/code" --install-extension <file>
5. Skip this step and step 7 if I only want the colours. Otherwise, enable the glass
   with the tool that comes with the extension. It runs on VS Code's own Node:
   ELECTRON_RUN_AS_NODE=1 "/Applications/Visual Studio Code.app/Contents/MacOS/Code" \
     ~/.vscode/extensions/nicolas-prn.liquid-code-<version>/dist/cli.mjs enable
   If VS Code is somewhere else, add: --app "<path to Visual Studio Code.app>"
   If macOS denies access, ask me to allow your app in System Settings > Privacy & Security >
   App Management, then try again. Do not use sudo and do not work around the protection.
6. Set the theme in "~/Library/Application Support/Code/User/settings.json". Back the file up first,
   and keep my other settings and comments.
   To follow macOS: "window.autoDetectColorScheme": true,
   "workbench.preferredLightColorTheme": "Liquid Code Light",
   "workbench.preferredDarkColorTheme": "Liquid Code Dark"
   Otherwise set "workbench.colorTheme" to the one of these two themes that I choose.
7. Run the command from step 5 with "status" instead of "enable". It should say "patch current".
8. Do not quit VS Code yourself. Ask me to save my work, quit it with Cmd+Q and open it again.

Finish with what you changed, and remind me how to go back: run "Liquid Code: Disable Glass and
Restore VS Code" from the command palette, before uninstalling the extension.
```

## Settings

| Setting | Default | What it does |
| --- | --- | --- |
| `liquidCode.clarity` | `50` | How much shows through, from `0` (nearly solid) to `100` (clearest). Applies immediately. |
| `liquidCode.dockIcon` | `true` | Shows the Liquid Code icon in the Dock while VS Code runs, in a light or dark version. Turn it off to keep the VS Code icon. Applies immediately. |
| `liquidCode.reapplyAfterUpdate` | `true` | Puts the glass back after a VS Code update. |

The extension also turns on VS Code's smooth scrolling and smooth caret by default. Your own settings take precedence.

If you turn on **Reduce transparency** in VS Code or macOS, the window becomes solid.

### Transparent plots

A Matplotlib plot is an image with its own background, so the glass cannot show through it. To make that background transparent in notebooks, add this to your settings, restart the kernel and run the cells again:

```json
"jupyter.themeMatplotlibPlots": true,
"jupyter.runStartupCommands": [
  "try:",
  "    import matplotlib as _mpl",
  "    from matplotlib_inline.config import InlineBackend as _ib",
  "    _mpl.rcParams['axes.facecolor'] = 'none'",
  "    _ib.instance().print_figure_kwargs = {'bbox_inches': 'tight', 'facecolor': 'none'}",
  "    del _mpl, _ib",
  "except Exception:",
  "    pass"
]
```

- Pictures shown with `imshow` stay opaque, and files written with `savefig` keep their background.
- Liquid Code Light and Dark adapt thin black or white strokes in transparent Matplotlib PNGs as you switch themes, including saved outputs. The notebook and exported files keep their original colours.
- This is a pixel-based approximation. Thin black or white data marks can change too. Opaque plots, SVGs, PNGs without Matplotlib metadata and images over 12 megapixels are left alone.

### Text selection

Liquid Code defaults `editor.roundedSelection` to `false`. VS Code normally masks the inside corners of multiline selections with the editor background. On glass those masks become transparent and expose extra highlighting. An explicit editor setting overrides this default.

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
