# AGENTS.md snippet

Paste the block below into the `AGENTS.md` or `CLAUDE.md` of a Reope repository whose agents do not have the `reope-design` plugin. With the plugin, its `reope-design` and `reope-writing` skills say the same in more detail.

```markdown
## Reope UI

This repository's UI follows Reope UI, the Reope design system (https://github.com/Reopecom/reope-design).

- Use the semantic tokens only: no hex colours, font names, pixel sizes or brand colours in the UI.
- WPF: reference `Reope.Design.Wpf` and call `window.ApplyReopeTheme()` on each of your own windows, never on `Application.Current` in Revit. Use `{DynamicResource Reope.<Name>Brush}` for colours and the styles `Reope.Button.Primary`, `Reope.TitleBar` and so on.
- Web and WebView: import `@reopecom/design/reope.css`, use `@reopecom/design/preact`, and use `var(--reope-<name>)` in your own CSS. A WebView pane calls `followRevitTheme()` from `@reopecom/design/revit`.
- ToolMaker tools: use the injected theme's variables and the `reope.css` classes. Never declare colours.
- One ink main button per view. Brand olive only in the logo and the title-bar line. Status needs an icon and words.
- A tool is adopted only when it is correct in light and dark. Check both, and the narrowest pane.
- A missing token or component is requested in the `reope-design` repository, not added in the tool.
- UI text: sentence case, labels name the action, messages say what happened and what to do next with counts, errors say whether anything changed, writes say how to undo. A Reope product is a "tool", not an "app".
```

The manual: [adoption guide](https://github.com/Reopecom/reope-design/blob/main/docs/manual/14-adoption-guide.md), [components](https://github.com/Reopecom/reope-design/blob/main/docs/manual/03-components.md), [content details](https://github.com/Reopecom/reope-design/blob/main/docs/manual/06-content-details.md).
