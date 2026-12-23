/**
 * Shell script that waits for process `$1` to exit, then opens the application at `$2`.
 *
 * macOS refuses to open an application that has only just exited (error -600), so opening is retried
 * for a few seconds.
 */
export const RELAUNCH_SCRIPT = `
for _ in $(seq 600); do kill -0 "$1" 2>/dev/null || break; sleep 0.2; done
kill -0 "$1" 2>/dev/null && exit 1
for _ in $(seq 40); do open -a "$2" && exit 0; sleep 0.25; done
exit 1`;

/**
 * Environment for the relaunch, without the variables VS Code sets for its own processes.
 *
 * `open` hands its environment to the application, and `ELECTRON_RUN_AS_NODE` would make VS Code start
 * as plain Node and exit at once.
 */
export const relaunchEnvironment = (env: NodeJS.ProcessEnv): NodeJS.ProcessEnv =>
  Object.fromEntries(Object.entries(env).filter(([name]) => !/^(ELECTRON|VSCODE)_/.test(name)));
