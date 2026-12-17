// Resolves tokens/, fails on contrast or naming problems, and writes every platform output to dist/.
import { mkdirSync, writeFileSync, readFileSync, readdirSync, copyFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { resolveTokens } from './resolve.mjs';
import { checkContrast } from './contrast.mjs';
import { checkUnique, toCSharpName, toCamel } from './names.mjs';
import { css } from './formats/css.mjs';
import { ts } from './formats/ts.mjs';
import { csharp } from './formats/csharp.mjs';
import { artifact } from './formats/artifact.mjs';
import { designManual } from './formats/design-manual.mjs';
import { brandBook } from './formats/brand-book.mjs';

const BOOK = fileURLToPath(new URL('../docs/artifact/README.md', import.meta.url));
const FONTS = fileURLToPath(new URL('../fonts', import.meta.url));

export function build({ tokensDir, outDir, bookPath = BOOK }) {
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
  writeFileSync(join(outDir, 'artifact/README.md'), brandBook(readFileSync(bookPath, 'utf8'), resolved));
  mkdirSync(join(outDir, 'fonts'), { recursive: true });
  for (const f of readdirSync(FONTS, { recursive: true }))
    if (f.endsWith('.ttf')) copyFileSync(join(FONTS, f), join(outDir, 'fonts', basename(f)));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    build({ tokensDir: 'tokens', outDir: 'dist' });
    console.log('Built dist/');
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
}
