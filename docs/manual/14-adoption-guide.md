## Adoption guide

A tool counts as adopted only when it is correct in both themes.

| Surface | Package | Steps |
|---|---|---|
| WPF tool | NuGet `Reope.Design.Wpf` | `packages/wpf/README.md` |
| WebView pane | npm `@reopecom/design`, NuGet `Reope.Design.WebView` | `packages/webview/README.md` |
| Web admin page | npm `@reopecom/design` | Below |
| ToolMaker tool | `reope.css`, injected by ToolMaker from its pilot | Below |

### WPF tool

1. Reference `Reope.Design.Wpf`.
2. Call `ApplyReopeTheme()` on each window before it shows. In Revit, call it on your own windows only, never on `Application.Current`.
3. Follow Revit's theme with `ReopeTheme.Set`, driven from `Reope.ToolboxUI` once at startup.
4. Remove hex colours, font names and your own templates for the styled controls. Use resources such as `{DynamicResource Reope.TextMutedBrush}`.
5. Check every window in light and dark, at both densities, and at its narrowest size with long names. The UI font is Inter, which is wider than IBM Plex Sans, so text that fit before can wrap or clip.

A tool with many hard-coded colours can start with `ApplyReopeTheme(lightOnly: true)`. It is not adopted until the flag is gone.

### WebView pane

1. Reference `Reope.Design.WebView`, and drive `ReopeTheme` from Revit as in step 3 for a WPF tool.
2. Attach `ThemeBridge` to the WebView, and call `followRevitTheme()` in the page before the first render.
3. Import `@reopecom/design/reope.css`, and use the components from `@reopecom/design/preact`.
4. Check the pane docked and undocked, in light and dark.

### Web admin page

1. Install `@reopecom/design`. The package comes from GitHub Packages.
2. Import `@reopecom/design/reope.css`. With no `data-theme`, the page follows the operating system's theme.
3. Use `@reopecom/design/preact` for Preact pages. Other pages use the same elements and classes in plain HTML.
4. Use the admin page shell from [Layout templates](#layout-templates).
5. Check your own CSS for broad rules, as below.

### Your CSS and the layer

The look in `reope.css` is in a cascade layer named `reope`. Any rule of yours outside a layer wins over it, whatever the selectors and the order of the files. So a class of yours that has the same name as one of ours, such as `.field`, does what you wrote. Fonts, tokens and the old ToolMaker variable names are not in the layer.

This also means that a broad rule of yours wins over our components. `button { background: gray; }` makes the main button gray, and `* { padding: 0; }` takes the padding from every control. Remove such rules, or put them in a layer that comes before ours. The order must be set before `reope.css` loads:

```css
/* order.css, loaded before reope.css */
@layer reset, reope;
```

```css
/* your own CSS */
@layer reset { * { margin: 0; padding: 0; } }
```

### ToolMaker tool

ToolMaker injects its theme CSS before the tool's own CSS. In the ToolMaker pilot, `reope.css` replaces that file, and ToolMaker gets its own theme message. A tool uses the theme's variables and does not declare its own colours. A generated tool often writes broad rules such as `button { … }`, and those win over the `reope` layer, so the pilot must test that first. Tools made before the change keep their old variable names through major version 1.
