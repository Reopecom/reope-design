# Reope Design System — Plan 6: Pilots in ToolMaker, Dokk and MCPTools

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Move the three pilots onto the system and prove each with before-and-after screenshots in both themes: ToolMaker (WPF chrome and the WebView tier), Dokk `ui/`, and MCPTools (the first coupled Revit tool).

**Architecture:** Each pilot is its own branch and PR in its own repo, consuming the packages from plans 2–4 as local or preview packages. Nothing in this repo changes except docs that record what the pilots taught. A pilot counts as adopted only when it is correct in both themes and its critique and audit pass (spec §6.4 staged adoption, §6.7 item 15).

**Tech Stack:** ToolMaker (C# WPF, `net8.0-windows`, WebView2, WarmBench), Dokk `ui/` (Preact 10, Vite 8), MCPTools `MCPTools/frontend-mcp` (React 19 and MUI 6 today, Preact after), `reope-uicapture`, Impeccable.

**Spec:** `docs/specs/2026-12-10-reope-design-system-design.md` §6.5 (ToolMaker back-compat), §6.5b, §7 (rollout), §9 (pilot check), §10a stage 6.

## Global Constraints

- Each repo's changes need the owner's OK before they start; Dokk was view-only during the audit, and that rule holds until the owner lifts it for this plan.
- No push, merge or deploy without the owner's OK.
- Archived ToolMaker tools must keep rendering: old variable names stay as aliases (plan 3 Task 3).
- Existing dark-slate WebView tools switching to follow Revit's theme is an accepted change (decided).
- Comps in `review/comps/` are frozen reference since 2026-12-16 (guarded by the test `the comp set is frozen`). They change only to link the package CSS and to show a system fix. New screens, states and product copy go to the pilots (plan 6).
- Before-and-after screenshots: same data, same size, both themes. Client data never leaves the machine; use ToolMaker's screenshot archive only for local comparison, and fictional data for anything shown outside.

- Each pilot also tests onboarding, with the manual's "First run and help" section and the shared banner and help drawer (plan 5 steps 1.1d and 1b). Before showing the owner, check in both themes: first run shows the banner; **Got it** or a finished run hides it, also after a restart; a cancelled or failed run does not; last-used settings come back; **Help** and F1 open the drawer with the right docs link. Where a rule does not fit the surface (ToolMaker chat, Dokk web), do not bend it locally: record it for Task 4.

## Review Focus

1. **An archived ToolMaker tool with its own `--accent`.** It must keep its colour. → Task 1 test `archived_tool_keeps_its_accent`.
2. **ToolMaker chat pane before the WebView loads.** `ChatPaneProvider` hard-codes `--bg` and `--text` colours for the first paint; they must follow the theme. → Task 1 test `chat_pane_first_paint_matches_theme`.
3. **Dokk in a browser set to dark.** It must follow the OS until a user setting exists. → Task 2 test `dokk_follows_os_theme`.
4. **MCPTools with an older `Reope.Design.WebView` loaded by another add-in.** It must still render (plan 4 version skew). → Task 3 WarmBench test `mcptools_with_old_backend_renders`.
5. **A pilot looks right only in light.** → each task's last step runs critique and audit in both themes.

---

### Task 1: ToolMaker

**Files (in `ToolMaker`):** `WebUI/reope-theme.css` (replaced by `@reopecom/design/reope.css`, keeping the injection before tool CSS in `Ui/ReopeWebView.cs`), `Ui/ReopeWindowChrome.cs` (`Apply(this Window)` becomes a thin wrapper over `ApplyReopeTheme()`), `Chat/ChatPaneProvider.cs` (first-paint colours from `ReopeTokens`), `Ui/ReopeWebView.cs` (sends ToolMaker's own theme message, in its existing message format), `Docs/onboarding/ui-theming-and-branding.md`.

- [ ] **Step 1.1: Take before screenshots:** the chat pane, a WPF tool window and three generated WebView tools from the archive, both Revit themes.
- [ ] **Step 1.2: Write failing tests** (WarmBench): `archived_tool_keeps_its_accent`, `chat_pane_first_paint_matches_theme`, `webview_tool_follows_theme_change`, `window_chrome_uses_reope_theme`.
- [ ] **Step 1.3: Run them in Revit 2026.** Expected: FAIL.
- [ ] **Step 1.4: Make the changes.** Decide with the owner the ToolMaker items in `docs/backlog/product-findings.md`.
- [ ] **Step 1.5: Run the tests.** Expected: PASS.
- [ ] **Step 1.6: Take after screenshots,** run `/impeccable critique` on the WebView tier through the debug port in both themes, and fix P1 findings.
- [ ] **Step 1.7: Show the owner before and after.** Commit on a branch; push only with their OK.

### Task 2: Dokk `ui/`

**Files (in `dokk/ui/src`):** the app's root stylesheet (link `@reopecom/design/reope.css`), `components/Dialog.tsx`, `Confirm.tsx`, `KebabMenu.tsx` (replaced by `Dialog`, `Confirm`, `Menu` from `@reopecom/design/preact`), pages that use them; the usage page gets the chart and table patterns from the Dokk comp.

- [ ] **Step 2.1: Take before screenshots** of every page in both themes (dev server, fictional seed data).
- [ ] **Step 2.2: Write failing tests** in Dokk's test setup: `dokk_follows_os_theme`, `delete_uses_confirm_with_named_action`, `menus_open_with_keyboard`.
- [ ] **Step 2.3: Run `npm test` in `dokk/ui`.** Expected: FAIL.
- [ ] **Step 2.4: Replace the components and styles,** page by page. Decide with the owner the Dokk items in `docs/backlog/product-findings.md`.
- [ ] **Step 2.5: Run the tests and `npm run build`.** Expected: PASS.
- [ ] **Step 2.6: Run `/impeccable critique` and `/impeccable audit`** with the dev server in both themes. Fix P1 and P2.
- [ ] **Step 2.7: Show the owner before and after.** Commit on a branch.

### Task 3: MCPTools

**Files (in `MCPTools/MCPTools/frontend-mcp`):** move from React 19 and MUI 6 to Preact with `@reopecom/design/preact` and `@reopecom/design/revit` (`followRevitTheme`, `RevitProgress`); the C# host adds `ThemeBridge` and `ProgressBridge` from `Reope.Design.WebView`.

- [ ] **Step 3.1: Take before screenshots** in both themes.
- [ ] **Step 3.2: Write failing tests:** `first_paint_follows_revit_theme`, `long_job_shows_progress_and_cancels`, `mcptools_with_old_backend_renders`.
- [ ] **Step 3.3: Run them.** Expected: FAIL.
- [ ] **Step 3.4: Port the frontend** (about 750 lines) component by component; remove `@mui/*` and `react` from `package.json`.
- [ ] **Step 3.5: Run the tests.** Expected: PASS. Record the porting time and any React-only patterns met: that is the estimate for Matrix Tool.
- [ ] **Step 3.6: Critique and audit in both themes, then show the owner.** Commit on a branch.

### Task 4: Lessons back into the system

**Files (in this repo):** `docs/manual/` sections touched by what the pilots found; `docs/decisions/0003-pilots.md`.

- [ ] **Step 4.1: Write `0003-pilots.md`:** what each pilot needed that the system lacked, each with the token, component or doc change it led to, and the Matrix Tool estimate. Include how onboarding worked on each surface, and update the "First run and help" section where a surface needs its own version.
- [ ] **Step 4.2: Add any missing token or component** through plans 2–3's tasks (test first), not locally in a pilot.
- [ ] **Step 4.3: Commit** `docs: what the pilots taught`.

## Owner input in this plan

- Before each task: OK to change that repo.
- After each task: approve before and after.
- Every push, merge and deploy.
