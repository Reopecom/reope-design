// Token name → identifier for each target language.
const segments = (name) => name.split(/[-_]/).filter(Boolean);

function join(name, first) {
  let out = '';
  let prevDigits = false;
  segments(name).forEach((s, i) => {
    const digits = /^\d+$/.test(s);
    if (digits && prevDigits) out += '_';
    out += /^\d/.test(s) ? s : (i === 0 ? first(s) : s[0].toUpperCase() + s.slice(1));
    prevDigits = digits;
  });
  return out;
}

export function toCSharpName(name) {
  const n = join(name, (s) => s[0].toUpperCase() + s.slice(1));
  return /^\d/.test(n) ? `T${n}` : n;
}

export function toCamel(name) {
  const n = join(name, (s) => s);
  return /^\d/.test(n) ? `t${n}` : n;
}

export function checkUnique(names, fn) {
  const seen = new Map();
  for (const n of names) {
    const id = fn(n);
    if (seen.has(id)) throw new Error(`Token names "${seen.get(id)}" and "${n}" both become "${id}"`);
    seen.set(id, n);
  }
}
