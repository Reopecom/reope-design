// Resolves tokens/, fails on contrast or naming problems, and writes every platform output to dist/.
import { mkdirSync, writeFileSync, readFileSync, readdirSync, copyFileSync, existsSync, rmSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { resolveTokens } from './resolve.mjs';
import { checkContrast } from './contrast.mjs';
import { checkUnique, toCSharpName, toCamel } from './names.mjs';
import { css } from './formats/css.mjs';
import { ts, tokensJs, tokensDts } from './formats/ts.mjs';
import { csharp } from './formats/csharp.mjs';
import { artifact } from './formats/artifact.mjs';
import { designManual } from './formats/design-manual.mjs';
import { brandBook } from './formats/brand-book.mjs';
import { reopeCss, FONTS as WEB_FONTS } from './formats/web.mjs';
import { standalonePreview } from './formats/preview.mjs';
import { designMd } from './formats/design-md.mjs';

const BOOK = fileURLToPath(new URL('../docs/artifact/README.md', import.meta.url));
const MANUAL = fileURLToPath(new URL('../docs/manual', import.meta.url));
const FONTS = fileURLToPath(new URL('../fonts', import.meta.url));
const WEB = fileURLToPath(new URL('../packages/web', import.meta.url));
const LUCIDE = fileURLToPath(new URL('../node_modules/lucide-static', import.meta.url));
const LOGO = fileURLToPath(new URL('../review/comps/reope-logo-small.png', import.meta.url));

export function build({ tokensDir, outDir, bookPath = BOOK, manualDir = MANUAL, webOutDir, previewsDir, designDir }) {
  const resolved = resolveTokens(tokensDir);
  const pairs = JSON.parse(readFileSync(join(tokensDir, 'contrast-pairs.json'), 'utf8'));
  const failures = checkContrast(resolved, pairs);
  if (failures.length)
    throw new Error(`Contrast failures:\n${failures.map((f) => `  ${f.fg} on ${f.bg} in ${f.theme}: ${f.ratio} < ${f.min}`).join('\n')}`);
  const names = resolved.tokens.map((t) => t.name);
  checkUnique(names, toCSharpName);
  checkUnique(names, toCamel);

  mkdirSync(join(outDir, 'artifact'), { recursive: true });
  mkdirSync(join(outDir, 'design-manual'), { recursive: true });
  writeFileSync(join(outDir, 'reope-tokens.css'), css(resolved));
  writeFileSync(join(outDir, 'tokens.ts'), ts(resolved));
  writeFileSync(join(outDir, 'ReopeTokens.g.cs'), csharp(resolved));
  writeFileSync(join(outDir, 'artifact/tokens.json'), JSON.stringify(artifact(resolved), null, 2) + '\n');
  writeFileSync(join(outDir, 'design-manual/color.json'), JSON.stringify(designManual(resolved), null, 2) + '\n');
  const manual = readdirSync(manualDir).filter((f) => f.endsWith('.md')).sort().map((f) => readFileSync(join(manualDir, f), 'utf8'));
  writeFileSync(join(outDir, 'artifact/README.md'), brandBook(readFileSync(bookPath, 'utf8'), resolved, manual));
  // Emptied first: the WPF project embeds every dist/fonts/*.ttf, so a font left from an earlier build would ship.
  rmSync(join(outDir, 'fonts'), { recursive: true, force: true });
  mkdirSync(join(outDir, 'fonts'), { recursive: true });
  for (const f of readdirSync(FONTS, { recursive: true }))
    if (f.endsWith('.ttf')) copyFileSync(join(FONTS, f), join(outDir, 'fonts', basename(f)));
  if (webOutDir) buildWeb(resolved, webOutDir);
  if (previewsDir) buildPreviews(previewsDir, webOutDir, join(outDir, 'artifact/components'));
  if (designDir) for (const [f, text] of Object.entries(designFiles(resolved))) {
    mkdirSync(dirname(join(designDir, f)), { recursive: true });
    writeFileSync(join(designDir, f), text);
  }
}

// artifact/components/<Name>/preview.html: each component preview page with everything it loads inlined.
// previews.js comes from the vite build, so `npm run build` runs vite first.
function buildPreviews(previewsDir, webDir, dir) {
  if (!existsSync(join(webDir, 'previews.js'))) throw new Error(`${join(webDir, 'previews.js')} is missing: run vite build first`);
  const css = readFileSync(join(webDir, 'reope.css'), 'utf8'), script = readFileSync(join(webDir, 'previews.js'), 'utf8');
  const font = (f) => readFileSync(join(webDir, 'fonts', f));
  // Component pages only: their names start with a capital, as the component does. Mockups like onboarding-toolmaker stay out.
  for (const f of readdirSync(previewsDir).filter((f) => /^[A-Z]\w*\.html$/.test(f))) {
    mkdirSync(join(dir, f.slice(0, -5)), { recursive: true });
    writeFileSync(join(dir, f.slice(0, -5), 'preview.html'), standalonePreview(readFileSync(join(previewsDir, f), 'utf8'), { css, script, font }));
  }
}

// DESIGN.md and .impeccable/design.json at the repo root, for Impeccable and other agents.
export function designFiles(resolved) {
  const components = readFileSync(join(MANUAL, '03-components.md'), 'utf8');
  return designMd(resolved, { book: readFileSync(BOOK, 'utf8'), components });
}

// packages/web/dist: the self-contained reope.css with its font files and licences, and the tokens module.
function buildWeb(resolved, dir) {
  rmSync(join(dir, 'fonts'), { recursive: true, force: true });
  mkdirSync(join(dir, 'fonts'), { recursive: true });
  const fontFiles = readdirSync(FONTS, { recursive: true });
  for (const [, , file] of WEB_FONTS) copyFileSync(join(FONTS, fontFiles.find((f) => basename(f) === file)), join(dir, 'fonts', file));
  for (const family of ['inter', 'ibm-plex-mono']) copyFileSync(join(FONTS, family, 'OFL.txt'), join(dir, 'fonts', `OFL-${family}.txt`));
  copyFileSync(join(LUCIDE, 'LICENSE'), join(dir, 'LICENSE-lucide.txt'));
  const icons = JSON.parse(readFileSync(join(WEB, 'src/icons.json'), 'utf8')).map((n) => [n, readFileSync(join(LUCIDE, 'icons', `${n}.svg`), 'utf8')]);
  const { version } = JSON.parse(readFileSync(join(WEB, 'package.json'), 'utf8'));
  writeFileSync(join(dir, 'reope.css'), reopeCss({ tokenCss: css(resolved), src: readFileSync(join(WEB, 'src/reope.css'), 'utf8'), aliases: readFileSync(join(WEB, 'src/toolmaker-aliases.css'), 'utf8'), icons, logoPng: readFileSync(LOGO), version }));
  writeFileSync(join(dir, 'tokens.ts'), ts(resolved));
  writeFileSync(join(dir, 'tokens.js'), tokensJs(resolved));
  writeFileSync(join(dir, 'tokens.d.ts'), tokensDts(resolved));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    build({ tokensDir: 'tokens', outDir: 'dist', webOutDir: join(WEB, 'dist'), previewsDir: join(WEB, 'previews'), designDir: '.' });
    console.log('Built dist/, packages/web/dist/, DESIGN.md and .impeccable/design.json');
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
}
