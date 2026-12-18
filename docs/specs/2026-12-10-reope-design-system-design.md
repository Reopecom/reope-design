# Reope Design System — design

Status: approved 2026-12-10 · colleague review (tracked changes) applied 2026-12-10 · one web framework (Preact), a small component library and coupled Revit components added 2026-12-14 (§3, §5, §6.1, §6.5–6.5b, §6.9–6.10, §7, §9–11)

## 1. Intent

Reope ships many tools across roughly 100 repositories. Each one looks different today. Dokk is light with gold accents. ToolMaker's WPF tier is light, but its WebView tier is dark slate. NightRunner uses Power BI colours, and toolbox-revit has its own `Styles.xaml`. The **Reope Design System** gives all of them one shared UI framework: tokens, rules, components, patterns and a manual. It should look attractive, stay accessible, adapt to many tool types, and be complete.

It is a **product UI** system, and it stands apart from the existing *Reope Design Manual* (claude.ai artifact). That manual covers slides and marketing: Semplicita Pro, uppercase headlines and a 24px minimum text size. This system shares one primitive palette with the Design Manual and takes its contrast discipline from it. Nothing else carries over: type, case, sizes and layout are its own. The token pipeline also writes the Design Manual's colour tokens, so a brand colour changes in one place. Tools are Operate-mode surfaces: dense, task-focused and familiar.

Reope is the primary brand. Swapping in another brand (a client's logo and colours, with the overall style kept) is designed for now and built in phase 2.

## 2. Goals, non-goals, anti-goals

**Goals**
- One token source that generates every platform output: WPF, CSS and TS.
- Every tool follows Revit's light or dark theme. Both themes ship in phase 1.
- Most WPF repos adopt it by adding a package and one call, with no per-control rewrites.
- A manual that covers every Reope surface type (§4), with Revit-specific patterns.
- A visual, browsable presentation of the system.
- A skill, so coding agents in any Reope repo apply the system without being told.
- WCAG 2.2 AA in both themes.

**Non-goals (phase 1)**
- Building another brand (phase 2; the architecture allows it now, §8).
- A full component library in WPF or on the web. Phase 1 ships a small Preact set (§6.5a) and the first coupled Revit components (§6.5b). The rest grows in one piece at a time (§6.10).
- Figma libraries. Code is the only source.
- Restyling Revit's own `TaskDialog`. It gets text rules only.
- Marketing, slides and print. These stay in the Reope Design Manual.

**Anti-goals (failure even if it technically works)**
- Tools that look like Microsoft Fluent, MUI or Vuetify defaults with a Reope colour on top.
- A system only its author can maintain.
- Rules so rigid that tools fork the tokens to get work done. Bending is designed in (§6.7, item 11).
- Tools that clash with Revit: wrong theme, or chrome that is louder than Revit's own.
- Generic "AI admin dashboard" look: purple-blue gradients, emoji cards, left-border cards, decorative motion.

## 3. Constraints

- **Runtimes.** Per `Reope.Revit.Sdk`, add-ins target Revit 2022–2024 on `net48`, 2025–2026 on `net8.0-windows` and 2027 on `net10.0-windows`. Every WPF output must build for all three.
- **One version per Revit process.** Every add-in loads into the same Revit process, so the first `Reope.Design.Wpf` version loaded serves every add-in, exactly as `Reope.ToolboxUI` (floated to latest by the SDK) does today. *Builder-check call:* follow the same rule. Within a major version, changes stay backward compatible (additive tokens and styles only). A breaking major ships under a new assembly name (`Reope.Design.Wpf.V2`), so old and new can load side by side.
- **Byte-loaded assemblies.** WarmBench byte-loads add-in assemblies, so BAML and pack-URI resolution can fail. ToolMaker already builds its WPF styles in C# code for this reason (`Ui/ReopeWindowChrome.cs`). The WPF output must therefore be **generated C#** that builds the `ResourceDictionary` and styles in code. Fonts must also load without pack URIs: embedded resource streams, or files next to the DLL.
- **Offline WebView.** ToolMaker-generated rich tools must work offline: no CDNs, inline or sidecar CSS/JS only. The CSS output must be a single self-contained file, with fonts inlined or shipped alongside.
- **Revit theme.** Revit 2024+ exposes the current UI theme and a change event through its API. Earlier versions are light only. Tools follow Revit's theme and update live when it changes.
- **OS high contrast.** Respect Windows contrast themes: WPF `SystemParameters.HighContrast` and system colours, web `forced-colors`. No separately designed third theme. (Builder's call, confirmed here.)
- **Licensing.** Every bundled font and icon set must have an open licence (OFL, MIT or Apache). Semplicita Pro is not used in tool UIs.
- **One web framework.** The team is moving its web frontends to one framework, Preact. Dokk uses it today. The aim is to move all web apps to Preact eventually, React and Vue alike. They move when they are next worked on. New web components are written for Preact only.
- **Stacks in use.** WPF (about 60 active repos); WebView2 + React, some with MUI (about 15); Preact with plain CSS (Dokk admin); Vue 2 + Vuetify (radar-dashboard); Python and others with no UI.
- **Existing distribution.** The `reope` Claude Code marketplace (`Reopecom/reope-agent-kit`) already serves plugins from other repos. The `@reopecom` npm scope exists (`@reopecom/web-view-core`).

## 4. Surfaces the system serves

| Surface | Where | What the system provides |
|---|---|---|
| WPF tool windows | ~60 repos, toolbox-revit, ToolMaker WPF tier | Generated C# theme, implicit styles for standard controls, window chrome, Revit theme hookup |
| WebView2 panels | ~15 repos, ToolMaker rich tier | Self-contained CSS (vars + base styles for plain HTML), TS tokens, Preact components, coupled Revit components |
| Web admin | Dokk `ui/`, radar-dashboard, ToolFinder admin | Same CSS and Preact components, plus page-shell, navigation, table and form patterns |
| AI-generated tools | ToolMaker | Generator rules: the token contract, "plain controls, theme owns the look" |
| Revit ribbon | all add-ins | Icon spec (16/32px, light and dark variants), icon set |
| Revit `TaskDialog` | many simple tools | Content rules only |

## 5. Approaches considered

- **A. Tokens + base styles (thin core), growing into B. Chosen.** One repo produces tokens, generated platform themes and base styles that restyle the standard controls tools already use. Revit patterns start as documented recipes and are promoted to shared code once real reuse appears. Chosen because it reaches the most repos fastest (implicit WPF styles restyle existing windows), it matches how ToolMaker already themes generated tools, and one small team can sustain it.
- **B. Full component libraries in WPF and React from the start.** Most consistent, but there are two libraries to maintain before anyone benefits, and Preact and Vue apps get only part of it. Kept as the direction A grows into. *Update 2026-12-14:* the choice of one web framework removes the split between React and Preact, so the web half of B starts now with a small set (§6.5a). WPF keeps implicit styles.
- **D. Material Design with a Reope wrapper.** Rejected 2026-12-14. Tools would read as Google's, which is an anti-goal (§2). On the web it means MUI, which needs React or Preact's compatibility layer.
- **E. Tailwind.** Not used. It cannot style WPF, and ToolMaker's generated tools are plain HTML with no build step. The CSS variables would let a repo map its own Tailwind theme to the tokens if it ever needs to.
- **F. React components, used in Preact through `preact/compat`.** Works, and the layer is small (about 4 kB). Rejected because the target is Preact: signals are built in there and are what WebViewCore binds to, and the components are mostly native HTML, so React's larger libraries add little.
- **C. Skin Microsoft Fluent (WPF theme + web components).** Lots of free components and accessibility work, but the Fluent WPF theme needs .NET 9+, so only Revit 2027 (net10) could use it, not 2022–2026. Tools would also read as Microsoft, not Reope. Rejected.
- **Tokens only, each repo themes itself.** Rejected. This is today's drift with shared colour values.

## 6. The design

### 6.1 Repository

New repo **`Reopecom/reope-design`**, the single source for tokens, outputs, manual and skill. A sketch, refined by the builder:

```
tokens/            source tokens (DTCG JSON): primitive, semantic, component layers; light + dark
build/             token pipeline (Style Dictionary or equivalent) + contrast tests
packages/wpf/      Reope.Design.Wpf (NuGet): generated C# theme, implicit styles, theme switcher, fonts
packages/web/      @reopecom/design (npm): reope.css (self-contained), tokens.ts, Preact components
packages/webview/  coupled Revit components: Reope.Design.WebView (NuGet, C# half) + @reopecom/design/revit (web half)
gallery/           Revit add-in showing every control and pattern in both themes (runs via WarmBench)
docs/              the manual in Markdown: source for the visual presentation
plugin/            Claude Code plugin `reope-design` (skill), listed in the reope marketplace
```

One PR changes tokens, outputs, docs and skill together.

### 6.2 Tokens

- **Three layers.** *Primitive* (raw ramps: `olive-50…950`, `neutral-…`, `red-…`) → *semantic* (`surface`, `surface-raised`, `text`, `text-muted`, `border`, `accent`, `accent-text`, `on-accent`, `focus-ring`, `danger`, `warning`, `success`, `info`, `selection`, plus their hover, active and disabled variants) → *component* (only where a component needs its own knob, e.g. `button-primary-bg`). Tools consume semantic and component tokens only, never primitives.
- **Format.** DTCG JSON (W3C Design Tokens spec) as the source.
- **Ramps.** Built in OKLCH with a documented job per step (background, hover, border, solid, text), in the manner of Radix Colors.
- **Palette source.** Reope brand colours from the Design Manual: olive `#8b7d3b`, olive-dark `#5a512a`, gold `#cf8a29`, yellow `#fab120`, burgundy `#7d2a3e`, ink `#242426`, beige `#f5eee0`. Status colours (danger, warning, success, info) are separate from brand colours. **The UI accent is ink** (near-black in light theme, near-white in dark), Picked 2026-12-14. Links are ink and always underlined, and the focus ring is ink, since 2026-12-15: gold sat on top of the warning colour. Each status colour has an `on-` token for text on its fill. The pipeline also writes the colour part of the Design Manual's `tokens.json` from these primitives. The manual's slide type and spacing stay its own.
- **Accent vs accent text.** Whichever accent wins, `accent` (fills, borders, focus) and `accent-text` (text and icons) are separate tokens. In light theme no brand accent passes AA as small text (WCAG 2.2 ratios):

  | Colour | On white | On beige | On ink `#242426` |
  |---|---|---|---|
  | olive `#8b7d3b` | 4.1:1 | 3.6:1 | 3.8:1 |
  | gold `#cf8a29` | 2.9:1 | 2.5:1 | 5.4:1 |
  | yellow `#fab120` | 1.9:1 | 1.6:1 | 8.4:1 |
  | olive-dark `#5a512a` | 7.9:1 | 6.9:1 | 2.0:1 |

  So no brand colour works as small text in light theme. Since 2026-12-15 `accent-text` is ink in both themes (see §6.2 Palette source). A gold fill would take ink, not white, as text on it.
- **Categorical.** A small set of distinct, equally weighted hues for grouping: data series, tags, tool categories, areas of a multi-part tool. Each has a solid and a tint step per theme, and the solid passes AA as text on `surface`. Categorical colours never carry status and are never the only cue. Since 2026-12-15 they are marks only (chart series, legend keys, the square on a tag), never text colour: they sit as close as 4.7 to the status colours, and a search found no usable set of five that clears them by 15. Any two solids stay at least 15 apart in full colour vision, 8 with red-green and 6 with blue-yellow colour blindness (OKLab distance × 100), and a test checks it. Picked 2026-12-14, with the reasons in `docs/decisions/0001-foundations.md`:

  | Name | Solid, light | Solid, dark |
  |---|---|---|
  | olive | `#525000` | `#b69e16` |
  | burgundy | `#7d2a3e` (exact brand burgundy) | `#e7768a` |
  | blue | `#004671` | `#37a8ec` |
  | plum | `#6a4fa9` | `#cab5fb` |
  | teal | `#027d6c` | `#4adfb4` |

  Since 2026-12-17 the dark solids share one lightness band (OKLCH L within 0.12, R21-F25), so dark plum and teal moved down from `#d4c8ff` and `#4ce1b6`. `tools/search-dark-plum.mjs` found the plum. Series take the categories in token order: blue, burgundy, plum, teal, olive. Olive comes last, so the largest series never reads as the brand (R26-F28).

  The same family feeds data visualisation (§6.7, item 9).
- **Other families.** Type scale (fixed rem/px, ratio ~1.125–1.2, 13–14px base), spacing (4px base), radius, elevation, motion (150–250ms, state changes only; reduced motion respected), density: compact (24px controls) for docked Revit panes, comfortable (28px) for web pages and large tool windows. Values and reasons in `docs/decisions/0002-direction.md`.
- **Contrast is tested.** The token build fails if any documented text/background pair falls under AA in either theme.

### 6.3 Typography

- **One UI font** for every tool surface, OFL-licensed and bundled. **Inter**, with IBM Plex Mono. Atkinson Hyperlegible Next was picked 2026-12-14 and replaced 2026-12-17 by IBM Plex Sans, after the check inside Revit, because of its slashed zero. *Update 2026-12-18:* Inter replaced IBM Plex Sans, which the owner found narrow and pixelated at small sizes (`docs/decisions/0003-inter.md`). The web turns on `font-feature-settings: "cv05" 1`, a tail on lowercase l. WPF uses plain Inter, because WPF cannot turn on cv05. Zero stays without a slash.
- Tabular numerals in tables and numeric fields. Sentence case in UI text (not the deck's uppercase).
- A mono face for code, IDs and paths: IBM Plex Mono, because Inter has no mono.
- No second display or serif face. Hierarchy comes from size, weight and colour within the one family.
- The Reope logo appears as an SVG or raster asset.

### 6.4 WPF output (`Reope.Design.Wpf`)

- A generated C# class builds the `ResourceDictionary` (brushes per theme) and implicit styles for `Button`, `TextBox`, `ComboBox`, `CheckBox`, `RadioButton`, `ListBox`, `ListView`, `DataGrid`, `TreeView`, `TabControl`, `ProgressBar`, `ScrollBar`, `ToolTip`, `Window`. Brushes are `DynamicResource`, so a theme change restyles open windows.
- One entry call per window or per application, e.g. `window.ApplyReopeTheme()`. It merges resources and applies chrome.
- *Builder-check call:* `Reope.Design.Wpf` has **no Revit API reference**. It exposes a theme setter (`ReopeTheme.Set(Light | Dark)` plus a change event). The Revit hookup (read the current theme, subscribe to Revit's theme change, light-only before 2024) lives in a Revit-aware layer every tool already references: `Reope.ToolboxUI`, which is built per Revit year. That keeps one Revit-free build of the design package, which non-Revit WPF apps (e.g. the NightRunner dashboard) can use too.
- *Builder-check call:* **staged adoption.** A legacy repo with its own hard-coded colours may call `ApplyReopeTheme(lightOnly: true)` until it is cleaned up. A tool counts as *adopted* only when it is correct in both themes. The skill's adoption steps and the migration guide follow this.
- Styles set defaults only. A tool that deliberately styles one control still wins.
- Button templates are custom (flat border bound to the templated parent), because the default template's triggers override `Background` (lesson from ToolMaker).
- Named styles for variants: primary, secondary, subtle and danger buttons; compact density.
- Targets `net48` and `net8`. Fonts load from embedded streams.

### 6.5 Web output (`@reopecom/design`)

- `reope.css`: one self-contained file with custom properties for both themes (switched by an attribute set from Revit's theme via the WebView bridge, or by `prefers-color-scheme` in a plain browser), a small reset, and base styles for plain HTML controls, tables and forms. Fonts inlined or shipped alongside, so it works offline.
- `tokens.ts`: typed token values for charts and JS.
- No Vuetify theme: Vue apps move to Preact. An MUI theme is built only if Matrix Tool must match before it moves to Preact. Until a React tool moves, it uses `reope.css` and its classes directly.
- ToolMaker's `WebUI/reope-theme.css` is replaced by this file, keeping its injection-before-tool-CSS mechanism and its "consume, don't redeclare" rule.
- *Builder-check call:* **ToolMaker back-compat.** Already generated tools use the old variable names (`--bg`, `--surface`, `--accent`, `--text-dim`, …). `reope.css` keeps these as aliases of the new semantic tokens for all of major version 1, so archived tools keep rendering. On the WPF side, `ReopeWindowChrome.ApplyReopeChrome()` becomes a thin wrapper over `ApplyReopeTheme()`. Existing dark-slate WebView tools switching to follow Revit's theme is an accepted visual change (decided: follow Revit's theme).

### 6.5a Preact components (`@reopecom/design/preact`)

- **The look lives in `reope.css`.** A component adds markup, behaviour and accessibility on top of the same classes that plain HTML uses. A ToolMaker tool written in plain HTML and a Dokk page written in Preact therefore look the same. A component never carries styles of its own.
- **First set:** button, field, select, checkbox, dialog, menu, table, tabs, message, empty state. Dokk's `DialogButton` and `KebabMenu` are the starting point for dialog and menu.
- **Native first.** Build on `<dialog>`, `<select>`, popover and other native elements before writing behaviour by hand.
- **Plain parts stay portable.** These components use props and basic hooks only: no signals and no `preact/compat`. A React build then stays a small job if it is ever needed. Signals belong in §6.5b.
- Every component ships with its states, keyboard behaviour and both themes, and is shown in the artifact.

### 6.5b Coupled Revit components (`packages/webview/`)

Some parts need a web half and a C# half that belong together. They build on WebViewCore.

- **Split of responsibility.** WebViewCore carries messages and view model binding, and knows nothing about style. `reope-design` holds the pairs, with both halves in one folder and changed in one PR.
- **Web half:** Preact, bound with `webViewSignal` and `webViewCommand` from `@reopecom/web-view-core/signals`. **C# half:** a view model or service in `Reope.Design.WebView`, for `net48` and `net8`.
- **No Revit API reference**, as in §6.4. The C# half takes callbacks or an interface for the Revit work. The Revit-aware layer (`Reope.ToolboxUI`) supplies the implementation.
- **First pair: theme.** The C# half puts the theme in WebViewCore's `Query` so the first paint is right, then sends a `$theme` message when the theme changes. It follows the pattern of the existing `$route` message. It sends the theme again on every `Initialized`, because a docked pane rebuilds its WebView. The source is the `ReopeTheme` change event (§6.4).
- **Next pairs:** progress with cancel, "show in model", pick elements.
- **Versions can differ.** Revit loads one C# half for all add-ins (§3), while each tool bundles its own web half. Messages are therefore additive within a major version, and each half ignores what it does not know. A missing reply must leave the tool usable.
- **Components live inside the tool's page by default.** Hosting one component as its own WebView in a WPF window (WebViewCore's `Route`) is for WPF tools that need a single web part, since each one starts another WebView.
- **ToolMaker is outside this at first.** It has its own bridge (`Ui/ReopeWebView.cs`) with another message format. It gets `reope.css` now, and its own theme message in the pilot.

### 6.6 Icons

- One open-licence icon set for UI (Lucide, picked 2026-12-14 over Fluent System Icons).
- Ribbon icon spec: 16px and 32px, light and dark variants, grid, stroke and colour rules, export settings.

### 6.7 The manual: contents

1. **Principles.** Five or so short lines that settle arguments (e.g. "the model comes first: the tool serves the Revit model"). One of them: same look, same meaning. Elements that look alike behave alike and belong together. Different kinds of thing get visibly different treatment (a container and its satellites, required and optional, input and result).
2. **Foundations.** Colour, type, space, radius, elevation, motion, density; themes; the token layers and naming.
3. **Icons.** UI set and ribbon spec.
4. **Components.** For each: anatomy, all states (default, hover, focus, active, disabled, loading, error), do/don't, a WPF recipe and a web recipe. Button, input, select, checkbox and radio, data grid, tree, tabs, dialog, toast and inline message, progress, empty state, tooltip.
5. **Revit patterns.** Pick elements in the model; long jobs with progress and cancel; results list with "show in model"; presets and settings; sign-in and licence; batch runs; Excel export and import; error reporting.
6. **Layout templates.** Small dialog, docked pane, full tool window, admin page shell. Panes follow the order of the task: inputs first, results after. When a pane has one main action (run, export, apply), it is a single prominent primary button at the bottom of the pane, full width in narrow docked panes, and it stays visible while the content scrolls. Secondary actions sit beside or above it in a quieter style. Modal dialogs keep the Windows convention: a button row at the bottom right, primary action first. Views that show data lead with what matters most: a few key figures, then charts, then the detailed list. Filters sit above what they affect, and the current state stays visible (active filters, selection count). Use a data grid for records people sort or select, a chart for trends and comparisons, and a plain number for a single figure. Leave no stranded space: short content is grouped, and empty states sit centred and say what to do next. Nothing overflows its borders: no clipped or overlapping text, no controls cut off at the edge of a pane, card or cell. Check at the narrowest supported pane width, with long names and values, in both themes.
7. **Content.** Voice is clear, precise and direct. Labels name the action ("Export sheets", not "OK"). Messages say what happened and what to do next, with counts and names where they help ("Exported 42 sheets"). No exclamation marks, hype or emoji. Sentence case, and one or two short sentences per message. Also covers error and empty-state copy, units and number formats. UI text is English now and kept translation-ready; further languages are an open question (§11). Product and company names (ToolMaker, Dokk, NightRunner, Reope) come from one `content/names.json`.
8. **Help and documentation.** In-tool help, user guides, release notes and this manual follow Reope's own writing skill, written for this system and inspired by the `technical-writing` and `humanizer` skills. Each document has one mode: tutorial, how-to, reference or explanation. Instructions use one command per sentence, with the condition before the step. UI elements are in bold, code and file names in code font, and each thing has one name everywhere. Plain Global English: no idioms, and short sentences. The skill ships in the `reope-design` plugin, so agents writing docs in any Reope repo apply it.
9. **Data visualisation.** Categorical (colourblind-safe, built from the §6.2 categorical family), sequential and diverging palettes for both themes, and chart rules. Series are labelled directly where possible. The Design Manual's chart order (olive, burgundy, olive-dark, yellow, gold) is not reused: olive and olive-dark, and yellow and gold, are too close for many readers to tell apart.
10. **Accessibility.** A checklist per surface: keyboard, focus, contrast, high contrast, screen readers in WPF (AutomationProperties) and web.
11. **Bend rules.** What a tool may adapt: layout, density, extra data colours defined as local tokens on top of the system. What it never changes: semantic tokens, focus ring, control shapes, type scale. How to request a new token or component.
12. **Brand swap (phase 2).** Guide and one worked example.
13. **Versioning and migration.** Semver, changelog, migration notes.
14. **Adoption guide per surface.** WPF, WebView, web admin, ToolMaker.
15. **Working with Impeccable.** How to use `/impeccable` on Reope surfaces:
    - *Setup, once per repo.* `/impeccable init` writes PRODUCT.md; answer its questions rather than letting it infer. DESIGN.md and `.impeccable/design.json` are generated from this system's tokens, so do not run `/impeccable document` over them. Commit PRODUCT.md, DESIGN.md, `.impeccable/config.json`, `.impeccable/design.json` and `.impeccable/critique/ignore.md`.
    - *Improving an existing tool.* `critique` first, then only the targeted fixes it names, then `polish`. `audit` before release, then `critique` again to confirm.
    - *Building something new.* `shape` writes a brief and no code; confirm it. Then build, then `critique`, `polish` and `audit`.
    - *Both themes.* Run `critique` and `audit` in light and in dark. A tool counts as adopted only when both pass.
    - *Findings and exceptions.* A missing token is requested from the system, not added locally. A rebuilt control is replaced with the shared style. An approved exception goes in `.impeccable/critique/ignore.md` with a one-line reason (see item 11).
    - *Client data.* Impeccable can save reports to an online account, and they may include screenshots of client projects. Repos that handle client data keep reports local until the team has confirmed what is uploaded.

    | Surface | critique | polish and targeted fixes | audit | live |
    |---|---|---|---|---|
    | Web admin (Dokk, radar-dashboard, ToolFinder) | Full | Yes | Full | Yes, with the dev server |
    | WebView2 panels, ToolMaker rich tools | Full, through a local debug port on the running window | Yes | Full, same port | If the frontend has its own dev server |
    | WPF windows | Design review from screenshots | On XAML and C#, judged by eye | Not supported (web only) | No |
    | Ribbon icons, TaskDialog | Not applicable | No | No | No |

    The detector and `audit` read web markup only, so for WPF the Roslyn analyzer in §6.9 does the detector's job.

### 6.8 Visual presentation

- The manual is published as a **Claude Design System artifact** (same type as the Reope Design Manual), kept in sync from the repo with `/design-sync`. Tokens, type and component previews render live there. Both the artifact type and `/design-sync` already exist. Note that the artifact's `tokens.json` uses a list shape (`{"tokens":[{name,value,usage}]}`, colours per theme), not DTCG, so the token pipeline needs one more output in that shape. `docs/` maps onto the artifact's `README.md`, extra sections and `components/<Comp>/` previews.
- The **gallery add-in** shows the real WPF controls in Revit in both themes. It is the ground truth for WPF, since the artifact can only show web previews.
- The gallery and the artifact previews use realistic but clearly fictional data, labelled as sample, because their screenshots travel into sales material.

### 6.9 Distribution and integration

| Channel | Consumers |
|---|---|
| NuGet `Reope.Design.Wpf` | All WPF add-ins; referenced by `Reope.Revit.Sdk` and wired into `Reope.Revit.Templates` so new tools start themed |
| npm `@reopecom/design` | WebView frontends, Dokk, radar-dashboard, ToolFinder admin. Preact components under `/preact`, coupled web halves under `/revit` |
| NuGet `Reope.Design.WebView` | Add-ins that host a web UI through WebViewCore |
| `reope.css` drop-in | ToolMaker's injected theme |
| Claude Code plugin `reope-design` (skill) | Agents in every repo: how to apply tokens, which recipe to use, the bend rules, adoption steps |
| AGENTS.md / CLAUDE.md snippet | Repos and agents without the plugin |
| Design System artifact | People: browse and understand the system |
| Gallery add-in | People: see real WPF controls in Revit |

**Guards** come after the core lands (phase 1b): a Roslyn analyzer in `toolbox-analyzers` that flags hard-coded colours and fonts in XAML and C#, a stylelint rule for web, and screenshot reviews with `reope-uicapture` and `/impeccable audit`.

### 6.10 Growth into B

After the first Preact set (§6.5a) and the first coupled pairs (§6.5b), the rule is the same for everything else. A recipe becomes shared code (a WPF control in `Reope.Design.Wpf`, a Preact component or a coupled pair) once **two repos** need it.

## 7. Rollout

1. **Pilots:** ToolMaker (both the WPF and WebView tiers) and Dokk `ui/`. These are the main UIs and cover WPF, generated WebView and web admin. **MCPTools** joins as the first coupled Revit tool: its React and MUI frontend is small (about 750 lines) and already uses WebViewCore. Moving it to Preact is the test for the larger Matrix Tool, which comes later.
2. **New tools:** templates and SDK start themed.
3. **Existing tools:** migrate when a repo is next touched, guided by the skill. No big-bang migration.
4. **Phase 2:** brand swap.

## 8. Phase 2: brand swap, designed for now

- Only the primitive layer, logo and (optionally) the font change per brand. Semantic and component layers, and all rules, stay. Contrast tests run per brand.
- A brand is a small token file: accent ramp seed, neutral tint, logo, optional font. Runtime delivery follows the ToolMaker theming brief: keyed on the Dokk org id (not a new identifier), with `public.tenants` as precedent for the data shape.
- Phase 1 must not hard-code Reope values below the primitive layer, so phase 2 needs no refactor. *Built 2026-12-15:* the brand file is `tokens/primitive/brand.json` (grey ramp, brand colours and four `role-*` colours for the main button). Status, category and alpha colours stay shared in `tokens/primitive/color.json`. A test builds a fictional second brand (`test/fixtures/brand-b/`) and requires every semantic colour to be an alias.

## 9. Verification

- Token build: contrast tests for every documented pair in both themes; builds for net48 and net8.
- Visual: gallery add-in in Revit 2026 light and dark via WarmBench; screenshots via `reope-uicapture`; web previews in the artifact.
- Coupled components: a test for each pair that runs an older C# half against a newer web half, and a theme switch in an open docked pane, including after it is undocked.
- Pilot check: ToolMaker, Dokk and MCPTools before/after screenshots, using ToolMaker's generated-tool screenshot archive for the WebView tier.

## 10. Order of work

1. Create the repo and the token pipeline.
2. **Foundations review with the system owner:** UI font, accent colour, ramps, categorical set (with colourblind simulation) and icon set, shown as rendered light and dark specimens. Inputs for the accent: the contrast table in §6.2; gold is the current accent in Dokk and ToolMaker, and Reope's event and poster work uses gold on dark.
3. WPF output + gallery.
4. Web output with the first Preact components.
5. Coupled Revit components, theme first.
6. Manual, artifact, skill.
7. Pilots: ToolMaker, Dokk, MCPTools.
8. Templates and SDK wiring; guards.

## 10a. Design process and owner input

Look-and-feel decisions belong to the system owner. Claude decides small details and lists them for review.

| Stage | What happens | Owner input |
|---|---|---|
| 1. Product context | Short interview; `/impeccable init` writes PRODUCT.md (users, surfaces, tone, anti-references) | Answer ~10 questions |
| 2. Current-state audit | Screenshots of ToolMaker, Dokk and 3–4 typical WPF tools (`reope-uicapture`, ToolMaker screenshot archive); `/impeccable critique` | Mark what to keep and what to drop |
| 3. Foundations review | Browser decision page: font specimens (11/13/16/24px, both themes, in a Revit-panel mock), accent options (olive vs gold) in a real table + form, ramps, icon sets | Pick by clicking; comment |
| 4. Direction comps | 2–3 full mocks (a ToolMaker panel, a Dokk admin page, a WPF tool window) in the chosen foundations | Pick one, direct changes |
| 5. Components in batches | Web previews in the Design System artifact; WPF in the gallery add-in (WarmBench screenshots); `/impeccable audit` before each batch is shown | Comment in the artifact or chat |
| 6. Pilots | Before/after of ToolMaker, Dokk and MCPTools | Approve |

Input channels: chat; clickable decision pages and variants (`/impeccable live`, `generate`); comments on the Design System artifact; screenshots sent from Revit.

**Starting best practices.** WCAG 2.2 AA plus keyboard and Windows high contrast; DTCG tokens in three layers; Radix-style 12-step OKLCH ramps; component docs shaped like Carbon and Primer (anatomy, states, usage, do/don't, a11y); data tables after Carbon and Polaris; desktop dialog and spacing norms from Microsoft's Windows guidelines and Autodesk Weave; writing after Polaris and GOV.UK (sentence case; errors say what happened and how to fix it); colourblind-safe chart palettes (`dataviz` skill); motion 150–250ms, state only, reduced motion honoured; the Impeccable craft floor and its bans on generic AI looks; Nielsen heuristics for critique scoring. Every design is checked rendered, at real size, in both themes.

## 11. Left to the builder

**Open for the owner:** which UI languages beyond English are ever needed (Norwegian, Danish, Swedish), given work from Copenhagen and with Swedish clients. The UI stays translation-ready meanwhile.

**For the builder:**

- Token pipeline tool (Style Dictionary or equivalent) and exact folder layout.
- Exact semantic token names and the component-token list.
- Package publishing feed and CI.
- Where the coupled C# half ends and `Reope.ToolboxUI` begins, per component.
- Gallery add-in structure.
- Breaking the work into PRs.
