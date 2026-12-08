import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

export interface ExecResult {
  stdout: string;
  stderr: string;
}

/**
 * Executes a binary safely without shell interpolation to prevent command injection.
 */
export async function safeExecFile(
  command: string,
  args: string[],
  options: { cwd?: string; timeoutMs?: number; maxBuffer?: number; env?: Record<string, string | undefined> } = {}
): Promise<ExecResult> {
  const { cwd, timeoutMs = 30_000, maxBuffer = 25 * 1024 * 1024, env } = options;

  const mergedEnv: NodeJS.ProcessEnv = {
    ...process.env,
    GIT_TERMINAL_PROMPT: '0',
    GCM_INTERACTIVE: 'never',
    LC_ALL: 'C',
    ...env,
  };

  const result = await execFileAsync(command, args, {
    cwd,
    timeout: timeoutMs,
    maxBuffer,
    windowsHide: true,
    env: mergedEnv,
  });

  return {
    stdout: result.stdout.toString(),
    stderr: result.stderr.toString(),
  };
}
