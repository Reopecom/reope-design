// Searches a dark-theme plum that sits in the lightness band of the other dark category solids (R21-F25, R26-F28)
// and still clears the contrast, colour-blind and status floors. Prints candidates; writes nothing. Run: node tools/search-dark-plum.mjs
import { converter, formatHex, displayable, wcagContrast, filterDeficiencyDeuter, filterDeficiencyProt, filterDeficiencyTrit } from 'culori';
import { resolveTokens } from '../build/resolve.mjs';

const v = Object.fromEntries(resolveTokens('tokens').tokens.map((t) => [t.name, t.value]));
const dark = (n) => v[n].dark;
const oklab = converter('oklab'), oklch = converter('oklch');
const dist = (a, b) => { const [x, y] = [oklab(a), oklab(b)]; return 100 * Math.hypot(x.l - y.l, x.a - y.a, x.b - y.b); };
const views = [[(c) => c, 15], [filterDeficiencyDeuter(1), 8], [filterDeficiencyProt(1), 8], [filterDeficiencyTrit(1), 6]];
const others = ['olive', 'burgundy', 'blue', 'teal'].map((n) => dark(`category-${n}`));
const status = ['danger', 'warning', 'success', 'info'].flatMap((s) => [s, `${s}-text`]).map(dark);
const grounds = ['surface', 'surface-raised', 'category-plum-tint'].map(dark);
const band = others.map((c) => oklch(c).l);
console.log('other dark solids L:', band.map((l) => l.toFixed(3)).join(' '));

const found = [];
for (let l = 0.6; l <= 0.9; l += 0.005) for (let c = 0.04; c <= 0.25; c += 0.005) for (let h = 260; h <= 340; h += 2) {
  const col = { mode: 'oklch', l, c, h };
  if (!displayable(col)) continue;
  const hex = formatHex(col);
  const ls = [...band, oklch(hex).l];
  if (Math.max(...ls) - Math.min(...ls) > 0.12) continue;
  if (grounds.some((g) => wcagContrast(hex, g) < 4.5)) continue;
  if (status.some((s) => dist(hex, s) < 4.7)) continue;
  const margin = Math.min(...views.flatMap(([see, min]) => others.map((o) => dist(see(hex), see(o)) / min)));
  if (margin >= 1) found.push([margin, hex, l.toFixed(3), c.toFixed(3), h]);
}
found.sort((a, b) => b[0] - a[0]);
console.log(found.length ? found.slice(0, 10).map((f) => `${f[1]}  margin ${f[0].toFixed(2)}  L ${f[2]} C ${f[3]} H ${f[4]}`).join('\n') : 'no candidate');
