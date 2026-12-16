# Reope Design System — Plan 1: Foundations

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Create `reope-design` with a tested token pipeline, take the owner through the design stages up to locked foundations (font, accent, ramps, icon set, direction), and publish the foundations as the first Design System artifact.

**Architecture:** DTCG token JSON in three layers (primitive → semantic → component), light and dark. A Node build (Style Dictionary 5 + custom formats) writes CSS vars, TS, a C# token class and the artifact's list-shaped `tokens.json`. Contrast and naming checks run as tests and fail the build. The design stages are interactive tasks whose outputs are recorded decisions that the tokens then follow.

**Tech Stack:** Node 26 (ESM `.mjs`, `node --test`), `style-dictionary@5`, `culori@4` (OKLCH, gamut mapping, WCAG contrast), Impeccable skill, `reope-uicapture`, Claude artifacts (`create_from_type`, `/design-sync`).

**Spec:** `docs/superpowers/specs/2026-12-10-reope-design-system-design.md` (copied into the repo in Task 1).

**Later plans (written 2026-12-15 as `docs/plans/2026-12-15-reope-design-plan-<n>-*.md`):** 2 WPF package + gallery + ToolboxUI theme hookup · 3 web package (`reope.css`, TS tokens, ToolMaker aliases) + first Preact components (spec §6.5a) · 4 coupled Revit components on WebViewCore, theme first (spec §6.5b) · 5 manual, artifact components, `reope-design` skill, Reope writing skill (inspired by `technical-writing` and `humanizer`), `content/names.json`, Working-with-Impeccable section, generated DESIGN.md + `.impeccable/design.json` · 6 pilots (ToolMaker, Dokk, MCPTools) · 7 templates/SDK wiring + guards.

**Revision 2026-12-16:** the comps in `review/comps/` are frozen as reference after six critique runs (20 to 28 of 40; the open gaps were product flows, not the system). Plans 2, 3 and 5 carry only the open findings of the last run (`R26-Fn`) that pass the entry gate in `docs/backlog/product-findings.md`; the rest sit in that backlog for the pilots. The check for system work is `/impeccable audit` and the tests; `critique` runs again on real pilot screens in plan 6.

**Revision 2026-12-10:** colleague review approved by the owner. Adds Task 4b (categorical family, brand-manual colour output) and changes Tasks 6 and 7. Spec sections touched: §1, §2, §6.2, §6.3, §6.7, §6.8, §10, §11.

**Revision 2026-12-14:** approved by the owner. One web framework (Preact), a small component set and coupled Revit components. The later plans go from 2–6 to 2–7. In this plan, only Task 7 changes: its comps are built so their CSS can become `reope.css`.

## Global Constraints

- Themes: `light` and `dark` both required for every semantic and component token. No token may inherit silently from the other theme.
- Layers: tools consume semantic and component tokens only. Primitives are never part of a public output except the artifact's palette section.
- Contrast: WCAG 2.2 AA. Text 4.5:1; large text (≥24px, or ≥18.66px bold) 3:1; control borders, focus rings and icons 3:1. Checked in both themes.
- Brand primitives (from the Reope Design Manual, exact): olive `#8b7d3b`, olive-dark `#5a512a`, gold `#cf8a29`, yellow `#fab120`, burgundy `#7d2a3e`, ink `#242426`, beige `#f5eee0`.
- Status colours (danger, warning, success, info) are their own ramps, not brand colours.
- Categorical colours (grouping, tags, chart series) never carry status. Each solid passes 4.5:1 as text on `surface` in both themes.
- `accent` (fill) and `accent-text` (text, icons) are separate tokens. A gold fill takes ink, not white, as `on-accent`.
- No second display or serif face.
- Gallery, comps and artifact previews use clearly fictional sample data, labelled as sample.
- Ramps: 12 steps, authored in OKLCH, output as sRGB hex (gamut-mapped).
- Type: one OFL UI font plus its mono (or a system mono fallback); fixed px scale, ratio 1.125–1.2, 13–14px base; tabular numerals in data.
- Spacing on a 4px base. Motion 150–250ms.
- Licences: fonts and icons must be OFL, MIT or Apache-2.0. Semplicita Pro is not used.
- Outputs work offline: no CDN URLs in any `dist/` file.
- Token names: `[a-z0-9][a-z0-9-]*` in source; artifact names must match `[A-Za-z0-9][A-Za-z0-9_.-]{0,63}`.
- Look-and-feel decisions are the owner's. Claude decides small details and lists them.
- Outward actions need the owner's OK first: creating the GitHub repo, pushing, downloading font files, publishing or sharing an artifact.

## Review Focus

1. **Missing dark value.** A semantic token with only a `light` value must fail the build and name the token. It must not fall back to light. → Task 2 test `missing theme value fails`.
2. **Broken alias.** A reference to a missing token, or a cycle, must fail and name the chain. → Task 2 test `broken alias fails with chain`.
3. **Contrast fails in one theme only.** The report must name pair, theme, ratio and required ratio. → Task 3 test `reports failing theme and ratio`.
4. **Out-of-gamut OKLCH.** It must output a valid in-gamut `#rrggbb`, not NaN or clipped garbage, and log a warning. → Task 2 test `out-of-gamut oklch maps to valid hex`.
5. **Names that break targets.** `text-muted` → C# `TextMuted`; `space-0-5` → `Space0_5`; a leading digit gets a prefix; two names mapping to one identifier must fail. → Task 4 tests.

---

### Task 1: Repository and spec

**Files:**
- Create: `README.md`, `package.json`, `.gitignore`, `docs/specs/2026-12-10-reope-design-system-design.md` (copy of the spec), `docs/plans/2026-12-10-reope-design-foundations.md` (this plan)

**Interfaces:**
- Produces: npm scripts `build` (`node build/build.mjs`) and `test` (`node --test test/`).

- [ ] **Step 1: Ask the owner where the repo lives.** Default: a local folder `reope-design` next to their other Reope repos, with GitHub `Reopecom/reope-design` (private) created only after they say yes.
- [ ] **Step 2: `git init`, add the files above, and set `package.json` to `"type": "module"` with devDependencies `style-dictionary@^5`, `culori@^4`.**
- [ ] **Step 3: `npm install`, then run `npm test`.** Expected: exit 0, "tests 0".
- [ ] **Step 4: Commit** `chore: scaffold reope-design with spec and plan`.

### Task 2: Token source and resolver

**Files:**
- Create: `tokens/primitive/color.json`, `tokens/semantic/color.json`, `tokens/primitive/{type,space,radius,motion}.json`, `build/resolve.mjs`
- Test: `test/resolve.test.mjs`, fixtures in `test/fixtures/`

**Interfaces:**
- Produces: `resolveTokens(dir: string) => { themes: ['light','dark'], tokens: Array<{ name, layer: 'primitive'|'semantic'|'component', type, value: { light, dark } | string, usage: string }> }`. Colour values come back as `#rrggbb` or `#rrggbbaa`.

Source shape: DTCG (`$value`, `$type`, `$description` = usage). A semantic colour carries `$value` as `{ "light": "{olive.700}", "dark": "{olive.300}" }`. Every token needs a `$description`.

Placeholder values for now: the brand primitives exactly, plus neutral and status ramps sketched in OKLCH. Semantic set: `surface`, `surface-raised`, `surface-sunken`, `text`, `text-muted`, `text-disabled`, `border`, `border-strong`, `accent`, `accent-hover`, `accent-text`, `on-accent`, `focus-ring`, `selection`, `danger`, `danger-text`, `warning`, `warning-text`, `success`, `success-text`, `info`, `info-text`. Task 7 sets the real values.

- [ ] **Step 1: Write failing tests:**
  - `resolves alias to hex`: `{olive.500}` → `#8b7d3b`
  - `missing theme value fails`: error message contains the token name and `dark`
  - `broken alias fails with chain`: the message for a cycle a→b→a contains `a -> b -> a`
  - `out-of-gamut oklch maps to valid hex`: `oklch(70% 0.4 150)` → matches `/^#[0-9a-f]{6}$/` and a warning is logged
  - `token without usage fails`
- [ ] **Step 2: Run `npm test`.** Expected: 5 failures, "resolveTokens is not a function".
- [ ] **Step 3: Implement `resolveTokens` in `build/resolve.mjs`** (culori `toGamut('rgb','oklch')` for mapping, `formatHex`/`formatHex8` for output).
- [ ] **Step 4: Run `npm test`.** Expected: all pass.
- [ ] **Step 5: Commit** `feat: token source and resolver`.

### Task 3: Contrast check

**Files:**
- Create: `tokens/contrast-pairs.json`, `build/contrast.mjs`
- Test: `test/contrast.test.mjs`

**Interfaces:**
- Consumes: `resolveTokens`.
- Produces: `checkContrast(resolved, pairs) => Array<{ fg, bg, theme, ratio: number, min: number }>` (failures only; ratio rounded to 2 decimals). Pair format: `{ "fg": "text-muted", "bg": "surface", "min": 4.5 }`.

Seed pairs: every `*-text` and `text*` token on `surface`, `surface-raised` and `surface-sunken` (4.5, except `text-disabled`, which is exempt); `on-accent` on `accent` (4.5); `border-strong` and `focus-ring` on `surface` (3).

- [ ] **Step 1: Write failing tests:** `passes ink on white` (`#242426`/`#ffffff`, no failure); `reports failing theme and ratio` (olive `#8b7d3b` on white at min 4.5 gives one failure `{ theme: 'light', ratio: 4.1, min: 4.5 }`, ratio within ±0.05); `checks both themes`.
- [ ] **Step 2: Run, expect failures.** Implement with culori `wcagContrast`. Run again: pass.
- [ ] **Step 3: Add `test/tokens.contrast.test.mjs`,** which runs `checkContrast` on the real `tokens/` and expects `[]`. Fix placeholder values until it passes.
- [ ] **Step 4: Commit** `feat: contrast check over both themes`.

### Task 4: Build outputs

**Files:**
- Create: `build/build.mjs`, `build/formats/{css,ts,csharp,artifact}.mjs`, `build/names.mjs`
- Test: `test/names.test.mjs`, `test/build.test.mjs`
- Output (git-ignored, rebuilt): `dist/reope-tokens.css`, `dist/tokens.ts`, `dist/ReopeTokens.g.cs`, `dist/artifact/tokens.json`

**Interfaces:**
- Consumes: `resolveTokens`, `checkContrast` (the build exits non-zero on any contrast failure).
- Produces:
  - CSS: `:root, [data-theme="light"] { --reope-<name>: … }`, `[data-theme="dark"] { … }`, and `@media (prefers-color-scheme: dark) { :root:not([data-theme]) { … } }`. Semantic and component tokens only.
  - TS: `export const tokens = { light: {...}, dark: {...} } as const` keyed by camelCase name.
  - C#: `namespace Reope.Design; public static partial class ReopeTokens { public static class Light { public const string Surface = "#ffffff"; … } public static class Dark { … } }` (hex strings; plan 2 turns them into brushes).
  - Artifact: the Design System type's list shape `{ "name": "Reope UI", "version": 1, "color": { "themes": [{id:"light"},{id:"dark"}], "tokens": [{ name, value: { light, dark }, usage }] }, "type": {...}, "spacing": {"tokens":[...]}, "radius": {"tokens":[...]} }`, with primitives included as a palette.
- `toCSharpName(name: string) => string` and `toCamel(name: string) => string` in `build/names.mjs`.

- [ ] **Step 1: Write failing name tests:** `text-muted` → `TextMuted`; `space-0-5` → `Space0_5`; `2xl` → `T2xl`; colliding set `['a-b','a_b']` throws naming both.
- [ ] **Step 2: Write failing build test:** run the build into a temp dir; assert the four files exist, the CSS has both theme blocks, every semantic token appears in both C# classes, no output contains `http://` or `https://`, and every artifact token name matches `/^[A-Za-z0-9][A-Za-z0-9_.-]{0,63}$/`.
- [ ] **Step 3: Run, expect failures. Implement the names helpers and the formats. Run again: pass.**
- [ ] **Step 4: Commit** `feat: css, ts, csharp and artifact outputs`.

### Task 4b: Categorical family and brand-manual colour output

**Files:**
- Modify: `tokens/primitive/color.json` (brand-manual colours `ink-muted`, `link`, `hairline`, `muted-dark`, `hairline-dark` as `brand-*`, with the manual's usage text), `tokens/semantic/color.json`, `tokens/contrast-pairs.json`, `build/build.mjs`
- Create: `build/formats/design-manual.mjs`
- Test: `test/build.test.mjs`, `test/tokens.contrast.test.mjs`

**Interfaces:**
- Consumes: `resolveTokens`, `checkContrast`, `build`.
- Produces:
  - Semantic tokens `category-olive`, `category-terracotta`, `category-slate`, `category-sage` (solid) and `category-<name>-tint`, each `{ light, dark }`. Light solids start from the spec §6.2 candidates. Olive's light solid is darkened until it passes 4.5:1 on `surface`. Dark solids are lighter steps that pass on dark `surface`.
  - `dist/design-manual/color.json`: `{ "color": { "themes": [{ "id": "light", "name": "Light" }], "tokens": [{ name, value: { light }, usage }] } }`. One entry per `brand-*` primitive, named without the `brand-` prefix (`olive`, `olive-dark`, `ink-muted`, …). This is the colour part of the Design Manual's `tokens.json`.

- [ ] **Step 1: Write failing tests:** `categorical solids pass as text on surface in both themes` (via the real contrast pairs); `design manual output lists brand colours without prefix` (expects `olive` = `#8b7d3b`, `burgundy` = `#7d2a3e`, `ink-muted` = `#666666`, and no `brand-` names); `design manual output has a single light theme`.
- [ ] **Step 2: Run `npm test`.** Expected: the new tests fail.
- [ ] **Step 3: Add the tokens, the pairs (`category-*` on `surface`, `surface-raised` at 4.5) and `designManual(resolved)` in `build/formats/design-manual.mjs`. Wire it into `build`.**
- [ ] **Step 4: Run `npm test` and `npm run build`.** Expected: all pass, `dist/design-manual/color.json` exists.
- [ ] **Step 5: Commit** `feat: categorical family and design-manual colour output`.

### Task 5: Product context and current-state audit (owner input)

**Files:**
- Create: `PRODUCT.md`, `docs/audit/2026-12-current-state.md`, `docs/audit/shots/*.png`

- [ ] **Step 1: Run `/impeccable init`.** The owner answers its interview (users, surfaces, tone, anti-references). It writes `PRODUCT.md`, which must name the six surfaces from spec §4 and the Operate mode.
- [ ] **Step 2: Capture screenshots** with `reope-uicapture` (`/shot`) of ToolMaker's chat pane, a ToolMaker WPF tool, a ToolMaker WebView tool, Dokk admin (Apps, Org members, Usage), and 3–4 WPF tools the owner names, each in Revit light and dark where possible. Add 10 samples from ToolMaker's screenshot archive.
- [ ] **Step 3: Run `/impeccable critique`** on the captures. Write `docs/audit/2026-12-current-state.md`: per surface, what works, what fails (with the heuristic), and the hard-coded values found.
- [ ] **Step 4: Owner review.** They mark each finding keep or drop. Record their marks in the file.
- [ ] **Step 5: Commit** `docs: product context and current-state audit`.

### Task 6: Foundations decision page (owner input)

**Files:**
- Create: `review/foundations/index.html` (dev-only, may load Google Fonts and icon CDNs for review only; never shipped), `docs/decisions/0001-foundations.md`

- [ ] **Step 1: Build the page from the Task 4 CSS output**, with candidate overrides. Show:
  - **Font:** IBM Plex Sans, Inter, Atkinson Hyperlegible Next, each at 11/13/16/24px and in a 360px-wide Revit-panel mock (form, table with tabular numbers, buttons), in both themes.
  - **Accent:** olive vs gold, each in the same mock, both themes, with contrast ratios printed.
  - **Ramps:** neutral (warm vs cool tint) and status ramps, all 12 steps with their jobs.
  - **Icons:** Lucide vs Fluent System Icons, 12 common tool icons at 16 and 20px.
  - **Categorical set:** the four candidates as chart series and tags, in both themes, each also under deuteranopia, protanopia and tritanopia simulation.
  - **Accent context:** the spec §6.2 contrast table, and the note that gold is today's accent in Dokk and ToolMaker and in Reope's event work.
- [ ] **Step 2: Render it** (`impeccable shot`) at 1280 wide in both themes and fix anything broken before showing it.
- [ ] **Step 3: Owner picks** in the browser (impeccable live, or the brainstorming visual companion). Write `docs/decisions/0001-foundations.md` with each pick, the runner-up and the reason in the owner's words.
- [ ] **Step 4: Commit** `docs: foundations decisions`.

### Task 7: Direction comps, locked tokens, first artifact (owner input)

**Files:**
- Create: `review/comps/{toolmaker-panel,dokk-admin,wpf-tool}.html`, `docs/decisions/0002-direction.md`, `fonts/<chosen>/*` (OFL files + `OFL.txt`)
- Modify: `tokens/**` (real values), `tokens/contrast-pairs.json`

- [ ] **Step 1: Build 2–3 direction variants** of the three comps on the chosen foundations, differing in density, surface layering and how loud the accent is. Follow the spec §6.7 layout rules: inputs then results, one sticky primary action at the bottom (full width in the docked pane), modal dialogs with the Windows bottom-right button row, key figures first on data views. Use fictional data labelled as sample. Render at real size and at the narrowest pane width in both themes, and fix overflow and clipping before showing. Write them as plain HTML with shared classes in one stylesheet, not per-comp styles, because plan 3 turns that stylesheet into `reope.css` and wraps the same markup in Preact components.
- [ ] **Step 2: Owner picks and steers.** Iterate until they approve. Record the result in `docs/decisions/0002-direction.md`.
- [ ] **Step 3: Set the real token values** (type scale, spacing, radius, elevation, motion, density, every semantic colour) from the approved comps. Run `npm test` and `npm run build`. Expected: all pass, no contrast failures.
- [ ] **Step 4: With the owner's OK, download the chosen font files** from the font's official release, with the licence file. Note version and source in `fonts/README.md`.
- [ ] **Step 5: With the owner's OK, create the Design System artifact** "Reope UI" (`create_from_type`). Publish `dist/artifact/tokens.json`, a `README.md` holding principles and foundations in the owner's words, the font files, and the cover. Then wire `/design-sync` so the repo is the source. The artifact stays private until the owner shares it.
- [ ] **Step 6: Run `npx impeccable detect`** on `review/` and fix findings. Commit `feat: locked foundations and first artifact`.
- [ ] **Step 7: Write plans 2–7** against the locked tokens.
