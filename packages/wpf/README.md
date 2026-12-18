# Reope.Design.Wpf

The Reope Design System for WPF tools: light and dark themes, two densities, styles for the standard controls, and the fonts (Inter and IBM Plex Mono). Targets `net48` and `net8.0-windows`. No Revit reference.

## Adopt it

1. Reference the package:

   ```xml
   <PackageReference Include="Reope.Design.Wpf" Version="1.0.0-preview.1" />
   ```

2. Theme each window, before it is shown:

   ```csharp
   using Reope.Design.Wpf;

   var window = new MyWindow();
   window.ApplyReopeTheme();                                  // tool window
   window.ApplyReopeTheme(ReopeDensity.Compact);              // tighter, for dense tools
   ```

   **In a Revit add-in, call it on your own windows only.** All add-ins share one `Application`, so `Application.Current.ApplyReopeTheme()` would restyle other people's windows. In an app you own, calling it on the `Application` is fine.

3. Follow Revit's theme. `Reope.ToolboxUI` reports it, this package applies it. Once, at startup:

   ```csharp
   RevitThemeBridge.Start(application, dark => ReopeTheme.Set(dark ? ReopeThemeKind.Dark : ReopeThemeKind.Light));
   ```

   Open windows restyle by themselves. Without the bridge, call `ReopeTheme.Set` yourself.

## Old tools: `lightOnly`

A tool with its own hard-coded colours looks broken in dark. Adopt it in two steps: first `window.ApplyReopeTheme(lightOnly: true)`, which keeps the window light whatever Revit does, then remove the hard-coded colours and drop the flag.

## What counts as adopted

- Every window of the tool calls `ApplyReopeTheme`, without `lightOnly`.
- No hex colours, font names or own control templates for the controls listed below.
- Colours and sizes come from resources: `{DynamicResource Reope.TextMutedBrush}`, `{DynamicResource Reope.Space3}`.
- The window looks right in light and dark.

## Styles

Applied by default: `Button`, `TextBox`, `PasswordBox`, `ComboBox`, `CheckBox`, `RadioButton`, `Label`, `ListBox`, `ListView`, `TreeView`, `DataGrid`, `TabControl`, `ProgressBar`, `ScrollBar`, `ToolTip`. A value you set on a control wins over the style.

By key (constants on `ReopeStyles`):

| Key | For |
|---|---|
| `Reope.Button.Primary` | The main action. One per view. |
| `Reope.Button.Subtle` | Low-emphasis actions. |
| `Reope.Button.Danger` | The destructive action, inside its confirmation only. |
| `Reope.TitleBar` | A `ContentControl`: title, Help, Close and the brand line. Help raises `ApplicationCommands.Help`; Close closes a themed window. |
| `Reope.Message.Danger`, `Reope.Message.Warning` | A `ContentControl` holding an inline message. |
| `Reope.FieldError` | The `TextBlock` under an invalid field. |

A number with a range and a unit is `NumberBox` (`Minimum`, `Maximum`, `Unit`).

## First run and help

Two controls, built in code. They only display: the tool decides when it is the first run and stores **Got it**.

- `FirstRunBanner` (`IsOpen`, `Does`, `Changes`, `Dismissed`): the banner at the top of the tool on its first run. **Got it** hides it and raises `Dismissed`.
- `HelpDrawer` (`IsOpen`, `Does`, `Changes`, `DocsUrl`): the same text and a link to the docs, over the right side of the `Grid` that holds the tool's content. `ApplicationCommands.Help` opens it, so the `Reope.TitleBar` **Help** button and F1 open the same drawer. Escape closes the drawer, not the dialog around it, and focus goes back to where it was.

## Notes

- A check box column in a `DataGrid`: use a `DataGridTemplateColumn` holding a `CheckBox`. `DataGridCheckBoxColumn` brings its own style and ignores this one.
- Inter has no feature settings in WPF, so lowercase l and uppercase I look alike. Put IDs and paths in IBM Plex Mono: `FontFamily="{DynamicResource Reope.FontMono}"`. On the web, Inter puts a tail on the l (cv05).
- Windows high contrast is read when a window is themed. A window that is already open keeps its colours until it is reopened.
- The gallery in `gallery/` shows every control in every state.
