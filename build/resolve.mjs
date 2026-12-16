// Reads DTCG token JSON (primitive/semantic/component layers) and resolves aliases to concrete values.
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { parse, formatHex, formatHex8, toGamut, displayable } from 'culori';

const THEMES = ['light', 'dark'];
const DENSITIES = ['comfortable', 'compact'];
const LAYERS = ['primitive', 'semantic', 'component'];
const ALIAS = /^\{([^}]+)\}$/;
const toRgbGamut = toGamut('rgb', 'oklch');

function jsonFiles(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? jsonFiles(p) : f.endsWith('.json') ? [p] : [];
  });
}

// Flattens a DTCG group tree into tokens named by their path joined with '-'.
function collect(node, path, layer, out, file) {
  if (node && typeof node === 'object' && '$value' in node) {
    const name = path.join('-');
    if (out.has(name)) throw new Error(`Token "${name}" is defined twice (${file})`);
    if (!node.$description) throw new Error(`Token "${name}" has no $description (usage)`);
    out.set(name, { name, layer, type: node.$type, raw: node.$value, usage: node.$description });
    return;
  }
  for (const [k, v] of Object.entries(node ?? {})) {
    if (k.startsWith('$')) continue;
    // CSS, TS and C# names are built from these segments; anything else breaks an output silently.
    if (!/^[a-z0-9][a-z0-9-]*$/.test(k)) throw new Error(`Token name "${[...path, k].join('.')}" in ${file}: use only a-z, 0-9 and "-"`);
    collect(v, [...path, k], layer, out, file);
  }
}

const warned = new Set();
function toColor(value, name) {
  const c = parse(value);
  if (!c) throw new Error(`Token "${name}" has an unreadable colour "${value}"`);
  let rgb = c;
  if (!displayable(c)) {
    if (!warned.has(name)) console.warn(`Token "${name}": ${value} is outside sRGB; gamut-mapped`);
    warned.add(name);
    rgb = toRgbGamut(c);
  }
  return (rgb.alpha ?? 1) < 1 ? formatHex8(rgb) : formatHex(rgb);
}

export function resolveTokens(dir) {
  const raw = new Map();
  for (const layer of LAYERS) for (const f of jsonFiles(join(dir, layer))) collect(JSON.parse(readFileSync(f, 'utf8')), [], layer, raw, f);

  const done = new Map();
  // Resolves one token's value for one mode key (a theme or a density; undefined for plain values), following aliases.
  function valueOf(name, theme, chain) {
    if (chain.includes(name)) throw new Error(`Alias cycle: ${[...chain, name].join(' -> ')}`);
    const t = raw.get(name);
    if (!t) throw new Error(`Alias to missing token: ${[...chain, name].join(' -> ')}`);
    let v = t.raw;
    if (v && typeof v === 'object') {
      if (!(theme in v)) {
        const missing = THEMES.find((th) => !(th in v));
        throw new Error(`Token "${name}" has no ${theme ?? missing} value`);
      }
      v = v[theme];
    }
    const m = typeof v === 'string' && v.match(ALIAS);
    if (m) return valueOf(m[1].replaceAll('.', '-'), theme, [...chain, name]);
    return t.type === 'color' ? toColor(v, name) : v;
  }

  for (const t of raw.values()) {
    // Above the primitive layer a value is plain, or one value per theme, or one per density. Colours are always per theme.
    const isObj = t.raw && typeof t.raw === 'object' && !Array.isArray(t.raw);
    const mode = t.layer === 'primitive' ? undefined
      : isObj && t.type !== 'color' && DENSITIES.some((d) => d in t.raw) ? 'density'
      : t.type === 'color' || isObj ? 'theme' : undefined;
    const keys = mode === 'density' ? DENSITIES : THEMES;
    if (mode) {
      if (!isObj) throw new Error(`Token "${t.name}" needs light and dark values`);
      for (const k of keys) if (!(k in t.raw)) throw new Error(`Token "${t.name}" has no ${k} value`);
    }
    const value = mode ? Object.fromEntries(keys.map((k) => [k, valueOf(t.name, k, [])])) : valueOf(t.name, undefined, []);
    done.set(t.name, { name: t.name, layer: t.layer, type: t.type, mode, value, usage: t.usage });
  }
  return { themes: THEMES, densities: DENSITIES, tokens: [...done.values()] };
}
