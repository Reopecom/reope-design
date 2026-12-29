## Layout templates

Four templates cover the surfaces. The rules in [Layout](#layout) apply to all of them. Each template has a reference page in `review/comps/` with sample data.

| Template | Density | Reference |
|---|---|---|
| Small dialog | The density of the tool that opens it | `review/comps/states.html` (the delete confirm) |
| Docked pane | Compact | `review/comps/toolmaker-panel.html` |
| Full tool window | Comfortable | `review/comps/wpf-tool.html` |
| Admin page shell | Comfortable | `review/comps/dokk-admin.html` |

### Small dialog

A small dialog has a title, one question or a short form, and a button row at the bottom right with the main action first. On the web, use `Dialog` or `Confirm`. In WPF, use a themed `Window` with a `Reope.TitleBar`. See [Dialog and confirm](#dialog-and-confirm).

### Docked pane

A docked pane has a bar at the top, content that scrolls, and a footer that stays. Inputs come first and results after. The one main button sits at the bottom. In a pane 360 px wide or less, a primary button in an `actions` row takes the whole row.

```html
<body class="window" data-density="compact">
  <header class="bar"><span class="logo" role="img" aria-label="Reope"></span><h1>Fire ratings</h1></header>
  <main class="stack">…</main>
  <footer>…</footer>
</body>
```

`ApplyReopeTheme` themes a WPF `Window` or `Application`. A docked WPF pane has no entry call yet.

### Full tool window

A full tool window has a `Reope.TitleBar`, content in cards on the `surface` ground, and a footer with the button row at the bottom right.

```xml
<DockPanel>
  <ContentControl DockPanel.Dock="Top" Style="{DynamicResource Reope.TitleBar}" Content="Link doors to rooms" />
  <StackPanel DockPanel.Dock="Bottom" Orientation="Horizontal" HorizontalAlignment="Right">
    <Button Content="_Link 182 doors" IsDefault="True" Style="{DynamicResource Reope.Button.Primary}" />
    <Button Content="Close" IsCancel="True" />
  </StackPanel>
  <ScrollViewer>…</ScrollViewer>
</DockPanel>
```

### Admin page shell

An admin page has a bar with the main navigation, a side list of pages, and the page content. Key figures come first, then charts, then the detailed list.

```html
<header class="bar">…<nav aria-label="Main">…</nav></header>
<div class="shell">
  <nav class="side" aria-label="Admin">…</nav> <!-- SideNav -->
  <main class="stack">…</main>                 <!-- PageHeader first, then the cards -->
</div>
```

At 760 px or less, the [side list](#side-list) goes above the content and folds into one button.

An admin page must work in a narrow window, such as one that stands beside Revit. It is not designed for phones, so a phone layout and finger-sized buttons are not a goal. Check it at 375 px: nothing is cut, the page does not scroll sideways, and every action can be reached.

### List and detail

A page that opens one item from a list (an app, an org, a log entry) shows the detail beside the list, not over it. The list stays visible and usable, so people move from item to item without closing anything. There is no scrim and no slide-over panel.

- **Layout.** A `split` holds the list, then a `group` with the `detail` class. The detail scrolls on its own and stays in view while the list scrolls.
- **Open item.** The open item has `aria-current="true"`, on the `tr` in a table, or on the `li` or the `group` in a list of cards. It gets the `selection` tint and a cue that is not colour. A table row shows its first cell in semibold, like the open page in the side list. A line round a square row looks wrong inside a rounded card. A card or a `group` gets a 1 px line in `text` all the way round, inside its edge, so nothing moves. In high contrast all of them get a 2 px line in the system highlight colour. Never mark one side only: it looks like a broken border. The item's name is a link to its URL.
- **Selection lives in the URL** (`?app=42`), so a detail can be linked to, reloaded and reached with Back.
- **Close.** The detail's header ends in a close button (`close` class, `x` icon, "Close"), which removes the item from the URL.
- **Narrow.** When the split is narrower than 760 px, which is a window of about 1000 px in the admin shell, the detail is the page: the list hides and a "Back to apps" link (`back` class) shows above the title instead of the close button. The app renders the same markup; `reope.css` does the switch.
- **Width.** The split and the filter bar take the width of their parent and have none of their own. Give the page content around them a width: in a flex column, keep `align-items: stretch`. In a content box that shrinks to fit, they shrink to the width of its other content.

```html
<div class="split">
  <section class="group">…<tr aria-current="true"><td><a href="?app=42">Door ratings</a></td>…</section>
  <section class="group detail" aria-labelledby="app-title">
    <header>
      <a class="back" href="?">Back to apps</a>
      <h2 id="app-title">Door ratings</h2>
      <span class="end"><button class="icon subtle close" aria-label="Close">…</button></span>
    </header>
    …
  </section>
</div>
```

With no item open, the second column holds an empty state ("Pick an app in the list"), or the list takes the page.
