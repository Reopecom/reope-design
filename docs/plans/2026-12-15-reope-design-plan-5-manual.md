# Reope Design System — Plan 5: Manual, artifact components and skills

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Write the manual sections of spec §6.7 that the brand book does not have yet, show every component in the Design System artifact, and ship the `reope-design` Claude Code plugin with its usage skill and Reope's writing skill.

**Architecture:** `docs/` stays the source. `build/formats/brand-book.mjs` already fills the artifact's `README.md` from `docs/artifact/README.md`; this plan adds one Markdown file per manual section under `docs/manual/` and joins them in the same build. Component previews from plan 3 (`packages/web/previews/`) become `project/components/<Name>/preview.html` in the artifact. DESIGN.md and `.impeccable/design.json` are generated from tokens, never written by hand.

**Tech Stack:** Node build; Claude Design System artifact (slug `aa74d356-e96b-4c2e-a571-75f4e52fa258`, published with `publish_files` mode `patch`); Claude Code plugin format; Impeccable.

**Spec:** `docs/specs/2026-12-10-reope-design-system-design.md` §6.7, §6.8, §6.9 (plugin, AGENTS.md snippet).

## Global Constraints

- Comps in `review/comps/` are frozen reference since 2026-12-16 (guarded by the test `the comp set is frozen`). They change only to link the package CSS and to show a system fix. New screens, states and product copy go to the pilots (plan 6).
- The artifact stays private until the owner shares it. Republishing is part of the work; sharing is not.
- Docs use plain Global English, short sentences, sentence case, one name per thing; UI elements in bold, code and file names in code font (spec §6.7 item 8).
- Product and company names come from `content/names.json`.
- Every preview shows both themes and uses fictional sample data, labelled as sample.
- Client screenshots never go into the artifact or the repo.
- Impeccable reports stay local.

## Review Focus

1. **A section names a token that no longer exists.** → Task 1 test `manual_names_only_real_tokens`.
2. **A component without a preview.** → Task 2 test `every_preact_component_has_an_artifact_preview`.
3. **The skill gives a recipe the package no longer has** (for example `ApplyReopeChrome`). → Task 3 test `skill_names_only_exported_api`.
4. **Generated DESIGN.md edited by hand.** → Task 4 test `design_md_matches_generated`.
5. **The cover page opened outside the artifact.** It must still render (R21-F27). → Task 2 test `cover_renders_without_artifact_runtime`.

---

### Task 1: Manual sections

Adds the §6.7 sections the brand book lacks: Icons (UI set and ribbon spec), Components (anatomy, states, do and don't, WPF and web recipe for each plan 2 and plan 3 component), Revit patterns, Layout templates, Content (including R21-F24: units, numbers and dates), Data visualisation, Accessibility checklist per surface, Bend rules, Brand swap with one worked example (the `brand-b` fixture), Versioning and migration, Adoption guide per surface, Working with Impeccable.

**Files:** `docs/manual/<nn>-<section>.md` (one per section); `content/names.json`; modify `build/formats/brand-book.mjs` (append sections in order) and `test/build.test.mjs`.

- [ ] **Step 1.1: Write failing tests:** `manual_names_only_real_tokens` (every backticked token-like name in `docs/manual/` exists in the resolved tokens), `every_section_of_6_7_exists` (the 15 headings), `names_come_from_names_json` (ToolMaker, Dokk, NightRunner, Reope spelled as in `content/names.json`), `numbers_rule_present` (the Content section has "Units, numbers and dates" with thousands separator, decimal mark, mm and date format).
- [ ] **Step 1.1b: Add the review checklist** to the Content section (no tests; `humanizer` and review check it): one name per concept, as in `content/names.json` (R26-F8, "Tool" not "App"); a button that opens a window ends in "…"; a write shows the undo line before and after; a failure names the fix as well as the skip; a count of problem elements offers "Show N in model".
- [ ] **Step 1.1c: Move one-product rules out of the brand book.** List the rules in `docs/artifact/README.md` that only ToolMaker uses (for example "Set all" while rows are selected, "Stop and undo"), show the list to the owner, and after their OK move them to `docs/backlog/product-findings.md` for ToolMaker's docs. Republishing the artifact needs the owner's OK.
- [ ] **Step 1.1d: Add a "First run and help" section** (not in §6.7; add its heading to the Step 1.1 test). It states:
  - **First run.** A compact, non-blocking banner at the top of the tool: what the tool does, what it changes, **Got it**. It stops showing after **Got it** or the first finished run. A cancelled or failed run does not count. No spotlight tours. The same text stays in the help drawer.
  - **Second run and later.** No banner. Fields open with the user's last-used settings.
  - **Help.** The **Help** button and F1 open the same drawer inside the tool, never a second modal. The drawer links to the exact docs page or section for that dialog or tab. This replaces "opens its docs" in the Help rule in `docs/artifact/README.md`; change that line in the same commit.
  - **Before a write.** Show what will change, with counts ("Will change 42 walls on 3 levels"). Where geometry is hard to explain, a small diagram, open on the first run.
  - **Is it the first run?** Stored locally, per user and per tool, with the last-used settings. Works offline. Never decided from usage data.
  - **How much is it used?** Usage counts go to Dokk. Never send model names, file paths or project data. Usage per person is personal data (GDPR). Before writing this part, check what Dokk and the Revit SDK track today; describe only what exists and list the rest as open.
  - **Implementation** (storage, a shared first-run helper) belongs in the SDK docs. The manual states the behaviour and links there.
- [ ] **Step 1.2: Run `npm test`.** Expected: FAIL.
- [ ] **Step 1.3: Write the sections.** Units, numbers and dates: thin space as the thousands separator in UI (`10 770`, as the Dokk comp), point as the decimal mark, units after a space (`10 mm`), dates as `12 Dec` within a year and `12 Dec 2026` otherwise, times `14:02`. Mark this rule for the owner to confirm.
- [ ] **Step 1.4: Run `npm test` and `npm run build`.** Expected: PASS.
- [ ] **Step 1.5: Run the `humanizer` and `technical-writing` checks** on each section and fix what they find.
- [ ] **Step 1.6: Commit** per two or three sections.

### Task 1b: Shared first-run banner and help drawer

Builds the parts that Step 1.1d describes, once, so no app draws its own. Comes before Task 2, so both get an artifact preview, and before plan 6, so the pilots can use them.

**Files:** `packages/web/src/preact/FirstRunBanner.tsx`, `HelpDrawer.tsx`, their tests in `packages/web/test/` and previews in `packages/web/previews/`; `packages/wpf/Reope.Design.Wpf/` (the same two controls, tests in `Reope.Design.Wpf.Tests`, both shown in the gallery add-in). They only display: the app says whether it is the first run and stores **Got it**.

- [ ] **Step 1b.1: Write failing tests** on web and WPF: `banner_got_it_raises_dismiss`, `banner_hidden_when_not_first_run`, `help_button_and_f1_open_the_same_drawer`, `escape_closes_drawer_not_dialog` (and focus goes back to where it was), `drawer_links_to_the_given_docs_url`.
- [ ] **Step 1b.2: Run `npx vitest run` and `dotnet test packages/wpf/Reope.Design.Wpf.Tests`.** Expected: FAIL.
- [ ] **Step 1b.3: Implement both controls** with the existing tokens and styles.
- [ ] **Step 1b.4: Run the tests again.** Expected: PASS.
- [ ] **Step 1b.5: Show the owner** both controls in both themes and at the narrowest pane.
- [ ] **Step 1b.6: Commit** `feat: shared first-run banner and help drawer`.

### Task 2: Artifact components and cover

Closes R21-F27 (the cover breaks outside the artifact).

**Files:** modify `build/build.mjs` (copy `packages/web/previews/*.html` to `dist/artifact/components/<Name>/preview.html`, inlining `reope.css` so each preview stands alone); modify `docs/artifact/cover.html` (font and colour fallbacks); test in `test/build.test.mjs`.

- [ ] **Step 2.1: Write failing tests:** `every_preact_component_has_an_artifact_preview`, `previews_are_self_contained` (no relative `href` or `src` outside `data:`), `cover_renders_without_artifact_runtime` (every `var(--…)` in `cover.html` has a fallback).
- [ ] **Step 2.2: Run.** Expected: FAIL.
- [ ] **Step 2.3: Implement the copy step and the cover fallbacks.**
- [ ] **Step 2.4: Run `npm test`, then publish** `project/components/*`, `project/README.md`, `project/tokens.json` and `project/design-system.json` (with `lastChange`) to the artifact.
- [ ] **Step 2.5: Commit** `feat(artifact): component previews and standalone cover`.

### Task 3: `reope-design` plugin and skills

**Files:** `plugin/.claude-plugin/plugin.json`; `plugin/skills/reope-design/SKILL.md` (how to apply tokens, which recipe to use, bend rules, adoption steps per surface, the "adopted means both themes pass" rule); `plugin/skills/reope-writing/SKILL.md` (spec §6.7 item 8); `docs/agents-snippet.md` (the AGENTS.md / CLAUDE.md snippet).

- [ ] **Step 3.1: Write failing tests:** `skill_names_only_exported_api` (every C# or TS identifier in backticks in the skill exists in `packages/wpf` or `packages/web` exports), `skill_links_resolve`, `plugin_json_is_valid`.
- [ ] **Step 3.2: Run.** Expected: FAIL.
- [ ] **Step 3.3: Write the plugin and skills** with `skill-creator`, and run its evaluation on three tasks: theme a new WPF window, theme a ToolMaker tool, write an error message.
- [ ] **Step 3.4: Run `npm test`.** Expected: PASS.
- [ ] **Step 3.5: Commit** `feat(plugin): reope-design and reope-writing skills`. Listing it in the Reope marketplace waits for the owner's OK.

### Task 4: Generated DESIGN.md and Impeccable design file

**Files:** `build/formats/design-md.mjs`; outputs `DESIGN.md` and `.impeccable/design.json` at the repo root; test in `test/build.test.mjs`.

- [ ] **Step 4.1: Write failing tests:** `design_md_matches_generated` (the committed file equals a fresh build), `design_json_lists_every_semantic_colour`.
- [ ] **Step 4.2: Run.** Expected: FAIL.
- [ ] **Step 4.3: Implement the format** (theme colours, type scale, spacing, radii, components with a one-line rule each, the brand colour rule, links and focus in ink).
- [ ] **Step 4.4: Run `npm test`, then `impeccable doctor`.** Expected: PASS, no drift reported.
- [ ] **Step 4.5: Commit** `feat(build): generated DESIGN.md and design.json`.

## Owner input in this plan

- Task 1: confirm the units, numbers and dates rule.
- Task 3: OK to list the plugin in the marketplace.
- Sharing the artifact.
