# Reope Design System — Plan 4: Coupled Revit components, theme first

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A web page hosted through WebViewCore paints in Revit's theme on first load and follows every theme change, including in a docked pane that rebuilds its WebView. Then add the next pair, progress with Cancel.

**Architecture:** The C# half (`Reope.Design.WebView`) listens to `ReopeTheme.Changed` (plan 2), puts `theme=<light|dark>` in WebViewCore's `Query` before navigation, and sends a `$theme` message on change and on every `Initialized`, following the `$route` pattern in `WebViewCoreShared/WebView2UserControl.xaml.cs`. The web half (`@reopecom/design/revit`) reads the query on start, listens for `$theme`, and sets `data-theme` on `<html>`, which `reope.css` (plan 3) reads.

**Tech Stack:** C# 7.3 language level, `net48` and `net8.0-windows`; WebViewCore (`WebViewCoreShared`, `@reopecom/web-view-core` with `/signals`); Preact signals for the web half only; NUnit, Vitest, WarmBench.

**Spec:** `docs/specs/2026-12-10-reope-design-system-design.md` §6.5b, §9 (coupled components).

## Global Constraints

- No Revit API reference in `Reope.Design.WebView`. Revit work comes in through callbacks or an interface supplied by `Reope.ToolboxUI`.
- Messages are additive within a major version. Each half ignores messages and fields it does not know. A missing reply leaves the tool usable.
- Header names start with `$` like `$route`: `$theme`, then `$progress`, `$cancel`.
- The theme reaches the first paint: no flash of the wrong theme.
- Signals are allowed in this package only (spec §6.5a keeps them out of the plain components).
- Both halves live in `packages/webview/<pair>/` and change in one PR.
- ToolMaker is outside this plan; it keeps its own bridge (`Ui/ReopeWebView.cs`) until plan 6.

## Review Focus

1. **Docked pane undocked.** The WebView is rebuilt and must get the current theme again. → Task 1 WarmBench test `undocked_pane_keeps_theme`.
2. **Old C# half, new web half.** No `theme` query and no `$theme` message: the page falls back to `prefers-color-scheme` and stays usable. → Task 2 test `no_backend_falls_back_to_os`.
3. **New C# half, old web half.** An unknown `$theme` message must be ignored without an error in the console. → Task 1 test `old_page_ignores_theme_message` (a stub page with no handler).
4. **Theme changes during navigation.** A change between setting `Query` and `Initialized` must not be lost. → Task 1 test `change_before_initialized_is_sent_on_initialized`.
5. **Cancel after the job finished.** A late `$cancel` must be ignored and the tool must not throw. → Task 3 test `late_cancel_is_ignored`.

---

### Task 1: C# half of the theme pair

**Files:**
- Create: `packages/webview/theme/csharp/Reope.Design.WebView.csproj`, `ThemeBridge.cs`
- Create: `packages/webview/theme/csharp.Tests/ThemeBridgeTests.cs`
- Create: `packages/webview/theme/warmbench/ThemeBridgeWarmTests.cs`

**Interfaces:**
- Consumes: `ReopeTheme.Current`, `ReopeTheme.Changed` (plan 2 Task 1); WebViewCore's `WebView2UserControl.Query` (`Dictionary<string,string>`), its `Initialized` event and its message send method (the one `$route` uses).
- Produces: `public interface IWebViewTarget { IDictionary<string,string> Query { get; } event EventHandler Initialized; void Send(string header, string json); }`, `public static IWebViewTarget WebViewTarget.For(WebView2UserControl view)`, and `public sealed class ThemeBridge : IDisposable { ThemeBridge(IWebViewTarget view); }`. Message shape: header `$theme`, body `{"theme":"light"|"dark"}`.

- [ ] **Step 1.1: Write failing unit tests** with a fake `IWebViewTarget`: `sets_query_before_navigation`, `sends_on_change`, `sends_on_every_initialized`, `change_before_initialized_is_sent_on_initialized`, `dispose_unsubscribes`.
- [ ] **Step 1.2: Run `dotnet test packages/webview/theme/csharp.Tests`.** Expected: FAIL.
- [ ] **Step 1.3: Implement `ThemeBridge`.**
- [ ] **Step 1.4: Run.** Expected: PASS.
- [ ] **Step 1.5: Write WarmBench tests** `first_paint_is_dark_in_dark_revit` (read the page's computed `--reope-surface` on `DOMContentLoaded`), `follows_revit_theme_change`, `undocked_pane_keeps_theme`, `old_page_ignores_theme_message`. Run in Revit 2026. Expected: PASS.
- [ ] **Step 1.6: Commit** `feat(webview): theme bridge, C# half`.

### Task 2: Web half of the theme pair

**Files:** Create `packages/web/src/revit/theme.ts`, `packages/web/test/revit-theme.test.ts`; modify `packages/web/package.json` (`exports["./revit"]`).

**Interfaces:**
- Consumes: `@reopecom/web-view-core/signals` (`webViewSignal`), the `theme` query parameter.
- Produces: `export function followRevitTheme(root?: HTMLElement): () => void` (returns an unsubscribe) and `export const revitTheme: ReadonlySignal<'light' | 'dark' | null>`.

- [ ] **Step 2.1: Write failing tests:** `reads_query_on_start`, `applies_theme_message`, `ignores_unknown_fields`, `no_backend_falls_back_to_os` (no query, no message: `data-theme` stays unset so `prefers-color-scheme` applies).
- [ ] **Step 2.2: Run `npx vitest run`.** Expected: FAIL.
- [ ] **Step 2.3: Implement.**
- [ ] **Step 2.4: Run.** Expected: PASS.
- [ ] **Step 2.5: Commit** `feat(revit): theme bridge, web half`.

### Task 3: Second pair, progress with Cancel

Uses the running state drawn in `review/comps/states.html` (progress bar, words for how far, Cancel in place of Close).

**Files:** `packages/webview/progress/csharp/ProgressBridge.cs` and tests; `packages/web/src/revit/progress.tsx` and tests.

**Interfaces:**
- Produces (C#): `public sealed class ProgressBridge { ProgressBridge(IWebViewTarget view); void Report(int done, int total, string label); void Finish(string message, MessageTone tone); event EventHandler CancelRequested; }`. Messages: `$progress` `{"done":84,"total":182,"label":"Linking doors"}`, `$progress-end` `{"message":"…","tone":"success"}`, and from the page `$cancel` `{}`.
- Produces (web): `<RevitProgress />`, which renders the footer progress and the Cancel button from the `$progress` signal, and the result `Message` on `$progress-end`.

- [ ] **Step 3.1: Write failing tests:** `report_sends_progress`, `cancel_message_raises_event`, `late_cancel_is_ignored`, `RevitProgress_shows_words_and_bar` ("Linking 84 of 182 doors" and `<progress value="84" max="182">`), `RevitProgress_cancel_sends_message`, `RevitProgress_end_shows_message_with_role_alert`.
- [ ] **Step 3.2: Run both test suites.** Expected: FAIL.
- [ ] **Step 3.3: Implement both halves.**
- [ ] **Step 3.4: Run.** Expected: PASS. Then a WarmBench test `cancel_stops_a_running_job` with a fake 5-second job.
- [ ] **Step 3.5: Commit** `feat(webview): progress with Cancel pair`.

### Task 4: Version-skew test and docs

**Files:** `packages/webview/README.md`; `test/webview-skew.test.mjs`.

- [ ] **Step 4.1: Write the failing test** `each pair lists its messages and both halves ignore unknown ones`: parses `packages/webview/*/messages.json` (one per pair: header, direction, fields, since) and asserts every header used in C# and TS source appears there.
- [ ] **Step 4.2: Run.** Expected: FAIL until `messages.json` exists.
- [ ] **Step 4.3: Write `messages.json` for both pairs and the README** (adoption: reference the NuGet, call `new ThemeBridge(WebViewTarget.For(view))`, call `followRevitTheme()`).
- [ ] **Step 4.4: Run `npm test`.** Expected: PASS.
- [ ] **Step 4.5: Commit** `docs(webview): messages and adoption`.

## Owner input in this plan

- OK to push and publish `Reope.Design.WebView`.
