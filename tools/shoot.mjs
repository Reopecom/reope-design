// Screenshots the review comps and the component previews in both themes, both densities and forced colours.
// Run `npm run build` first. Usage: node tools/shoot.mjs <outDir> [name-filter]
import { mkdirSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { launch } from './cdp.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const [outDir, filter = ''] = process.argv.slice(2);
if (!outDir) throw new Error('usage: node tools/shoot.mjs <outDir> [name-filter]');
mkdirSync(outDir, { recursive: true });

// [file, width, height]: comps at the sizes index.html shows them, previews at a docked pane and a page width.
const comps = [['toolmaker-panel.html', 360, 660], ['toolmaker-panel.html', 320, 660], ['toolmaker-states.html', 1040, 520],
  ['wpf-tool.html', 900, 610], ['states.html', 1700, 850], ['dokk-admin.html', 1280, 820]].map(([f, w, h]) => [join(root, 'review/comps', f), w, h]);
const previewDir = join(root, 'packages/web/previews');
const previews = (() => { try { return readdirSync(previewDir).filter((f) => f.endsWith('.html')); } catch { return []; } })()
  .flatMap((f) => [[join(previewDir, f), 320, 900], [join(previewDir, f), 900, 900]]);

const browser = await launch();
try {
  for (const [file, width, height] of [...comps, ...previews]) {
    const name = file.split(/[\\/]/).pop().replace('.html', '');
    if (!name.includes(filter)) continue;
    const runs = [['light', 'comfortable'], ['dark', 'comfortable'], ['light', 'compact'], ['dark', 'compact']]
      .map(([t, d]) => ({ t, d, fc: false })).concat([{ t: 'light', d: 'compact', fc: true }]);
    for (const { t, d, fc } of runs) {
      const url = `${pathToFileURL(file)}?t=${t}&density=${d}`;
      const page = await browser.open(url, { width, height, theme: t, forcedColors: fc });
      const shot = join(outDir, `${name}-${width}-${t}-${d}${fc ? '-forced' : ''}.png`);
      await page.screenshot(shot);
      await page.close();
      console.log(shot);
    }
  }
} finally {
  await browser.close();
}
