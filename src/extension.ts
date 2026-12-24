import { spawn } from 'node:child_process';
import { join } from 'node:path';
import * as vscode from 'vscode';
import { RELAUNCH_SCRIPT, relaunchEnvironment } from './relaunch';
import { disableGlass, enableGlass, glassState, isDisabled, isPaused, refreshRuntime, writeConfig } from './glass';

const ENABLED_BEFORE = 'enabledBefore';
const APP_MANAGEMENT = 'x-apple.systempreferences:com.apple.preference.security?Privacy_AppBundles';

const settings = () => vscode.workspace.getConfiguration('liquidCode');
const currentConfig = () => ({ clarity: settings().get('clarity', 50), dockIcon: settings().get('dockIcon', true) });

/** Quits VS Code normally, so unsaved work is still protected, and reopens it once it has exited. */
async function restart(): Promise<void> {
  const app = join(vscode.env.appRoot, '..', '..', '..');
  spawn('/bin/sh', ['-c', RELAUNCH_SCRIPT, 'sh', String(process.ppid), app], {
    detached: true, stdio: 'ignore', env: relaunchEnvironment(process.env),
  }).unref();
  await vscode.commands.executeCommand('workbench.action.quit');
}

async function offerRestart(message: string): Promise<void> {
  if ((await vscode.window.showInformationMessage(message, 'Restart VS Code', 'Later')) === 'Restart VS Code') await restart();
}

async function reportFailure(error: unknown): Promise<void> {
  const detail = error instanceof Error ? error.message : String(error);
  const choice = await vscode.window.showWarningMessage(
    `Liquid Code could not modify VS Code, which keeps working normally. ${detail}`, 'Open App Management');
  if (choice) await vscode.env.openExternal(vscode.Uri.parse(APP_MANAGEMENT));
}

export async function activate(context: vscode.ExtensionContext): Promise<void> {
  const { appRoot } = vscode.env;
  const runtimeSource = join(context.extensionPath, 'dist', 'runtime');

  const command = (id: string, run: () => Promise<void>) =>
    context.subscriptions.push(vscode.commands.registerCommand(id, () => run().catch(reportFailure)));

  command('liquidCode.enable', async () => {
    const needsRestart = enableGlass(appRoot, runtimeSource);
    writeConfig(currentConfig());
    await context.globalState.update(ENABLED_BEFORE, true);
    if (needsRestart) await offerRestart('Glass is ready. Restart VS Code to see it.');
    else void vscode.window.showInformationMessage('Glass is already enabled.');
  });
  command('liquidCode.disable', async () => {
    if (disableGlass(appRoot)) await offerRestart('VS Code is back to its original files. Restart to finish.');
    else void vscode.window.showInformationMessage('VS Code is already unmodified.');
  });
  command('liquidCode.status', async () => {
    void vscode.window.showInformationMessage(`Liquid Code patch: ${glassState(appRoot)}. VS Code ${vscode.version}.`);
  });

  if (process.platform !== 'darwin') return;

  context.subscriptions.push(vscode.workspace.onDidChangeConfiguration(event => {
    if ((event.affectsConfiguration('liquidCode.clarity') || event.affectsConfiguration('liquidCode.dockIcon')) && glassState(appRoot) !== 'absent') {
      writeConfig(currentConfig());
    }
  }));

  try {
    const state = glassState(appRoot);
    if (isDisabled()) return;
    if (state === 'current' && isPaused()) {
      const choice = await vscode.window.showWarningMessage(
        'Liquid Code is paused because VS Code did not finish starting twice in a row.', 'Try Again');
      if (choice) await vscode.commands.executeCommand('liquidCode.enable');
    } else if (state === 'current') {
      refreshRuntime(runtimeSource);
      writeConfig(currentConfig());
      await context.globalState.update(ENABLED_BEFORE, true);
    } else if (state === 'outdated' || context.globalState.get(ENABLED_BEFORE)) {
      if (!settings().get('reapplyAfterUpdate', true)) return;
      enableGlass(appRoot, runtimeSource);
      writeConfig(currentConfig());
      void offerRestart('VS Code was updated and the glass is back in place. Restart when it suits you to see it.');
    } else if (!context.globalState.get('welcomed')) {
      await context.globalState.update('welcomed', true);
      const choice = await vscode.window.showInformationMessage(
        'Liquid Code can make the window translucent by adding one line to VS Code. It is reversible at any time.', 'Enable Glass', 'Colours Only');
      if (choice === 'Enable Glass') await vscode.commands.executeCommand('liquidCode.enable');
    }
  } catch (error) {
    await reportFailure(error);
  }
}
