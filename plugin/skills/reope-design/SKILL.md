---
name: reope-design
description: How to make a Reope tool look and behave like Reope UI, the shared design system. Use it for any UI work in a Reope repository - a new or existing WPF window or dialog in a Revit add-in, a WebView2 pane, a web admin page such as Dokk, or a ToolMaker tool - and whenever someone asks to theme, restyle, add dark mode, fix colours, pick a component or follow the Reope design system, even if they do not name it.
---

# Reope UI

Reope UI gives every Reope tool one look: tokens, components, layout rules and copy rules. The source is the public `reope-design` repository. Its manual is the reference; this skill tells you which part to use and the rules that settle most choices.

- Brand book (principles, colour, type, density, layout, tokens): [docs/artifact/README.md](https://github.com/Reopecom/reope-design/blob/main/docs/artifact/README.md)
- Manual sections: [docs/manual/](https://github.com/Reopecom/reope-design/tree/main/docs/manual)

When a detail is not in this skill, read the linked section before you guess. A guessed token or style name breaks silently in the other theme.

## Rules that settle most choices

1. **Use the semantic tokens only.** `surface`, `surface-raised`, `text`, `text-muted`, `border`, `border-strong`, `accent` and the rest. Never ramp steps, `brand-*` colours, hex values or pixel sizes in a tool. They do not follow the theme or the density.
2. **Follow Revit's theme.** Every tool is correct in light and dark, and changes when Revit does. A tool counts as *adopted* only when both themes pass.
3. **One main action per view, in ink.** The primary button is near-black in light and near-white in dark. Never colour a button, link, selection or heading with a brand colour.
4. **Brand olive appears in two places only:** the logo, and the 2 px `title-bar-line` under every title bar.
5. **Status needs an icon and words.** Use `danger-text`, `warning-text`, `success-text` or `info-text` for the icon and text, on the matching `-tint`. Colour alone never carries meaning.
6. **Category colours are marks only:** chart series, legend keys, the square on a tag. Never text colour.
7. **Keep the focus ring** (2 px, ink) on everything you can reach by keyboard.
8. **Styles set defaults.** Use the standard controls and the shared styles. Do not write your own button or field template.
9. **The fonts come with the package.** UI text is Inter. Code, IDs and paths are IBM Plex Mono. Never write a font name or feature settings in a tool. On the web, `reope.css` sets `font-feature-settings: "cv05" 1`, which puts a tail on lowercase l. WPF uses plain Inter, so l and I look alike there: put IDs and paths in `{DynamicResource Reope.FontMono}`. Zero has no slash, so use Ø for diameter.
10. **A missing token or component is requested, not invented.** See [Bend rules](#bend-rules).

UI text follows the `reope-writing` skill in this plugin. Use it for labels, messages and errors.

## Pick the surface

| Surface | Package | Recipe |
|---|---|---|
| WPF window or dialog | NuGet `Reope.Design.Wpf` | [WPF](#wpf-window-or-dialog) |
| WebView2 pane in Revit | npm `@reopecom/design`, NuGet `Reope.Design.WebView` | [WebView pane](#webview-pane) |
| Web admin page | npm `@reopecom/design` | [Web page](#web-page) |
| ToolMaker tool | `reope.css`, injected by ToolMaker | [ToolMaker tool](#toolmaker-tool) |

The full steps per surface are in the [adoption guide](https://github.com/Reopecom/reope-design/blob/main/docs/manual/14-adoption-guide.md).

### WPF window or dialog

```xml
<PackageReference Include="Reope.Design.Wpf" Version="1.0.0-preview.1" />
```

Theme each window before it shows. In a Revit add-in, call it on your own windows only: every add-in shares one `Application`, so `Application.Current.ApplyReopeTheme()` would restyle other add-ins.

```csharp
using Reope.Design.Wpf;

var window = new RenumberWindow();
window.ApplyReopeTheme();                         // tool windows: comfortable density
// window.ApplyReopeTheme(ReopeDensity.Compact);  // dense tools
window.ShowDialog();
```

Follow Revit's theme once, at add-in startup. `RevitThemeBridge` lives in `Reope.ToolboxUI`, which every tool already references. Open windows restyle by themselves.

```csharp
RevitThemeBridge.Start(application, dark => ReopeTheme.Set(dark ? ReopeThemeKind.Dark : ReopeThemeKind.Light));
```

In XAML, the standard controls (`Button`, `TextBox`, `ComboBox`, `CheckBox`, `RadioButton`, `ListView`, `DataGrid`, `TreeView`, `TabControl`, `ProgressBar`, `ToolTip` and more) are styled already. Take colours and sizes from resources named after the tokens, always as `DynamicResource` so a theme change reaches them:

```xml
<Window x:Class="MyTool.RenumberWindow"
        xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"
        xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"
        xmlns:r="clr-namespace:Reope.Design.Wpf;assembly=Reope.Design.Wpf"
        Title="Renumber ducts" Width="480" SizeToContent="Height">
  <DockPanel>
    <ContentControl DockPanel.Dock="Top" Style="{DynamicResource Reope.TitleBar}" Content="Renumber ducts" />
    <StackPanel DockPanel.Dock="Bottom" Orientation="Horizontal" HorizontalAlignment="Right">
      <Button Content="_Renumber 42 ducts" IsDefault="True" Style="{DynamicResource Reope.Button.Primary}" />
      <Button Content="Close" IsCancel="True" />
    </StackPanel>
    <Border Background="{DynamicResource Reope.SurfaceRaisedBrush}" BorderBrush="{DynamicResource Reope.BorderBrush}"
            BorderThickness="{DynamicResource Reope.Hairline}" CornerRadius="{DynamicResource Reope.CornerMd}">
      <StackPanel>
        <Label Content="_Start at" Target="{Binding ElementName=Start}" />
        <r:NumberBox x:Name="Start" Minimum="1" Maximum="9999" />
        <TextBlock Text="The first duct gets this number." Foreground="{DynamicResource Reope.TextMutedBrush}" />
      </StackPanel>
    </Border>
  </DockPanel>
</Window>
```

- Colour resources: a colour token is `Reope.<Name>Brush` (`Reope.TextMutedBrush`, `Reope.SurfaceRaisedBrush`). Names are the token names in PascalCase.
- Size resources: a size token is a `double` named `Reope.<Name>` (`Reope.ControlHeight`, `Reope.Space3`). Use it for `Height`, `Width` or `FontSize` only: WPF does not convert a `double` to a `Thickness` or a `CornerRadius`.
- Shape resources for `Margin`, `Padding`, `BorderThickness` and `CornerRadius`: `Reope.Hairline`, `Reope.HintGap`, `Reope.LabelGap`, `Reope.FieldPadding`, `Reope.ButtonPadding`, `Reope.MessagePadding`, `Reope.CornerSm`, `Reope.CornerMd`. There is no resource for pane padding or the gap between cards yet. Spacing between layout blocks is layout, which a tool may set: use the 4 px steps of the space scale (8 compact, 12 comfortable), and open an issue for the missing resource. A window's size is layout too.
- Named styles: `Reope.Button.Primary`, `Reope.Button.Subtle`, `Reope.Button.Danger` (inside its confirm only), `Reope.TitleBar`, `Reope.Message.Danger`, `Reope.Message.Warning`, `Reope.FieldError`. The keys are also constants on `ReopeStyles`.
- WPF has no success or info message style yet. Show a finished run as plain text with its counts, and do not draw your own message template.
- The `Reope.TitleBar` holds the title, **Help** and **Close**. **Help** raises `ApplicationCommands.Help`. It replaces the Windows caption, so the window hides that caption with `WindowChrome`; the bar's buttons are already marked `WindowChrome.IsHitTestVisibleInChrome`. Check the result in Revit.
- A number with a range and a unit is a `NumberBox` (`Minimum`, `Maximum`, `Unit`).
- First run and help: `FirstRunBanner` and `HelpDrawer`. The tool decides whether it is the first run and stores **Got it**. See [First run and help](https://github.com/Reopecom/reope-design/blob/main/docs/manual/07-first-run-and-help.md).
- Each button and label gets an access key (`_Renumber`). The main button takes `IsDefault`, Close and Cancel take `IsCancel`.

**An existing tool with its own hard-coded colours** can start with `window.ApplyReopeTheme(lightOnly: true)`, which keeps it light whatever Revit does. Then remove the hex colours, font names and own control templates, and drop the flag. With the flag it is not adopted yet.

Package details: [packages/wpf/README.md](https://github.com/Reopecom/reope-design/blob/main/packages/wpf/README.md).

### WebView pane

1. Drive `ReopeTheme` from Revit as for a WPF window.
2. In C#, attach the theme bridge on the view's UI thread, before the view loads:

   ```csharp
   using Reope.Design.WebView;

   var theme = new ThemeBridge(WebViewTarget.For(webView));
   // when the pane goes away for good:
   theme.Dispose();
   ```

3. In the page, before the first render:

   ```ts
   import '@reopecom/design/reope.css';
   import { followRevitTheme } from '@reopecom/design/revit';

   followRevitTheme();
   ```

4. Build the UI from `@reopecom/design/preact` (next section). Docked panes are compact: `data-density="compact"` on the root.
5. Check the pane docked and undocked, in light and dark.

Long jobs use the progress pair (`ProgressBridge` in C#, `<RevitProgress />` in the page). See [packages/webview/README.md](https://github.com/Reopecom/reope-design/blob/main/packages/webview/README.md).

### Web page

Import `@reopecom/design/reope.css` once. With no `data-theme`, the page follows the operating system's theme. Comfortable density is the default.

```tsx
import '@reopecom/design/reope.css';
import { Button, Field, Message } from '@reopecom/design/preact';

<Field label="Prefix" hint="Added before each number." error={prefixError}>
  <input value={prefix} onInput={(e) => setPrefix(e.currentTarget.value)} />
</Field>
<Button variant="primary" onClick={exportSheets}>Export 42 sheets</Button>
```

Components: `Button`, `Field`, `Select`, `Checkbox`, `Dialog`, `Confirm`, `Menu`, `Table`, `Tabs`, `Message`, `EmptyState`, `FirstRunBanner`, `HelpDrawer`, `Onboarding`. They add markup and behaviour only; the look is in `reope.css`. Plain HTML with the same elements and classes looks the same.

For your own CSS, use the variables: `var(--reope-surface-raised)`, `var(--reope-border)`, `var(--reope-card-radius)`, `var(--reope-text-muted)`. Use the admin page shell from [Layout templates](https://github.com/Reopecom/reope-design/blob/main/docs/manual/05-layout-templates.md#admin-page-shell).

### ToolMaker tool

ToolMaker injects its theme CSS before the tool's own CSS, and sets the theme. A tool uses the theme and never declares its own colours, fonts or theme attribute.

- Write plain HTML with the elements and classes of `reope.css`. It is the same markup the Preact components render:

  ```html
  <div class="field">
    <label for="prefix">Prefix</label>
    <input id="prefix" aria-describedby="prefix-hint">
    <span class="hint" id="prefix-hint">Added before each number.</span>
  </div>
  <p class="message danger" role="alert"><span class="i" data-i="circle-alert" aria-hidden="true"></span><span>Not run, and nothing changed. Fix <b>Prefix</b>, then run again.</span></p>
  <div class="actions"><button class="primary">Renumber 42 doors</button></div>
  ```

  An invalid input gets `aria-invalid="true"` and a `<span class="error">` under the hint. Message tones and their icons: `danger` with `circle-alert` (`role="alert"`), `warning` with `triangle-alert`, `success` with `circle-check`, `info` with `info` (all `role="status"`). Icons are `<span class="i" data-i="name">`, from the Lucide names built into `reope.css`.
- In the tool's CSS, use `var(--reope-…)` variables, such as `var(--reope-surface-raised)` and `var(--reope-text-muted)`.
- The old ToolMaker names (`--bg`, `--surface`, `--text`, `--text-dim`, `--border`, `--accent`, `--error`, `--success`) still work for all of major version 1, so existing tools keep rendering.
- The classes above need a ToolMaker that injects `reope.css` (from the ToolMaker pilot on). Under the old injected theme they have no style. If you do not know which one the user's ToolMaker injects, ask or say so in your reply. Under the old theme, keep the tool's own layout CSS and use only the old variable names.
- A ToolMaker tool is a docked pane: `data-density="compact"` on `body`, inputs first, one main button at the bottom, full width in a pane 360 px wide or less.
- Logo and font files load relative to `reope.css`. In a test page outside ToolMaker they may not load; that is not a fault in the tool.

## Components and patterns

Each component has anatomy, states, do and don't, and a WPF and a web recipe in [Components](https://github.com/Reopecom/reope-design/blob/main/docs/manual/03-components.md). Read the entry before you build one. Revit work (picking elements, progress with cancel, results with "Show in model", batch runs, errors) is in [Revit patterns](https://github.com/Reopecom/reope-design/blob/main/docs/manual/04-revit-patterns.md).

Layout in short ([Layout templates](https://github.com/Reopecom/reope-design/blob/main/docs/manual/05-layout-templates.md)):

- Inputs first, results after. One main button at the bottom, visible while the content scrolls.
- Dialogs: button row at the bottom right, main action first.
- Cards sit straight on the `surface` ground. No card in a card, no coloured bar down one side.
- Nothing clips or overflows at the narrowest pane, with long names, in both themes.

## Bend rules

A tool may adapt its layout and density, and may add data colours as local tokens on top of the system. It never changes the semantic tokens, the focus ring, control shapes or the type scale.

When something is missing, open an issue in the `reope-design` repository: name the tool, what is missing, and why no existing token or component fits. Until then, use the closest existing token. See [Bend rules](https://github.com/Reopecom/reope-design/blob/main/docs/manual/11-bend-rules.md).

## Before you call it done

- [ ] No hex colours, font names, pixel sizes or own control templates left in the UI you touched.
- [ ] Light and dark both look right. A WPF tool is checked in Revit, or in the gallery add-in.
- [ ] The narrowest pane width, with long names, shows nothing clipped.
- [ ] Every control is reachable by keyboard and shows the focus ring.
- [ ] UI text passes the `reope-writing` checklist.

If you could not check a theme or a width, say so in your reply rather than claiming it.
