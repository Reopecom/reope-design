# Reope Design System — Plan 2: WPF package, Revit check, gallery, ToolboxUI hookup

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship `Reope.Design.Wpf`: theme brushes, implicit control styles and a theme setter for `net48` and `net8.0-windows`. Check the locked look inside Revit before styling every control, then add a gallery add-in and the Revit theme hookup in `Reope.ToolboxUI`.

**Architecture:** `build/build.mjs` already writes typed colours and sizes to `dist/ReopeTokens.g.cs`. The package compiles that file as a link, and builds a `ResourceDictionary` per theme from it in code, so XAML never holds a hex value. Control styles live in one XAML dictionary that refers only to `DynamicResource` keys, so `ReopeTheme.Set` swaps the brushes and open windows restyle. Revit is not referenced. `Reope.ToolboxUI` reads Revit's theme and calls `ReopeTheme.Set`.

**Tech Stack:** C# 7.3 language level, WPF, `net48` and `net8.0-windows`, NUnit 4 for unit tests, WarmBench (`WarmBench.Contracts.RevitTestBase`) for tests inside Revit 2026, `reope-uicapture` for screenshots.

**Spec:** `docs/specs/2026-12-10-reope-design-system-design.md` §6.4, §6.8 (gallery), §9 (verification), §10a stage 5. Decisions: `docs/decisions/0001-foundations.md`, `docs/decisions/0002-direction.md`.

## Global Constraints

- Comps in `review/comps/` are frozen reference since 2026-12-16 (guarded by the test `the comp set is frozen`). They change only to link the package CSS and to show a system fix. New screens, states and product copy go to the pilots (plan 6).
- Targets `net48` and `net8.0-windows`, `LangVersion` 7.3, `UseWPF` true. No Revit API reference in `Reope.Design.Wpf`.
- Every colour, size and duration comes from `ReopeTokens.g.cs`. No hex literal, font name or pixel value in XAML or C# except in that generated file. The token test in step 1.1 enforces it.
- Brushes are `DynamicResource` and frozen per theme. Keys are `Reope.<TokenName>Brush` for colours (for example `Reope.SurfaceRaisedBrush`) and `Reope.<TokenName>` for sizes.
- Both themes and both densities (comfortable, compact) for every style. Compact is for panes docked in Revit.
- Styles set defaults only. A tool that sets `Background` on one control still wins (no `Setter` in a template trigger that overrides a local value).
- Button templates are custom: a flat border bound to the templated parent. The default template's triggers override `Background`.
- Fonts load from embedded TTF streams: IBM Plex Sans (Regular, SemiBold) and IBM Plex Mono (Atkinson until the owner's Revit check, 2026-12-17). OFL. *Update 2026-12-18:* the UI font is now Inter (Regular, SemiBold), with no feature settings in WPF. IBM Plex Mono stays. See `docs/decisions/0003-inter.md`.
- Windows high contrast: when `SystemParameters.HighContrast` is true, styles fall back to `SystemColors` keys.
- Focus: a 2 px ink outline (`focus-ring`, `focus-ring-width`, `focus-ring-offset`) on every focusable control, via `FocusVisualStyle`.
- Look-and-feel calls are the owner's. Claude lists small details it decided.
- Outward actions need the owner's OK: creating the GitHub repo, pushing, publishing NuGet packages.

## Review Focus

1. **Theme switch with a window open.** `ReopeTheme.Set(Dark)` while a window shows must restyle it without reopening, including a `DataGrid` already scrolled. → Task 1 test `set_swaps_brushes_in_merged_dictionary`, Task 5 WarmBench test `open_window_restyles_on_revit_theme_change`.
2. **Tool overrides a style.** A local `Background` on a `Button` must survive hover and press. → Task 3 test `local_background_survives_hover_and_press`.
3. **Two add-ins, two versions.** Revit loads one `Reope.Design.Wpf` for all add-ins. A second `ApplyReopeTheme` call on the same `Application` must not merge the dictionary twice. → Task 1 test `apply_twice_merges_once`.
4. **High contrast on.** Text and borders must use system colours, and the focus outline must stay visible. → Task 3 test `high_contrast_uses_system_colours`.
5. **Revit before 2024.** No theme API: tools stay light and must not throw. → Task 5 test `revit_2023_stays_light`.

---

### Task 1: Package skeleton, theme brushes and `ReopeTheme`

**Files:**
- Create: `packages/wpf/Reope.Design.Wpf/Reope.Design.Wpf.csproj`
- Create: `packages/wpf/Reope.Design.Wpf/ReopeTheme.cs`
- Create: `packages/wpf/Reope.Design.Wpf/ReopeResources.cs`
- Create: `packages/wpf/Reope.Design.Wpf/WindowExtensions.cs`
- Create: `packages/wpf/Reope.Design.Wpf.Tests/Reope.Design.Wpf.Tests.csproj`, `ThemeTests.cs`
- Modify: `build/build.mjs` (copy TTFs to `dist/fonts/`), `test/build.test.mjs`

**Interfaces:**
- Consumes: `Reope.Design.ReopeTokens.{Light,Dark,Comfortable,Compact,Scale}` from `dist/ReopeTokens.g.cs` (static readonly `Color`, `const double`, `const int`, `TimeSpan`).
- Produces:
  - `public enum ReopeThemeKind { Light, Dark }`, `public enum ReopeDensity { Comfortable, Compact }`
  - `public static class ReopeTheme { ReopeThemeKind Current; void Set(ReopeThemeKind theme); event EventHandler<ReopeThemeKind> Changed; }`
  - `public static class ReopeResources { ResourceDictionary Build(ReopeThemeKind theme, ReopeDensity density); internal ResourceDictionary Build(ReopeThemeKind theme, ReopeDensity density, bool highContrast); }`. The public overload reads `SystemParameters.HighContrast`. Tests see internals through `InternalsVisibleTo`. Keys: `Reope.<Name>Brush` (frozen `SolidColorBrush`), `Reope.<Name>` (double), `Reope.FontSans`, `Reope.FontMono` (`FontFamily`).
  - `public static class WindowExtensions { void ApplyReopeTheme(this Window w, ReopeDensity density = Comfortable, bool lightOnly = false); void ApplyReopeTheme(this Application app, ReopeDensity density = Comfortable, bool lightOnly = false); }`

- [ ] **Step 1.1: Write the failing node test** in `test/build.test.mjs`: `the WPF package holds no hex colour, font name or px value outside the generated file`. It reads every `*.cs` and `*.xaml` under `packages/wpf/Reope.Design.Wpf/` except `ReopeTokens.g.cs` and asserts no match for `/#[0-9a-fA-F]{6}\b|FromArgb|FromRgb|"IBM Plex/`.
- [ ] **Step 1.2: Write the failing NUnit tests** in `ThemeTests.cs` (run on an STA thread):
  - `build_has_a_brush_for_every_colour_token`: for each public static field of `ReopeTokens.Light`, `Build(Light, Comfortable)` contains `Reope.<Field>Brush`, and the brush colour equals the field.
  - `dark_brushes_differ_from_light`: `Reope.SurfaceBrush` differs between `Build(Light,…)` and `Build(Dark,…)`.
  - `compact_sizes_come_from_compact`: `Build(Light, Compact)["Reope.ControlHeight"]` is `24.0`; comfortable is `28.0`.
  - `set_swaps_brushes_in_merged_dictionary`: after `app.ApplyReopeTheme()` and `ReopeTheme.Set(Dark)`, `app.Resources["Reope.SurfaceBrush"]` has the dark colour, and `Changed` fired once with `Dark`.
  - `apply_twice_merges_once`: two `ApplyReopeTheme` calls leave one Reope dictionary in `MergedDictionaries`.
  - `light_only_ignores_dark`: with `lightOnly: true`, `Set(Dark)` keeps light brushes on that window.
- [ ] **Step 1.3: Run and see them fail.** Run: `dotnet test packages/wpf/Reope.Design.Wpf.Tests`. Expected: build error, `ReopeResources` not found.
- [ ] **Step 1.4: Write the csproj.** `TargetFrameworks` `net48;net8.0-windows`, `UseWPF` true, `LangVersion` 7.3, `<Compile Include="../../../dist/ReopeTokens.g.cs" Link="ReopeTokens.g.cs" />`, fonts from `dist/fonts/*.ttf` as `Resource`. In `build/build.mjs` copy `fonts/*/*.ttf` to `dist/fonts/`.
- [ ] **Step 1.5: Implement `ReopeResources.Build`** by reflecting over the token classes once and caching one dictionary per theme and density. Mark each dictionary with a key `Reope.Marker` so `ApplyReopeTheme` can find and replace it.
- [ ] **Step 1.6: Implement `ReopeTheme` and `WindowExtensions`.** `Set` replaces the marked dictionary in every registered target (application or window, held weakly) and then raises `Changed`. A window with `lightOnly` is skipped.
- [ ] **Step 1.7: Run all tests.** Run: `dotnet test packages/wpf/Reope.Design.Wpf.Tests` and `npm test`. Expected: all pass.
- [ ] **Step 1.8: Commit** `feat(wpf): theme brushes, densities and ReopeTheme setter`.

### Task 2: Revit check of the locked look (owner input)

Decides finding R21-F16 (near-white main button in dark), and the four open checks in `docs/decisions/0002-direction.md`: Atkinson's zero beside Ø at 11 px, warm grey beside Revit's dark theme, the near-white main button, and the olive title-bar line beside Revit's window frame. Also R21-F15: a slashed zero in real schedule values.

**Files:**
- Create: `gallery/Reope.Design.Gallery/` (add-in, one command `ShowCheckWindow`), `gallery/Reope.Design.Gallery/CheckWindow.xaml`
- Create: `gallery/Reope.Design.Gallery.WarmBench/CheckWindowTests.cs`
- Modify: `docs/decisions/0002-direction.md` (results), possibly `tokens/primitive/brand.json` (`role.dark.accent`)

**Interfaces:**
- Consumes: `WindowExtensions.ApplyReopeTheme`, brushes from Task 1.
- Produces: `CheckWindow`, reused as the gallery's first page in Task 4.

- [ ] **Step 2.1: Write the WarmBench test** `check_window_renders_in_both_themes` (class derives from `RevitTestBase`): opens `CheckWindow` with `ReopeTheme.Set(Light)` then `Dark`, captures each with `reope-uicapture`, and asserts the captures are not blank (more than 2 distinct colours).
- [ ] **Step 2.2: Run it and see it fail** (no window yet). Run the WarmBench project in Revit 2026. Expected: FAIL, type not found.
- [ ] **Step 2.3: Build `CheckWindow`**: title bar with small logo and title-bar line, a card holding a form (two fields, a combo box, check boxes), a five-row table with values like `Ø 200`, `EI 60`, `0.00`, `10 mm`, a main button and a secondary button. Use only Task 1 brushes and plain controls.
- [ ] **Step 2.4: Run the test.** Expected: PASS, two captures.
- [ ] **Step 2.5: Show the owner** both captures beside Revit's own UI in the same theme, at 100% and 150% scaling. Ask about each of the five checks separately.
- [ ] **Step 2.6: Record the answers** in `docs/decisions/0002-direction.md` under "Checked in Revit". If the owner picks the mid-grey dark main button, change `role.dark.accent`, `accent-hover` and `accent-pressed` in `tokens/primitive/brand.json`, run `npm test` (contrast pairs must pass), and rebuild.
- [ ] **Step 2.7: Commit** `docs: Revit check of the locked look` (plus `fix(tokens): …` if a token changed).

### Task 3: Implicit control styles

**Files:**
- Create: `packages/wpf/Reope.Design.Wpf/Styles/Controls.xaml` and one file per control family: `Button.xaml`, `TextInput.xaml` (`TextBox`, `PasswordBox`), `ComboBox.xaml`, `Toggle.xaml` (`CheckBox`, `RadioButton`), `Lists.xaml` (`ListBox`, `ListView`, `TreeView`), `DataGrid.xaml`, `TabControl.xaml`, `ProgressBar.xaml`, `ScrollBar.xaml`, `ToolTip.xaml`, `Window.xaml`
- Create: `packages/wpf/Reope.Design.Wpf/ReopeStyles.cs` (named style keys)
- Test: `packages/wpf/Reope.Design.Wpf.Tests/StyleTests.cs`

**Interfaces:**
- Consumes: brush and size keys from Task 1.
- Produces: implicit styles for all §6.4 controls; named keys `Reope.Button.Primary`, `Reope.Button.Subtle`, `Reope.Button.Danger`, `Reope.TitleBar`, `Reope.Message.Danger`, `Reope.Message.Warning`, `Reope.FieldError`, exposed as constants on `ReopeStyles`.

Behaviour copied from the reference CSS (`review/comps/reope-draft.css`), which the owner approved:
- Main button: `accent` fill, `on-accent` text, SemiBold, 16 px side padding. Danger: `danger`, `on-danger`, only inside a confirm.
- Disabled: `text-disabled`, `disabled-bg`, `disabled-border`. It must look disabled even on a main or danger button.
- Invalid field: `border-invalid` border plus a `Reope.FieldError` text below.
- Selected `DataGrid` row: `selection` background plus a check box column when rows are picked to act on, and a "N selected" text in the card header (see `states.html` and the ToolMaker comp).
- Progress: `progress-track`, `progress-fill`, height `progress-height`.
- Title bar: `surface-raised` with a 2 px `title-bar-line` bottom border. In high contrast it uses `SystemColors.WindowTextBrush`.

- [ ] **Step 3.1: Write failing tests** in `StyleTests.cs`, each rendering the control in a 200 × 100 host and reading back properties:
  - `button_uses_surface_raised_and_border_strong`
  - `primary_button_uses_accent`
  - `disabled_primary_button_uses_disabled_colours`
  - `local_background_survives_hover_and_press` (set `Background` locally, raise `IsMouseOver` and `IsPressed` through the template's visual states, assert the colour is unchanged)
  - `textbox_invalid_uses_border_invalid` (set `Validation.HasError` through a failing binding)
  - `focus_visual_is_two_px_ink` (the `FocusVisualStyle` outline thickness is `ReopeTokens.Scale.FocusRingWidth`, brush `Reope.FocusRingBrush`)
  - `compact_button_is_24_high`
  - `high_contrast_uses_system_colours` (call the internal `ReopeResources.Build(…, highContrast: true)` and assert `Reope.TextBrush` equals `SystemColors.WindowTextBrush`)
- [ ] **Step 3.2: Run and see them fail.** Run: `dotnet test packages/wpf/Reope.Design.Wpf.Tests --filter StyleTests`. Expected: FAIL.
- [ ] **Step 3.3: Write the styles**, one control family at a time. Merge them all from `Controls.xaml`, and merge `Controls.xaml` in `ApplyReopeTheme`.
- [ ] **Step 3.4: Run the tests.** Expected: PASS. Then run step 1.1's node test. Expected: PASS (no literals in XAML).
- [ ] **Step 3.5: Commit** `feat(wpf): implicit styles and named variants`.

Also closes the WPF findings of the last comp critique (R26, see plan 3 for the ID legend). Each gets a test in `StyleTests.cs`:
- R26-F4: `number_box_shows_range` — the `Reope.NumberBox` style shows a hint slot and sets `Minimum`/`Maximum`; an out-of-range value sets `Validation.HasError` and the field error text names the range ("1 to 1000 mm").
- R26-F7: `access_key_underline_follows_windows` — buttons, labels and check boxes use `AccessText`, so the underline shows while Alt is held (the comps cannot show this).
- R26-F29: `number_box_width_capped` — `MaxWidth` about 8 characters plus the unit.
- R26-F33: `datagrid_combo_cells_edit_in_place` — `DataGridComboBoxColumn` cells get the same well and border as text cells, so From and To change without remove and add.
- R26-F35: `dialog_caption_matches_tool_window` — `Reope.TitleBar` on a dialog has the same Help and Close buttons as on a tool window.

### Task 4: Gallery add-in

**Files:**
- Modify: `gallery/Reope.Design.Gallery/` with pages Buttons, Inputs, Lists and grids, Progress and messages, Dialogs, Title bars. Each page shows every state of its controls (default, hover, focus, pressed, disabled, loading, error) in the current theme and density, with fictional sample data labelled as sample.
- Create: `gallery/Reope.Design.Gallery.WarmBench/GalleryTests.cs`

**Interfaces:**
- Consumes: Task 3 styles; `CheckWindow` from Task 2.
- Produces: `GalleryWindow` with a theme toggle and a density toggle, used by plan 5's manual screenshots and plan 6's before and after.

- [ ] **Step 4.1: Write the WarmBench test** `every_gallery_page_renders_in_both_themes_and_densities`: four combinations per page, captures saved to `gallery/shots/` (git-ignored), each not blank and not clipped (no element's bounds outside its parent).
- [ ] **Step 4.2: Run it.** Expected: FAIL, pages missing.
- [ ] **Step 4.3: Build the pages.**
- [ ] **Step 4.4: Run the test.** Expected: PASS. Look at every capture at 100% and 150% before going on.
- [ ] **Step 4.5: Run `/impeccable critique` on the captures** (design review from screenshots, spec §6.7 item 15). Fix P1 findings and record the others in the ledger.
- [ ] **Step 4.6: Show the owner** the captures (spec §10a stage 5). Record changes they ask for, apply them, and re-run step 4.4.
- [ ] **Step 4.7: Commit** `feat(gallery): gallery add-in with every control state`.

### Task 5: Revit theme hookup in `Reope.ToolboxUI`

**Files (in `toolbox-revit`, branch of its own):**
- Create: `toolbox-revit/ToolboxUI/Theme/RevitThemeBridge.cs`
- Modify: `toolbox-revit/ToolboxUI/ToolboxUI.csproj` (reference `Reope.Design.Wpf` as a project or local package), `PublicAPI.Unshipped.txt`
- Create: a WarmBench test `RevitThemeBridgeTests.cs`

**Interfaces:**
- Consumes: `ReopeTheme.Set`, `ReopeTheme.Changed`.
- Produces: `public static class RevitThemeBridge { void Start(UIControlledApplication app); }`. It reads `UIThemeManager.CurrentTheme` on start, calls `ReopeTheme.Set`, and subscribes to `UIApplication.ThemeChanged` (Revit 2024 and later, behind the existing per-year build constants). Before 2024 it sets `Light` and returns.

- [ ] **Step 5.1: Write WarmBench tests:**
  - `start_sets_current_revit_theme`
  - `open_window_restyles_on_revit_theme_change` (open a styled window, switch Revit's theme with `UIThemeManager.CurrentTheme = Dark`, assert the window's `Reope.SurfaceBrush` is the dark colour)
  - `revit_2023_stays_light` (the 2023 build: `Start` sets Light and throws nothing)
- [ ] **Step 5.2: Run them.** Expected: FAIL, `RevitThemeBridge` missing.
- [ ] **Step 5.3: Implement `RevitThemeBridge`.** Update `PublicAPI.Unshipped.txt`.
- [ ] **Step 5.4: Run the tests** in Revit 2024, 2025 and 2026, and the 2023 test in Revit 2023. Expected: PASS.
- [ ] **Step 5.5: Commit** in `toolbox-revit`: `feat(ui): follow Revit's theme through Reope.Design.Wpf`. Ask the owner before pushing.

### Task 6: Package and docs

**Files:**
- Modify: `packages/wpf/Reope.Design.Wpf/Reope.Design.Wpf.csproj` (package id, version `1.0.0-preview.1`, README)
- Create: `packages/wpf/README.md` (adoption steps: reference, `ApplyReopeTheme`, `lightOnly` for legacy repos, what counts as adopted)
- Modify: `docs/artifact/README.md` ("Using tokens" gains the WPF recipe for styles and the logo `OpacityMask`)

- [ ] **Step 6.1: Write the failing node test** `the WPF package packs for both targets`: runs `dotnet pack packages/wpf/Reope.Design.Wpf -o dist/nuget` and asserts the `.nupkg` holds `lib/net48/Reope.Design.Wpf.dll` and `lib/net8.0-windows7.0/Reope.Design.Wpf.dll`. Skip without dotnet.
- [ ] **Step 6.2: Run it.** Expected: FAIL until package metadata is set.
- [ ] **Step 6.3: Set the metadata and write the README.**
- [ ] **Step 6.4: Run `npm test` and `dotnet test`.** Expected: all pass.
- [ ] **Step 6.5: Commit** `feat(wpf): package for net48 and net8`. Publishing the package waits for the owner's OK.

## Owner input in this plan

- Task 2: the five Revit checks.
- Task 4: gallery review.
- Task 5 and 6: OK to push `toolbox-revit` and to publish the package.
