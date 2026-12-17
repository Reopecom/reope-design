## Accessibility

The target is WCAG 2.2 AA in both themes, with full keyboard use and Windows high contrast. The token build fails if a text and background pair is under AA. Check the rest per surface before a release.

### Every surface

- Every action works with the keyboard alone, in a logical order.
- Every control you can reach by keyboard shows the `focus-ring`.
- Status has an icon and words, never colour alone.
- A selected row has a ticked check box, not only a tint.
- Text does not clip or overlap at the narrowest pane, in both themes.

### WPF

- The main button has `IsDefault`, and Close or Cancel has `IsCancel`.
- Each button and label has an access key: `_Run`, `_Prefix`.
- Each `Label` has a `Target`, so its access key moves focus to the field.
- An icon-only button has `AutomationProperties.Name`.
- Open the window in Windows high contrast and check that it still reads. A window themed before high contrast was turned on keeps its colours until you open it again.

### Web: WebView panes, admin pages and ToolMaker tools

- Use native elements first: `button`, `select`, `dialog`, `input`.
- Each field has a label. A hint or an error is linked with `aria-describedby`. `Field` does both.
- An icon-only button has `aria-label`. A key is marked with `aria-keyshortcuts`.
- A danger message has `role="alert"`. Other status messages have `role="status"`.
- Turn on high contrast (forced colours) and check icons, chart series, selected rows and the main button.
- Check with a screen reader: Narrator in a WebView pane, or any screen reader in a browser.
