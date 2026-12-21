import { execFileSync, spawnSync } from 'node:child_process';
import { mkdir, mkdtemp, rename, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { build } from 'esbuild';
import { APP_NAME } from '../shared/brand';
import { tr } from '../shared/i18n';

if (process.platform !== 'darwin') throw new Error(tr('O atalho do escritório é compatível apenas com macOS.'));

const root = join(import.meta.dirname, '..');
const output = join(root, 'dist');
const product = `${APP_NAME} Web`;
const bundle = join(output, `${product}.app`);
await mkdir(output, { recursive: true });
const staging = await mkdtemp(join(output, '.web-launcher-'));
const stagedApp = join(staging, `${product}.app`);

try {
  const node = execFileSync('/usr/bin/which', ['node'], { encoding: 'utf8' }).trim();
  const script = [
    'on run',
    'try',
    'set launcher to POSIX path of (path to resource "launch.cjs")',
    `do shell script (quoted form of ${JSON.stringify(node)} & " " & quoted form of launcher)`,
    'on error errorMessage',
    `display alert ${JSON.stringify(product)} message errorMessage as critical`,
    'end try',
    'end run',
  ].join('\n');
  execFileSync('/usr/bin/osacompile', ['-o', stagedApp, '-e', script]);
  const contents = join(stagedApp, 'Contents');
  const resources = join(contents, 'Resources');
  await build({
    entryPoints: [join(root, 'scripts/macos-web-launcher.ts')],
    outfile: join(resources, 'launch.cjs'),
    bundle: true,
    format: 'cjs',
    platform: 'node',
    target: 'node22',
    define: { PROJECT_ROOT: JSON.stringify(root) },
  });

  const iconset = join(staging, 'Studio.iconset');
  const artwork = join(root, 'client/public/assets/brand/icon-512.png');
  await mkdir(iconset);
  for (const size of [16, 32, 128, 256, 512]) {
    for (const scale of [1, 2]) {
      const pixels = String(size * scale);
      const name = `icon_${size}x${size}${scale === 2 ? '@2x' : ''}.png`;
      execFileSync('/usr/bin/sips', ['-z', pixels, pixels, artwork, '--out', join(iconset, name)]);
    }
  }
  // osacompile supplies a named icon in Assets.car, which macOS prefers to the ICNS.
  await rm(join(resources, 'Assets.car'), { force: true });
  execFileSync('/usr/bin/iconutil', ['-c', 'icns', iconset, '-o', join(resources, 'applet.icns')]);

  const plist = join(contents, 'Info.plist');
  execFileSync('/usr/bin/plutil', ['-replace', 'CFBundleIdentifier', '-string', 'studio.maki.habblaud.web', plist]);
  const iconName = spawnSync('/usr/bin/plutil', ['-extract', 'CFBundleIconName', 'raw', plist], { stdio: 'ignore' });
  if (iconName.status === 0) execFileSync('/usr/bin/plutil', ['-remove', 'CFBundleIconName', plist]);
  execFileSync('/usr/bin/codesign', ['--force', '--sign', '-', stagedApp], { stdio: 'ignore' });
  await rm(bundle, { recursive: true, force: true });
  await rename(stagedApp, bundle);
  console.log(tr('Atalho do escritório criado em {0}.', [bundle]));
} finally {
  await rm(staging, { recursive: true, force: true });
}
