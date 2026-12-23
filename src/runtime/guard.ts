import { readFileSync, rmSync, writeFileSync } from 'node:fs';

const MAX_FAILED_STARTS = 2;

/**
 * Safe mode. Each start is counted until a window has loaded; after two starts in a row that never
 * got there, the glass stays off until it is enabled again.
 */
export class StartGuard {
  constructor(private readonly path: string) {}

  private failedStarts(): number {
    try {
      return Number(readFileSync(this.path, 'utf8')) || 0;
    } catch {
      return 0;
    }
  }

  get tripped(): boolean {
    return this.failedStarts() >= MAX_FAILED_STARTS;
  }

  /** Called when the first window is created: a second `code` process that hands over and exits never counts. */
  begin(): void {
    writeFileSync(this.path, String(this.failedStarts() + 1));
  }

  succeed(): void {
    rmSync(this.path, { force: true });
  }
}
