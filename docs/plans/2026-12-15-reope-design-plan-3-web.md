# Reope Design System — Plan 3: Web package and first Preact components

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship `@reopecom/design`: a self-contained `reope.css`, `tokens.ts`, ToolMaker aliases and the first ten Preact components. Close the open critique findings that live in the reference CSS and component behaviour.

**Architecture:** `review/comps/reope-draft.css` becomes `packages/web/src/reope.css`, the one file that holds the look. The comps then link it, so the critique's comp fixes land in the same file tools use. Preact components add markup, behaviour and accessibility on top of the same classes and never carry styles. `build/build.mjs` writes the token CSS into the package, so `reope.css` imports nothing at run time.

**Tech Stack:** Node 26 ESM, `node --test` for CSS and build tests; Preact 10, Vitest with jsdom and `@testing-library/preact` for components (new dev dependencies: the owner OKs the install, as with any download); Lucide icons bundled from `lucide-static` 1.91.0 (MIT).

**Spec:** `docs/specs/2026-12-10-reope-design-system-design.md` §6.5, §6.5a, §6.6, §6.7 items 4, 6, 7, 9. Critiques: `.impeccable/critique/2026-12-15T09-13-22Z__review-comps-index-html.md` (R21) and `2026-12-16T07-26-10Z__review-comps-index-html.md` (R26).

Finding IDs: `R21-Fn` is from the critique of 2026-12-15 09:13 (21/40), `R26-Fn` from 2026-12-16 07:26 (26/40), the last run before the comps were frozen. An `R21` finding not reported again in `R26` is closed.

## Global Constraints

- Works offline: no `http:` or `https:` URL in any file under `packages/web/dist/`. Fonts and icons ship in the package.
- Both themes, switched by `data-theme` on any element, or by `prefers-color-scheme` when no `data-theme` is set. Both densities, by `data-density`.
- Components use props and basic hooks only: no signals, no `preact/compat`. Native first: `<dialog>`, `<select>`, `popover`.
- A component never carries styles of its own. Its look comes from `reope.css` classes and plain elements.
- ToolMaker's old names (`--accent`, `--accent-hover`, `--accent-soft`, `--accent-text`, `--bg`, `--border`, `--code-bg`, `--code-text`, `--error`, `--font`, `--on-accent`, `--success`, `--surface`, `--surface-alt`, `--text`, `--text-dim`, `--warning`) stay as aliases for all of major version 1.
- Links and the focus ring are ink. Brand olive appears only in the logo and `title-bar-line`. Category colours are marks, never text.
- Copy rules (spec §6.7 item 7): labels name the action and its object; messages say what happened and what to do next, with counts; sentence case; no exclamation marks.
- WCAG 2.2 AA in both themes, keyboard and Windows high contrast (`forced-colors`).
- Outward actions need the owner's OK: installing new npm packages, publishing to npm, pushing.
- Comps in `review/comps/` are frozen reference since 2026-12-16 (guarded by the test `the comp set is frozen`). They change only to link the package CSS and to show a system fix. New screens, states and product copy go to the pilots (plan 6).

## Review Focus

1. **Tool CSS loaded after `reope.css`.** A ToolMaker tool that sets `--accent: #f60` must still win for its own page. → Task 3 test `tool_override_after_reope_css_wins`.
2. **No `data-theme` and the OS in dark.** A plain browser must get dark tokens, and setting `data-theme="light"` must win over the OS. → Task 2 test `prefers_dark_without_attribute`.
3. **Long names in a 320 px pane.** Nothing may overflow a cell, card or button. → Task 4 test `no_overflow_at_320`.
4. **Dialog closed with Escape mid-delete.** The danger action must not run, and focus returns to the button that opened it. → Task 5 test `escape_cancels_and_restores_focus`.
5. **Forced colours.** Chart series, the chat bubble, progress and the invalid field must stay distinguishable. → Task 4 test `forced_colors_rules_cover_marks`.

---

### Task 1: Token additions from the critique

Closes R21-F13 and R26-F22 (tooltip colours defined three ways), R21-F14 (no line-height or weight tokens), R21-F20 (`disabled-bg` equals `control-hover` in light), R21-F25 and R26-F28 (in dark, plum is the loudest series and olive, the largest series, reads as brand).

**Files:**
- Modify: `tokens/semantic/scale.json` (add `line-height.{xs,sm,md,lg,xl,2xl,3xl}`, `font-weight.{regular,semibold}`), `tokens/semantic/color.json` (`disabled-bg`, `tooltip-bg`, `tooltip-text`), `tokens/primitive/color.json` (`category.dark.plum`), `tokens/contrast-pairs.json`
- Modify: `build/formats/css.mjs`, `ts.mjs`, `csharp.mjs` only if a new type needs it (font weight is a number)
- Test: `test/build.test.mjs`, `test/tokens.contrast.test.mjs`

- [ ] **Step 1.1: Write failing tests:**
  - `every text size has a line height` (for each `text-size-*` a `line-height-*` exists in CSS, TS and C#)
  - `font weights reach every output` (`--reope-font-weight-semibold: 600` in CSS, `FontWeightSemibold = 600` in C#)
  - `disabled-bg differs from control-hover in both themes` (OKLab distance ≥ 2)
  - `tooltips have one colour pair` (`tooltip-bg` and `tooltip-text` exist, pass 4.5:1, and `docs/artifact/README.md` names no other tooltip colour)
  - `category solids share one lightness band per theme` (OKLCH L within 0.12 in dark), `brand olive is not the first category in dark` (R26-F28)
- [ ] **Step 1.2: Run `npm test`.** Expected: these five fail.
- [ ] **Step 1.3: Add the tokens.** Line heights are the ones the reference CSS uses today (20 px for md and lg, 24 for xl, 28 for 2xl). `disabled-bg` light becomes `surface`. Tooltips use `surface-inverse` and `text-inverse` through the new aliases. Search a dark plum inside the band that still clears the category and colour-blind floors (reuse `scratchpad`-style search, keep the script in `tools/`; it writes nothing into `tokens/`, the plum value is set by hand).
- [ ] **Step 1.4: Run `npm test` and `npm run build`.** Expected: all pass.
- [ ] **Step 1.5: Commit** `feat(tokens): line heights, weights, tooltip pair; fix disabled and plum`.

### Task 2: `reope.css` in the package

Closes R21-F17 and R26-F21 (inline message not on its tint), R21-F18 (raw pixel values), R21-F19 (24 × 22 row buttons).

**Files:**
- Create: `packages/web/package.json` (`@reopecom/design`, `exports`: `./reope.css`, `./tokens`, `./preact`), `packages/web/src/reope.css` (moved from `review/comps/reope-draft.css`)
- Modify: `build/build.mjs` (write `packages/web/dist/reope.css` = token CSS + `src/reope.css` + `@font-face` for the woff2 files with relative URLs; copy fonts and the Lucide SVGs it uses to `dist/`), every `review/comps/*.html` (link `../../packages/web/dist/reope.css`), `review/comps/comp.js` (icons from `packages/web/dist/icons/`, not the CDN)
- Delete: `review/comps/reope-draft.css`
- Test: `test/web.test.mjs` (new); `test/comps.test.mjs` reads the new path

- [ ] **Step 2.1: Write failing tests** in `test/web.test.mjs`:
  - `reope.css has no URL outside the package` (no `http` in `dist/`)
  - `prefers_dark_without_attribute` (the dark block sits inside `@media (prefers-color-scheme: dark) { :root:not([data-theme]) … }`, and `[data-theme="light"]` is outside it)
  - `no raw px outside the allow list` (every `px` value in `src/reope.css` is `0`, `1px` borders, `2px` marks or a `var(--reope-…)`; anything else fails with the selector named)
  - `row icon buttons are at least 24 by 24`
  - `inline messages sit on their tint` (`.message.danger` uses `--reope-danger-tint`, and so on for each status)
- [ ] **Step 2.2: Run `npm test`.** Expected: FAIL.
- [ ] **Step 2.3: Move the file and update the build and comps.** Replace raw sizes with tokens from Task 1.
- [ ] **Step 2.4: Run `npm test`, then screenshot every comp** in both themes and both densities with `cdp-shot` and compare with the last approved shots. Expected: no change apart from R21-F17 and R21-F19.
- [ ] **Step 2.5: Commit** `feat(web): reope.css package, offline fonts and icons`.

### Task 3: ToolMaker aliases and `tokens.ts`

**Files:**
- Create: `packages/web/src/toolmaker-aliases.css` (appended to `dist/reope.css`)
- Modify: `build/build.mjs` (copy `dist/tokens.ts` to `packages/web/dist/tokens.ts` and emit `tokens.js` + `tokens.d.ts`)
- Test: `test/web.test.mjs`

**Interfaces:**
- Produces: `packages/web/dist/reope.css`, `packages/web/dist/tokens.{js,d.ts}` exporting `light`, `dark`, `comfortable`, `compact`, `scale`, types `ReopeTheme`, `ReopeDensity` (as `dist/tokens.ts` today).

Alias map (old → new): `--bg` → `--reope-surface`, `--surface` → `--reope-surface-raised`, `--surface-alt` → `--reope-surface`, `--text` → `--reope-text`, `--text-dim` → `--reope-text-muted`, `--border` → `--reope-border`, `--accent` → `--reope-accent`, `--accent-hover` → `--reope-accent-hover`, `--accent-soft` → `--reope-selection`, `--accent-text` → `--reope-accent-text`, `--on-accent` → `--reope-on-accent`, `--error` → `--reope-danger-text`, `--warning` → `--reope-warning-text`, `--success` → `--reope-success-text`, `--code-bg` → `--reope-surface`, `--code-text` → `--reope-text`, `--font` → `--reope-font-sans`.

- [ ] **Step 3.1: Write failing tests:** `every old ToolMaker name is aliased` (the 17 names above, each `var(--reope-…)`), `tool_override_after_reope_css_wins` (aliases carry no `!important`), `aliases_follow_nested_theme` (the alias block's selector is `:root, [data-theme], [data-density]`, because a custom property on `:root` alone resolves once there and a nested `data-theme` would keep the light values), `tokens.js exports both themes`.
- [ ] **Step 3.2: Run.** Expected: FAIL.
- [ ] **Step 3.3: Write the alias file and the build step.**
- [ ] **Step 3.4: Run `npm test`.** Expected: PASS.
- [ ] **Step 3.5: Commit** `feat(web): ToolMaker aliases and tokens module`.

### Task 4: Shared accessibility and layout fixes

Closes the `R26` findings that every tool gets through `reope.css`: R26-F3 (progress label has no `role="status"`), R26-F14 (action row at narrow widths), R26-F29 (number field stretches to the column), R26-F34 (dialog edge lost in dark), R26-F36 (chat bubble loses its shape in forced colours), R26-F38 (clipped cell text only on hover). R26-F21, F22 and F28 are in Tasks 1 and 2. One-product findings are in `docs/backlog/product-findings.md`.

**Files:** `packages/web/src/reope.css`. Test: `test/web.test.mjs`.

- [ ] **Step 4.1: Write the failing tests:** `progress_label_is_status`, `number_field_capped` (`max-width: calc(8ch` …), `dialog_has_dark_border`, `clipped_cells_reachable_by_focus` (`td.clip:focus-within` shows the full text), `forced_colors_rules_cover_marks` (the forced-colors block names `.said`, `progress`, `[aria-invalid]` and a chart pattern), `no_overflow_at_320` (run `cdp-shot` at 320 px and assert in the page that no element's `scrollWidth` exceeds its `clientWidth` except `.scroll-x`; covers R26-F14). A test that passes at once means the comps already had it: keep it as a guard.
- [ ] **Step 4.2: Run `npm test`.** Expected: FAIL for each fix not yet in.
- [ ] **Step 4.3: Make the fixes.**
- [ ] **Step 4.4: Screenshot the comps** in both themes, 320 px and forced colours, and run `/impeccable audit` on `review/comps/index.html`. Expected: no P1 or P2.
- [ ] **Step 4.5: Commit** `fix(web): shared accessibility and layout fixes`.

### Task 5: First Preact components

Button, Field, Select, Checkbox, Dialog, Menu, Table, Tabs, Message, EmptyState. Dokk's `ui/src/components/Dialog.tsx`, `Confirm.tsx` and `KebabMenu.tsx` are the starting point for Dialog and Menu.

**Files:** `packages/web/src/preact/<Name>.tsx` and `packages/web/test/<Name>.test.tsx` per component; `packages/web/src/preact/index.ts`; `packages/web/previews/<Name>.html` (both themes, every state, sample data) for plan 5.

**Interfaces (produced):**
- `Button(props: { variant?: 'primary' | 'secondary' | 'subtle' | 'danger'; icon?: string; busy?: boolean } & JSX.HTMLAttributes<HTMLButtonElement>)`
- `Field(props: { label: string; hint?: string; error?: string; children: ComponentChildren })`: wires `aria-describedby` and `aria-invalid` on its single input child.
- `Select`, `Checkbox`: thin wrappers over the native elements with `Field` support.
- `Dialog(props: { open: boolean; title: string; onClose(): void; actions: ComponentChildren; role?: 'dialog' | 'alertdialog' })` on native `<dialog>` with `showModal()`.
- `Confirm(props: { open: boolean; title: string; text: string; action: string; onConfirm(): void; onCancel(): void })`: an `alertdialog` whose danger button reads `action` and whose Cancel has focus.
- `Menu(props: { label: string; items: { label: string; onSelect(): void; danger?: boolean }[] })` on `popover`.
- `Table<T>(props: { rows: T[]; columns: Column<T>[]; selectable?: boolean; selected?: Set<string>; onSelect?(ids: Set<string>): void; rowId(row: T): string })`: check box column and a "N selected" count when `selectable`.
- `Tabs`, `Message(props: { tone: 'danger' | 'warning' | 'success' | 'info'; children })`, `EmptyState(props: { title: string; text: string; action?: ComponentChildren })`.

- [ ] **Step 5.1: Write failing tests per component** for its keyboard behaviour and accessible names. Required among them: `Field_links_error` (`aria-describedby` points at the error text, `aria-invalid="true"`), `escape_cancels_and_restores_focus` (Confirm), `Confirm_focuses_cancel`, `Table_counts_selection` ("2 selected" after two clicks), `Menu_arrow_keys_move`, `Button_busy_is_disabled_and_announced` (`aria-busy`), `no_component_sets_style` (rendered output has no `style` attribute).
- [ ] **Step 5.2: Run `npx vitest run`.** Expected: FAIL.
- [ ] **Step 5.3: Implement the components** one at a time, each against its tests.
- [ ] **Step 5.4: Write the previews** and screenshot each in both themes, both densities and forced colours.
- [ ] **Step 5.5: Run `/impeccable audit`** on the previews. Fix every P1 and P2.
- [ ] **Step 5.6: Show the owner** the previews (spec §10a stage 5).
- [ ] **Step 5.7: Commit** one component per commit, `feat(preact): Dialog and Confirm on native dialog`, and so on.

## Owner input in this plan

- Before Task 2: OK to install `vitest`, `jsdom`, `@testing-library/preact`, `preact`, `lucide-static`.
- Task 4 step 4.4 and Task 5 step 5.6: review the comp screenshots and previews.
- Publishing `@reopecom/design` to npm.
