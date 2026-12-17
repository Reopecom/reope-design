import { toCSharpName, toCamel } from '../names.mjs';

// The brand book for the Design System page: docs/artifact/README.md with the token name tables filled in at its marker,
// then the manual sections (docs/manual/*.md) in the order given.
const MARKER = '<!-- token-names -->';
const cell = (s) => String(s).replace(/\|/g, '\\|');
const code = (s) => `\`${cell(s)}\``;

export function brandBook(source, { tokens, themes, densities }, sections = []) {
  if (!source.includes(MARKER)) throw new Error(`docs/artifact/README.md has no ${MARKER} line`);
  const pub = tokens.filter((t) => t.layer !== 'primitive');
  const cap = (s) => s[0].toUpperCase() + s.slice(1);
  const table = (title, mode, keys, cs, ts) => {
    const list = pub.filter((t) => t.mode === mode);
    const vals = keys ?? ['Value'];
    return [
      `### ${title}`,
      '',
      `C#: ${cs}. TS: ${ts}.`,
      '',
      `| CSS | C# | TS | ${vals.map(cap).join(' | ')} | Use |`,
      `|---|---|---|${vals.map(() => '---|').join('')}---|`,
      ...list.map((t) => `| ${code(`--reope-${t.name}`)} | ${code(toCSharpName(t.name))} | ${code(toCamel(t.name))} | ${(keys ? keys.map((k) => t.value[k]) : [t.value]).map(code).join(' | ')} | ${cell(t.usage)} |`),
    ].join('\n');
  };
  const tables = [
    table('Colours', 'theme', themes, themes.map((k) => `\`ReopeTokens.${cap(k)}.<name>\``).join(' or '), themes.map((k) => `\`tokens.${k}.<name>\``).join(' or ')),
    table('Density', 'density', densities, densities.map((k) => `\`ReopeTokens.${cap(k)}.<name>\``).join(' or '), densities.map((k) => `\`tokens.${k}.<name>\``).join(' or ')),
    table('Scales', undefined, null, '`ReopeTokens.Scale.<name>`', '`tokens.scale.<name>`'),
  ].join('\n\n');
  return [source.replace(MARKER, tables).trimEnd(), ...sections.map((s) => s.trim())].join('\n\n') + '\n';
}
