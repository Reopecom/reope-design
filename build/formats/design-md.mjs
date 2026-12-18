// DESIGN.md (the DESIGN.md format Impeccable reads: YAML token frontmatter, then the canonical sections) and its
// .impeccable/design.json sidecar (schemaVersion 2: only what the frontmatter cannot hold). Values come from the tokens;
// the rules come from the brand book and the components manual, so nothing here is written twice.
import { artifact } from './artifact.mjs';

const NAME = 'Reope UI';
const TAGLINE = 'Shared UI for Reope tools: Revit panes, tool windows and web pages.';
// [rule name, the bold lead of its paragraph in docs/artifact/README.md]
const RULES = [['The Ink Button Rule', 'The main button is ink.'], ['The Ink Link Rule', 'Links are ink and always underlined.'], ['The Brand Colour Rule', 'Brand colour.']];
const ROLES = [['primary', /^(accent|on-accent|focus-ring)/], ['status', /^(on-)?(danger|warning|success|info)/], ['category', /^(category|chart)-/], ['brand', /^(logo|title-bar-line)$/], ['neutral', /./]];
const HEADINGS = { primary: 'Primary', neutral: 'Neutral', status: 'Status', category: 'Categories and charts', brand: 'Brand' };

const q = JSON.stringify; // a JSON string is a valid YAML double-quoted string
const lower = (s) => s[0].toLowerCase() + s.slice(1);
const upper = (s) => s[0].toUpperCase() + s.slice(1);

export function designMd(resolved, { book, components }) {
  const { tokens, densities } = resolved;
  const pub = tokens.filter((t) => t.layer !== 'primitive');
  const tok = (n) => pub.find((t) => t.name === n) ?? (() => { throw new Error(`DESIGN.md names a token that does not exist: ${n}`); })();
  // The light theme and comfortable density are the defaults, so a single value means that one.
  const v = (n) => { const { value } = tok(n); return typeof value !== 'object' ? String(value) : value.light ?? value[densities[0]]; };
  const colours = pub.filter((t) => t.type === 'color').map((t) => ({ ...t, role: ROLES.find(([, re]) => re.test(t.name))[0] }));
  const { type, spacing, radius } = artifact(resolved);
  const styles = [...type.groups[0].styles.map((s) => ({ ...s, fontFamily: v('font-sans') })),
    { name: 'code', fontSize: v('text-size-sm'), lineHeight: v('line-height-sm'), fontWeight: 400, fontFamily: v('font-mono'), usage: tok('font-mono').usage }];
  const scale = (list, prefix) => list.tokens.map((t) => [t.name.slice(prefix.length), t.value, t.usage]);
  const rules = RULES.map(([name, lead]) => {
    const para = book.split('\n').find((l) => l.startsWith(`**${lead}**`));
    if (!para) throw new Error(`docs/artifact/README.md has no paragraph starting **${lead}**`);
    return { name, body: para.slice(lead.length + 4).trim(), section: 'colors' };
  });
  const table = book.split(/^## Do and don't$/m)[1]?.split(/^## /m)[0].split('\n').filter((l) => l.startsWith('| ') && !/^\| Do \|/.test(l));
  if (!table?.length) throw new Error("docs/artifact/README.md has no Do and don't table");
  const rows = table.map((l) => l.slice(2, -2).split(' | '));
  // A don't keeps its row's do, because some only make sense beside it ("Add one inside a tool").
  const dos = rows.map(([d]) => `Do ${lower(d)}`), donts = rows.map(([d, dont]) => `Don't ${lower(dont)} Instead, ${lower(d)}`);
  // One line per component: its Do line, else the first sentence of its entry.
  const parts = components.split(/^### /m).slice(1).map((s) => {
    const [title, ...rest] = s.split('\n');
    const body = rest.join('\n');
    return [title, upper(body.match(/^- Do: (.+)$/m)?.[1] ?? body.trim().match(/^[^\n]*?\.(?=\s|$)/)[0])];
  });
  const control = { height: v('control-height'), rounded: '{rounded.sm}', typography: '{typography.md}' };
  const comps = {
    'button-primary': { backgroundColor: '{colors.accent}', textColor: '{colors.on-accent}', ...control, padding: `0 ${v('space-4')}` },
    'button-primary-hover': { backgroundColor: '{colors.accent-hover}' },
    'button-primary-active': { backgroundColor: '{colors.accent-pressed}' },
    'button-secondary': { backgroundColor: '{colors.surface-raised}', textColor: '{colors.text}', ...control, padding: `0 ${v('space-3')}` },
    'button-secondary-hover': { backgroundColor: '{colors.control-hover}' },
    'button-danger': { backgroundColor: '{colors.danger}', textColor: '{colors.on-danger}', ...control, padding: `0 ${v('space-4')}` },
    input: { backgroundColor: '{colors.input-bg}', textColor: '{colors.text}', ...control, padding: `0 ${v('space-2')}` },
    card: { backgroundColor: '{colors.surface-raised}', textColor: '{colors.text}', rounded: '{rounded.lg}', padding: `${v('card-padding-top')} ${v('card-padding')} ${v('card-padding')}` },
  };
  const yaml = (obj, indent = '') => Object.entries(obj).map(([k, val]) => typeof val === 'object'
    ? `${indent}${k}:\n${yaml(val, indent + '  ')}` : `${indent}${k}: ${typeof val === 'number' ? val : q(val)}`).join('\n');
  const front = {
    colors: Object.fromEntries(colours.flatMap((t) => [[t.name, t.value.light], [`${t.name}-dark`, t.value.dark]])),
    typography: Object.fromEntries(styles.map((s) => [s.name, { fontFamily: s.fontFamily, fontSize: s.fontSize, fontWeight: s.fontWeight, lineHeight: s.lineHeight }])),
    rounded: Object.fromEntries(scale(radius, 'radius-').map(([k, val]) => [k, val])),
    spacing: Object.fromEntries(scale(spacing, 'space-').map(([k, val]) => [q(k), val])),
    components: comps,
  };
  const overview = [
    `${TAGLINE} Tools are working surfaces: dense, focused on a task, and familiar to people who spend the day in Revit. Every tool follows Revit's light or dark theme, and nothing is louder than Revit's own chrome.`,
    'Each colour has its light value under its name and its dark value under `<name>-dark`. Density is comfortable by default and compact under `data-density="compact"`. On the web, link `reope.css` from `@reopecom/design` and use the `--reope-<name>` variables; in WPF, call `ApplyReopeTheme()` from `Reope.Design.Wpf`.',
  ];
  const key = ['One ink main button per view.', 'Grey ground, white cards with a thin border, little shadow.', 'Brand olive only in the logo and the title-bar line.', 'Links and the focus ring are ink.', 'Status shown with an icon, words and a -text colour, never colour alone.'];
  const ruleLine = (r) => `**${r.name}.** ${r.body}`;
  const bullet = ([name, val, usage]) => `- **${name}**${val ? ` (${val})` : ''}: ${usage}`;

  const md = [
    '---',
    `name: ${q(NAME)}`,
    `description: ${q(TAGLINE)}`,
    yaml(front),
    '---',
    '',
    '<!-- Generated by build/build.mjs from tokens/, docs/artifact/README.md and docs/manual/03-components.md. Do not edit: change the source and run npm run build. -->',
    '',
    `# Design System: ${NAME}`,
    '',
    '## Overview',
    '',
    ...overview.flatMap((p) => [p, '']),
    '**Key Characteristics:**',
    ...key.map((k) => `- ${k}`),
    '',
    '## Colors',
    '',
    'Warm greys and ink carry the interface. Colour means status, a data category, or the brand mark, never decoration.',
    ...Object.entries(HEADINGS).flatMap(([role, heading]) => ['', `### ${heading}`, ...colours.filter((t) => t.role === role).map((t) => `- **${t.name}**: ${t.usage}`)]),
    '',
    '### Named Rules',
    ...rules.flatMap((r) => ['', ruleLine(r)]),
    '',
    '## Typography',
    '',
    `**Body Font:** ${v('font-sans')}`,
    `**Mono Font:** ${v('font-mono')}`,
    '',
    'One family, two weights: regular and semibold.',
    '',
    '### Hierarchy',
    ...styles.map((s) => `- **${s.name}**: ${s.usage}`),
    '',
    '## Layout',
    '',
    'Spacing steps, from the `spacing` tokens:',
    '',
    ...scale(spacing, 'space-').map(([k, , usage]) => bullet([k, '', usage])),
    '',
    `Density tokens, ${densities.join(' and ')}:`,
    '',
    ...pub.filter((t) => t.mode === 'density').map((t) => bullet([t.name, densities.map((d) => t.value[d]).join(' / '), t.usage])),
    '',
    '## Elevation & Depth',
    '',
    'Flat by default. A card is set apart by its border on the ground; the shadow only softens it. Popovers and dialogs float.',
    '',
    ...pub.filter((t) => t.type === 'shadow').map((t) => bullet([t.name, `\`box-shadow: ${t.value}\``, t.usage])),
    '',
    '## Shapes',
    '',
    'Small, even corners.',
    '',
    ...scale(radius, 'radius-').map(([k, , usage]) => bullet([k, '', usage])),
    '',
    '## Components',
    '',
    'The web components are `@reopecom/design/preact`; the WPF styles are `Reope.Design.Wpf`. The web previews show each one in both themes.',
    '',
    ...parts.map(([title, rule]) => `- **${title}.** ${rule}`),
    '',
    "## Do's and Don'ts",
    '',
    '### Do:',
    ...dos.map((d) => `- **Do** ${d.slice(3)}`),
    '',
    '### Don\'t:',
    ...donts.map((d) => `- **Don't** ${d.slice(6)}`),
    '',
  ].join('\n');

  // cv05 after the shorthand, which resets it: Inter's tailed l, as reope.css sets it on body.
  const font = `font: ${v('font-weight-regular')} ${v('text-size-md')}/${v('line-height-md')} ${v('font-sans')}; font-feature-settings: "cv05" 1`;
  const focus = `outline: ${v('focus-ring-width')} solid ${v('focus-ring')}; outline-offset: ${v('focus-ring-offset')};`;
  const button = (cls, bg, fg, border, hover, active, pad, weight) =>
    `.${cls} { height: ${v('control-height')}; padding: 0 ${pad}; border: 1px solid ${border}; border-radius: ${v('radius-sm')}; background: ${bg}; color: ${fg}; ${font}; font-weight: ${weight}; cursor: pointer; }`
    + ` .${cls}:hover { background: ${hover}; } .${cls}:active { background: ${active}; } .${cls}:focus-visible { ${focus} }`;
  const json = {
    schemaVersion: 2,
    title: `Design System: ${NAME}`,
    extensions: {
      colorMeta: Object.fromEntries(colours.flatMap((t) => [[t.name, { role: t.role, displayName: t.name }], [`${t.name}-dark`, { role: t.role, displayName: `${t.name}, dark theme` }]])),
      typographyMeta: Object.fromEntries(styles.map((s) => [s.name, { displayName: s.name, purpose: s.usage }])),
      shadows: pub.filter((t) => t.type === 'shadow').map((t) => ({ name: t.name, value: t.value, purpose: t.usage })),
      motion: pub.filter((t) => t.type === 'duration' || t.type === 'cubicBezier').map((t) => ({ name: t.name, value: t.value, purpose: t.usage })),
    },
    components: [
      { name: 'Primary Button', kind: 'button', refersTo: 'button-primary', description: 'The one main action of a view, named with its count.', html: '<button class="ds-btn-primary">Export 42 sheets</button>',
        css: button('ds-btn-primary', v('accent'), v('on-accent'), v('accent'), v('accent-hover'), v('accent-pressed'), v('space-4'), v('font-weight-semibold')) },
      { name: 'Secondary Button', kind: 'button', refersTo: 'button-secondary', description: 'Every other action. The default button.', html: '<button class="ds-btn-secondary">Run again</button>',
        css: button('ds-btn-secondary', v('surface-raised'), v('text'), v('border-strong'), v('control-hover'), v('control-pressed'), v('space-3'), v('font-weight-regular')) },
      { name: 'Danger Button', kind: 'button', refersTo: 'button-danger', description: 'The action inside its confirm, named ("Delete setup").', html: '<button class="ds-btn-danger">Delete setup</button>',
        css: button('ds-btn-danger', v('danger'), v('on-danger'), v('danger'), v('danger-hover'), v('danger-pressed'), v('space-4'), v('font-weight-semibold')) },
      { name: 'Text Field', kind: 'input', refersTo: 'input', description: 'A text input under its label.', html: '<input class="ds-input" value="Room numbers to doors" aria-label="Setup name">',
        css: `.ds-input { height: ${v('control-height')}; padding: 0 ${v('space-2')}; border: 1px solid ${v('border-strong')}; border-radius: ${v('radius-sm')}; background: ${v('input-bg')}; color: ${v('text')}; ${font}; } .ds-input:hover { border-color: ${v('input-border-hover')}; } .ds-input:focus-visible { ${focus} }` },
      { name: 'Card', kind: 'card', refersTo: 'card', description: 'A group of related content, straight on the ground.', html: '<section class="ds-card"><h2>Doors</h2><p>214 doors in fire rated walls. 15 need a rating.</p></section>',
        css: `.ds-card { background: ${v('surface-raised')}; color: ${v('text')}; border: 1px solid ${v('border')}; border-radius: ${v('card-radius')}; box-shadow: ${v('shadow-card')}; padding: ${v('card-padding-top')} ${v('card-padding')} ${v('card-padding')}; ${font}; } .ds-card h2 { margin: 0 0 ${v('space-2')}; font-size: ${v('text-size-lg')}; line-height: ${v('line-height-lg')}; font-weight: ${v('font-weight-semibold')}; } .ds-card p { margin: 0; }` },
    ],
    narrative: { overview: overview.join('\n\n'), keyCharacteristics: key, rules, dos, donts },
  };
  return { 'DESIGN.md': md, '.impeccable/design.json': JSON.stringify(json, null, 2) + '\n' };
}
