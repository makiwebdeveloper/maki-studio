import { execFileSync, spawn } from 'node:child_process';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { normalizeLocale, setLocale, tr } from '../shared/i18n';

declare const PROJECT_ROOT: string;

const origin = 'http://127.0.0.1:4747';

async function serverIsReady(): Promise<boolean> {
  try {
    const response = await fetch(`${origin}/api/health`, {
      redirect: 'error',
      signal: AbortSignal.timeout(600),
    });
    if (!response.ok) return false;
    const health = await response.json();
    return health?.ok === true && typeof health.version === 'string' && Array.isArray(health.sources) && Array.isArray(health.accounts);
  } catch {
    return false;
  }
}

async function startOffice(): Promise<void> {
  if (await serverIsReady()) return;
  const child = spawn(process.execPath, [join(PROJECT_ROOT, 'dist/server/index.js')], {
    cwd: PROJECT_ROOT,
    detached: true,
    stdio: 'ignore',
    env: {
      ...process.env,
      PATH: [process.env.PATH, join(homedir(), '.local/bin'), '/opt/homebrew/bin', '/usr/local/bin', '/usr/bin', '/bin'].filter(Boolean).join(':'),
      HABBLAUD_HOST: '127.0.0.1',
      HABBLAUD_PORT: '4747',
      HABBLAUD_WEB_LAUNCHER: '1',
      HABBLAUD_REMOTE_USER: '',
      HABBLAUD_REMOTE_PASSWORD: '',
      HABBLAUD_REMOTE_PASSWORD_HASH: '',
      HABBLAUD_WORLD: '0',
      HABBLAUD_PUSH: '0',
      HABBLAUD_UPDATE_CHECK: '0',
    },
  });
  let failed = false;
  child.on('error', () => { failed = true; });
  child.unref();

  for (let attempt = 0; attempt < 40; attempt++) {
    await delay(250);
    if (await serverIsReady()) return;
    if (failed || child.exitCode !== null || child.signalCode !== null) break;
  }
  if (child.exitCode === null && child.signalCode === null) child.kill('SIGTERM');
  throw new Error(tr('Não foi possível iniciar o escritório na porta 4747. Verifique se outro aplicativo está usando a porta.'));
}

setLocale(normalizeLocale(Intl.DateTimeFormat().resolvedOptions().locale) ?? 'en');
void startOffice()
  .then(() => {
    try {
      execFileSync('/usr/bin/open', [origin], { stdio: 'ignore' });
    } catch {
      throw new Error(tr('Não foi possível abrir o escritório.'));
    }
  })
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : tr('Não foi possível abrir o escritório.'));
    process.exitCode = 1;
  });
