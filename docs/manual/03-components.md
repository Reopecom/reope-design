## Components

Most components have a web half and a WPF half with the same look.

- **Web.** `@reopecom/design/preact` adds markup, keyboard behaviour and accessibility on top of `reope.css`. The look lives in `reope.css`, so plain HTML with the same elements and classes looks the same. The previews on this page show each component in both themes.
- **WPF.** `Reope.Design.Wpf` styles the standard controls once a window calls `ApplyReopeTheme()`. A few variants have named styles. The gallery add-in shows every control in Revit, in both themes.

Every control has these states unless its entry says otherwise: default, hover, focus, pressed and disabled. Focus is the 2 px `focus-ring` outline. A disabled control uses `disabled-bg`, `disabled-border` and `text-disabled`, and never looks like it can be clicked.

### Button

A button is a native `<button>`. Its label names the action, and an icon on the left is optional. There are four variants: primary for the main action, secondary (the default), subtle for low-emphasis actions, and danger for the action inside its confirm.

Loading state: the button stays in place, is disabled, and says what runs ("Renumbering…").

- Do: name the action and the count ("Export 42 sheets"). End the label with "…" when the button opens a window.
- Don't: use OK or Yes, or put two primary buttons in one view.

```tsx
<Button variant="primary" icon="download" onClick={exportSheets}>Export 42 sheets</Button>
<Button variant="primary" busy>Exporting…</Button>
```

```xml
<Button Content="_Renumber 42 ducts" IsDefault="True" Style="{DynamicResource Reope.Button.Primary}" />
<Button Content="Cancel" IsCancel="True" />
```

An icon-only button needs a name for screen readers: `aria-label` on the web, `AutomationProperties.Name` in WPF.

**Close and remove.** A cross (`x`) is always a subtle button: no border, and a background on hover. It closes a pane or a message, or takes one item off the list it stands in. Its name says which ("Remove Door Ratings"). A **+** that adds keeps its border, so on and off items look different in one list.

- Do: use the same cross for the same act in every list. When it cannot be undone, it asks first.
- Do: edit a pane's item with a subtle `pencil` right after its name, not among the buttons that act on the pane.
- Don't: use a cross to delete the thing itself, or put a lone Remove in a menu. Deleting for good and rare actions go in a [Menu](#menu).

```tsx
<Button variant="subtle" icon="x" aria-label="Remove Door Ratings" onClick={remove} />
```

`Button` takes every attribute of the native button. Its `type` is `button` unless you say `submit` or `reset`, so a button in a form never submits by accident.

### Field

A field has a label above the input, a hint under it in `text-muted`, and an error under the hint.

Error state: the edge is `border-invalid`, and the message under the field says how to fix it.

- Do: say what is wrong and how to fix it ("Enter a distance from 1 to 1000 mm").
- Don't: mark the field invalid without a message under it.

```tsx
<Field label="Prefix" hint="Added before each number." error={prefixError}>
  <input value={prefix} onInput={(e) => setPrefix(e.currentTarget.value)} />
</Field>
```

```xml
<Label Content="_Prefix" Target="{Binding ElementName=Prefix}" />
<TextBox x:Name="Prefix" />
<TextBlock Style="{DynamicResource Reope.FieldError}" Text="Prefix is in use. Pick another prefix." />
```

In WPF, a `TextBox` with `Validation.HasError` gets the `border-invalid` edge.

**Numbers.** In WPF, a number with a range and a unit is a `NumberBox`. A value out of range sets `Validation.HasError`, and its `Hint` property says the range ("1 to 1000 mm"). The web has no number component yet: use `<input inputmode="decimal">` in a `Field` and put the range in the hint.

```xml
<r:NumberBox Minimum="1" Maximum="1000" Unit="mm" />
```

Here `r` is `xmlns:r="clr-namespace:Reope.Design.Wpf;assembly=Reope.Design.Wpf"`.

### Select

A select is a native `<select>` inside a field, with the states of a field.

Empty state: an option with `value=""` ("Any org", "Choose…") stands for no choice. While it is chosen, the select shows it in `text-muted`, like a placeholder. Never italic.

- Do: use the native select, which has keyboard and screen reader support built in.
- Don't: build your own drop-down, or style the empty choice yourself.

```tsx
<Select label="Level" value={level} onChange={(e) => setLevel(e.currentTarget.value)}>
  <option>Level 01</option>
  <option>Level 02</option>
</Select>
```

```xml
<ComboBox SelectedItem="{Binding Level}" ItemsSource="{Binding Levels}" />
```

### Check box and radio button

Check boxes and radio buttons are native, with the label to the right and an optional hint under it.

- Do: write the label as the thing that is true when the box is ticked ("Skip elements that already have a number").
- Don't: use a check box to start an action.

```tsx
<Checkbox label="Skip elements that already have a number" checked={skip} onChange={(e) => setSkip(e.currentTarget.checked)} />
<label class="check"><input type="radio" name="scope" checked />Whole model</label>
```

```xml
<CheckBox Content="_Skip elements that already have a number" IsChecked="{Binding Skip}" />
<RadioButton Content="_Whole model" GroupName="Scope" />
```

The web has no radio component. Use the native element in a `label` with the `check` class.

### Switch

A switch turns a setting on or off at once. It is a native check box with `role="switch"`, so the keyboard (Space) and screen readers work as for a check box, and it is read as "switch, on" or "off".

Anatomy: a `control-height` row with the label on the left and the switch on the right. The track is `border-strong` on `input-bg` when off and `accent` when on, with the thumb in `text-muted` or `on-accent`. The thumb moves to the right when on, so the state shows without colour.

States: off, on, hover, focus (the `focus-ring` around the track), and disabled in `disabled-bg`, `disabled-border` and `text-disabled`. In high contrast the track and thumb take the system colours.

- Do: use a switch for a setting that applies at once ("Self managed"), and name the setting, not the action.
- Don't: use a switch in a form that waits for Save or Apply. Use a check box there.

```tsx
<Switch label="Self managed" checked={org.selfManaged} onChange={(on) => setSelfManaged(on)} />
```

In plain HTML: `<label class="switch"><span>Self managed</span><input type="checkbox" role="switch"></label>`. Rows of switches and fields share one left edge: put them in the same `stack`. WPF has no switch yet.

### Segmented

A segmented control is a row of joined buttons where people pick one of a few: a period, or a view of the same data. It is a named `group` of buttons with `aria-pressed`. Each button is a tab stop, and an arrow key never starts a load.

Anatomy: buttons of `control-height` with the `border-strong` edge, joined into one row. The chosen button has the `selection` tint and an edge in `text`, so it reads without colour, and choosing it moves nothing. In a narrow pane the row wraps, and nothing is clipped.

States: those of a button. With `value={null}` no button is chosen, as when people set their own dates. When `disabled`, every button is off and the chosen one keeps its tint and edge. In high contrast the chosen button is filled with the system highlight colour.

Pick the control by what it sets:

| It sets | Use |
|---|---|
| A period or a view, applied at once | Segmented |
| A permission, or anything on or off | [Switch](#switch) |
| A level or a role, one of several | [Select](#select) |

- Do: prefer Segmented only for a view or a period, with two to five short labels.
- Don't: use it for a stored setting, or give the chosen button a warning, status or brand colour. Being chosen is not a status.

```tsx
<Segmented label="Period" value={period} onChange={setPeriod} options={[
  { value: '7d', label: 'Last 7 days' },
  { value: '30d', label: 'Last 30 days' },
  { value: 'all', label: 'All time' },
]} />
```

**Periods.** Every product uses the same words in the same order: Last hour, Last 24 hours, Last 7 days, Last 30 days, This month, Last month, This year, All time. Show the few that fit the data and leave out the rest. Write the whole label, never "7 days" after a loose "Last".

In plain HTML: `<div class="segmented" role="group" aria-label="Period"><button type="button" aria-pressed="true">Last 7 days</button>…</div>`. WPF has no segmented control yet.

### Table

A table has a header row and rows of `row-height`. Numbers are right-aligned with tabular figures. When people act on rows, the table gets a check box column and an "N selected" count above it.

States: a hovered row is `surface`. A selected row is `selection`, and its check box is ticked.

- Do: show the check box and the count whenever rows can be selected.
- Don't: show selection by the tint alone. It is 1.25:1 against a card.

```tsx
<Table rows={doors} rowId={(d) => d.mark} selectable onSelect={setPicked} columns={[
  { header: 'Mark', cell: (d) => d.mark },
  { header: 'Level', cell: (d) => d.level, clip: true },
  { header: 'Width', cell: (d) => d.width, num: true },
]} />
```

```xml
<DataGrid ItemsSource="{Binding Doors}" AutoGenerateColumns="False" CanUserAddRows="False" />
```

In WPF, a check box column is a `DataGridTemplateColumn` that holds a `CheckBox`. A `DataGridCheckBoxColumn` brings its own style. `ListBox` and `ListView` are styled too.

**Fitting its room.** Give the columns a `width` in px, and the table keeps its columns in place while rows load. Then say what may give way when there is little room, as in a docked pane, on a phone or in a list beside an open item:

- `narrow: 'hide'` columns go first, one by one, the last one first. What a hidden column says must be in the row's detail or in the open item.
- `narrow: 'below'` columns then move to a second line under the row. Use it for the value people came for, such as a message or a role. When there are several, each gets a line with its label beside it.
- `min` is the least px a column without a width can do with. It is 128 when left out. Set it for long values, such as an email address.
- Give a `width` only to values of a known length, such as a date or a count. Leave it out, and use `clip`, for every value that can grow, such as a name or a version. Those columns share the room that is left, and a long value ends in "…" instead of running into the next column.
- When the columns still do not fit, the table scrolls sideways.

**Rows that open.** With `onOpen`, a click anywhere on a row opens it, and its first cell is a button for the keyboard. With `href` as well, the first cell is a link, so the item can open in a new tab. `current` marks the row whose item is open. To unfold a row in place, return its content from `detail`. The row then starts with a chevron, right when closed and down when open. The first column is what opens the row, so never hide it.

- Do: open an item that has its own address with `href`, and unfold one that has not.
- Don't: put a link of its own in the first cell of a row that opens.

```tsx
<Table rows={runs} rowId={(r) => r.id} onOpen={(r) => setOpen(open === r.id ? null : r.id)}
  detail={(r) => open === r.id && <RunDetail run={r} />} columns={[
  { header: 'Started', cell: (r) => r.at, width: 136 },
  { header: 'Tool', cell: (r) => r.tool, width: 160, clip: true },
  { header: 'Project', cell: (r) => r.project, width: 160, clip: true, narrow: 'hide' },
  { header: 'Message', cell: (r) => r.message, clip: true, narrow: 'below' },
]} />
```

**Selecting some rows.** `selectable` also takes a function that says which rows can be selected. `rowLabel` names a row's check box when its id is not for people. Set `count={false}` only when the app shows the count itself, as in a bar of actions.

**Adding a row.** With `add`, the first row adds an item. Each column gives its own field in its `add`, with the `form` it is handed as the field's form attribute, so Enter adds the item. The button stands in the last column, so give that one a hidden header. `add.note` is a line under the row, such as what the new item would do. After adding, focus goes back to the first field. Where there is little room, the fields move below the row and none is hidden.

- Do: name each field with `aria-label`. The header does not name it.
- Do: say what an empty table means with `empty`.
- Don't: use an add row for an item that needs more than a few short fields. Open a dialog.

```tsx
<Table rows={levels} rowId={(l) => l.name} empty="No levels yet."
  add={{ label: 'Add level', disabled: !name.trim(), onAdd: addLevel }} columns={[
  { header: 'Level', cell: (l) => l.name,
    add: (form) => <input form={form} aria-label="Level" value={name} onInput={(e) => setName(e.currentTarget.value)} /> },
  { header: 'Actions', hideHeader: true, width: 48, cell: (l) => <RemoveLevel level={l} /> },
]} />
```

**Sorting.** A column sorts only when its header says so. A sortable header is a button with its name and a `chevrons-up-down` icon in `text-subtle`. The column the rows are sorted by has `aria-sort` and shows `chevron-up` or `chevron-down` in `text`. A header that does not sort is plain text, with no icon. The table never sorts by itself: the app sorts the rows, passes `sort`, and handles `onSort(key)`, usually by flipping the direction of the same column.

- Do: make the columns people scan for sortable (a name, a date, a count), and say the sort in the title when it matters ("Runs, newest first").
- Don't: make a header a filter, a menu or a link. Filters go in the [filter bar](#filter-bar) above the table.

```tsx
<Table rows={sorted} rowId={(r) => r.id} sort={sort} onSort={(key) => setSort(next(sort, key))} columns={[
  { header: 'App', key: 'app', cell: (r) => r.app, sortable: true },
  { header: 'Last run', key: 'last', cell: (r) => r.last, num: true, sortable: true },
  { header: 'Tooltip', cell: (r) => r.tooltip, clip: true },
]} />
```

**Controls in cells.** An input, select or button in a cell has the same size as anywhere else, unless the table opts into a look:

- **Edit cells, `table.edit`.** A table where people type straight into a column gets the compact edit cell: the input is 22 px high, so the row keeps `row-height`, and its text lines up with the column. At rest its edge is `border` (1.48:1), and it turns `border-strong` on hover and focus. That edge is under the 3:1 for controls, so use it only where the column header names what is typed, as in the WPF comp's Prefix column.
- **Add row, `tr.add`.** The row that adds an item to a list (a name, an org, a domain, and a + button) is a form row, in any table. Its inputs and selects are `control-height` with `space-2` inside and the `border-strong` edge, and its icon button is a `control-height` square, so the field, the drop-down and the button line up. Put it last in the `tbody`, or in a `tfoot`.
- **Row actions.** An icon button in an ordinary row is `target-min` square, so it fits `row-height`. A row has at most one button with a border.

```html
<table class="edit">
  <tbody>
    <tr><td>Number</td><td><input aria-label="Prefix for Number" value="R-"></td></tr>
    <tr class="add">
      <td><input aria-label="New domain" placeholder="example.com"></td>
      <td><button class="icon" aria-label="Add domain"><span class="i" data-i="plus"></span></button></td>
    </tr>
  </tbody>
</table>
```

**Column widths.** Cells don't wrap, so a long value widens its column. Give the one or two free-text columns (a message, a subject, a tooltip) `clip`: the column takes the room that is left and ends in "…", and the full text shows while the row has focus. Put a wide table in a `scroll-x` box so the page never scrolls sideways. For fixed widths, give the table `table-layout: fixed` and a width on each `th` in the tool's own CSS. Don't put a border around cell content. A secondary column (a timestamp, a count, an id) can take the `dim` class, which is `text-subtle`.

### Filter bar

Every filter in every product uses the filter bar, so filters look and work the same on every page.

Anatomy: a form above the table it filters. The periods stand on the page. What people fill in stands under them. Two or more fields, or the dates, share a panel. One field has no panel, and in a card (`group`) there is none either. When a page has two filter bars, give each a heading.

1. **Periods and actions.** `period` takes the named periods ("Last 7 days") and draws them as a [Segmented](#segmented). `actions` is at the end of the row, for what works on the filtered result, such as Export. When the table has only one filter and it is a `Select`, that goes here too, and applies at once.
2. **Dates**, only under Custom. Give the From and To fields in `dates`, in a `<div class="pair">`. The bar then adds a last period, **Custom**, which shows them.
3. **Fields**, which wrap, then **Apply** (a secondary button at its normal width, named for what it does, such as "Show") and **Clear** (a subtle button) beside them, lined up with the bottom of the fields. The fields are ordinary `Field` and `Select` controls, 160 px wide. In a bar of 480 px or less they stand two to a row. Use them for two or more filters, or for one that people type in.

A bar with only periods has no panel. Apply and Clear come with the dates.

Behaviour: the fields apply when people press Apply or Enter, not on every change. The only filter on the period row applies at once, like a period, so an answer to an older choice must not replace a newer one. A named period applies at once, fills in the dates and hides them. When the dates are people's own, pass `value: null`, and the bar shows Custom. When the page can show everything, offer "All time", so one period is always chosen. Clear empties every field, goes back to the first period and applies. A select's empty choice is `value=""` ("Any org").

- Do: put every filter for a table in its filter bar, and say in the title or a count what the table shows ("42 runs").
- Don't: filter from a column header, put dates among the other fields, put Apply under the fields, or stretch it to the row's width.

```tsx
<FilterBar onApply={load} onClear={clear} applyLabel="Show"
  period={{ options: periods, value: period, onChange: choosePeriod }}
  dates={<div class="pair">
    <Field label="From"><input type="date" value={from} onInput={(e) => setFrom(e.currentTarget.value)} /></Field>
    <Field label="To"><input type="date" value={to} onInput={(e) => setTo(e.currentTarget.value)} /></Field>
  </div>}
  actions={<Button icon="download" onClick={exportJson}>Export JSON</Button>}>
  <Select label="Org" value={org} onChange={(e) => setOrg(e.currentTarget.value)}><option value="">Any org</option>{orgOptions}</Select>
  <Select label="App" value={app} onChange={(e) => setApp(e.currentTarget.value)}><option value="">Any app</option>{appOptions}</Select>
</FilterBar>
```

With one filter:

```tsx
<FilterBar onApply={load} onClear={clear} period={{ options: periods, value: period, onChange: choosePeriod }}
  actions={<Select label="Org" value={org} onChange={(e) => chooseOrg(e.currentTarget.value)}><option value="">Any org</option>{orgOptions}</Select>} />
```

**Group by.** It belongs to the table and not to the filters, because it changes the columns and not which rows count. When the rows can be grouped, a labelled row of check boxes stands right above the table, under any chart it does not change. A box applies at once, and each ticked one adds a grouping column in the order shown. It is a `group` named by its label:

```tsx
<div class="groupby" role="group" aria-labelledby="groupby">
  <span id="groupby">Group by</span>
  <Checkbox label="Org" checked={by.has('org')} onChange={() => flip('org')} />
  <Checkbox label="App" checked={by.has('app')} onChange={() => flip('app')} />
</div>
```

### Tree

A tree shows items that open and close.

```xml
<TreeView ItemsSource="{Binding Sheets}" />
```

The web has no tree component yet.

### Tabs

Tabs are a row of buttons with an ink line under the selected tab. On the web, the row is one tab stop, and the arrow keys, Home and End move between tabs. In a narrow pane the row scrolls sideways.

- Do: use tabs for views of the same thing.
- Don't: use tabs for steps in a sequence.

```tsx
<Tabs label="Results" tabs={[
  { id: 'doors', label: 'Doors', panel: <DoorList /> },
  { id: 'walls', label: 'Walls', panel: <WallList /> },
]} />
```

```xml
<TabControl>
  <TabItem Header="Doors" />
  <TabItem Header="Walls" />
</TabControl>
```

### Dialog and confirm

A dialog is a modal card over the `scrim`, with a title, the content, and a button row at the bottom right with the main action first. Escape closes it, and focus goes back to where it was.

A confirm asks one question before something that can't be put back, or that reaches many at once. [Ask first or offer Undo](#ask-first-or-offer-undo) says when. Its button names the action ("Delete setup"), and Cancel has focus, so Enter never acts.

The button is a danger button when the action deletes something or takes it away from someone. When the action saves or adds, such as a credit that can't be removed, pass `tone="primary"`. Red on a save makes red mean less on a delete.

- Do: name what goes and what it affects, and say whether it can be undone.
- Don't: open a dialog from a dialog.

```tsx
<Dialog open={open} title="Export 42 sheets" onClose={close}
  actions={<><Button variant="primary" onClick={run}>Export 42 sheets</Button><Button onClick={close}>Cancel</Button></>}>
  <p>The sheets go to the project folder as PDF files.</p>
</Dialog>
<Confirm open={asking} title="Delete the setup?" text="The 2 tasks that use it stop running. You can't undo this."
  action="Delete setup" onConfirm={remove} onCancel={() => setAsking(false)} />
```

`actions` is optional: leave it out when the content is a form with its own buttons. A confirm takes `text` for one sentence, or `children` when the body needs markup, such as the name of what goes in bold:

```tsx
<Confirm open={asking} title="Remove the domain?" action="Remove domain" onConfirm={remove} onCancel={() => setAsking(false)}>
  <p>Members who sign in with <b>{domain}</b> lose access. You can't undo this.</p>
</Confirm>
```

WPF has no dialog control. Make a `Window`, call `ApplyReopeTheme()`, put a `Reope.TitleBar` at the top, and put the button row at the bottom right. In a confirm, give the danger button `Reope.Button.Danger`, and give Cancel `IsCancel`, `IsDefault` and focus.

### Save bar and undo

A form saves in one of two ways, never both on one card. A single field or a switch saves at once. Several fields that belong together have a save step, and then a save bar: what waits, why it can't be saved yet, Save and Discard. The bar stays at the foot of the window while the form scrolls. Show it only while there is something to save.

- Do: say in words why Save is off ("Every document needs a description").
- Do: ask before the user leaves the page with changes that are not saved. The app does this, because it depends on its router. Closing the window uses the browser's own question.
- Do: offer Undo after Discard. Keep the draft until the next change.

`Undo` has the same place and look. It says what was just done and takes it back. It stays until the next change or until it is closed, because a message that goes away by itself is gone before some people have read it. When the pressed button goes away with its item, the keyboard goes on from Undo.

```tsx
{changes > 0 && <SaveBar count={changes} blocked={problem} busy={saving} onSave={save} onDiscard={discard} />}
{removed && <Undo onUndo={putBack} onClose={() => setRemoved(null)}>Removed {removed.name} from {team.name}.</Undo>}
```

Put either one last in the card or the pane it belongs to. WPF has neither. In Revit, the user takes a change back with Undo in Revit.

### Menu

A menu holds more actions behind an icon button. The arrow keys, Home and End move between items. Escape and a click outside close it.

- Do: put rare actions here, and deleting something for good. Taking an item off a list is a cross on its row, see [Button](#button).
- Don't: hide the main action in a menu.

```tsx
<Menu label="More actions for D-104" items={[
  { label: 'Show in model', onSelect: show },
  { label: 'Remove from list', onSelect: remove, danger: true },
]} />
```

**Radio and check items.** An item with `kind: 'radio'` or `kind: 'check'` is a `menuitemradio` or `menuitemcheckbox` with `aria-checked`, and shows a check mark when `checked`. The app sets `checked`; choosing an item calls `onSelect` and closes the menu, as for any item. An entry with `kind: 'group'` is a label, not an item: it names the items under it, which form a `group`, and keys skip it. Use this for a setting with a few values, such as Theme in an account menu. `icon` changes the menu button's icon (`users` for an account menu).

```tsx
<Menu label="Account" icon="users" items={[
  { kind: 'group', label: 'Theme' },
  { kind: 'radio', label: 'System', checked: theme === 'system', onSelect: () => setTheme('system') },
  { kind: 'radio', label: 'Light', checked: theme === 'light', onSelect: () => setTheme('light') },
  { kind: 'radio', label: 'Dark', checked: theme === 'dark', onSelect: () => setTheme('dark') },
  { kind: 'group', label: 'Account' },
  { label: 'Sign out', onSelect: signOut },
]} />
```

For Theme, System removes `data-theme` from the root so the page follows the operating system; Light and Dark set it. Store the choice per person.

WPF has no menu style yet.

### Message and toast

An inline message sits on its status tint (`danger-tint` and so on), with an edge and an icon in the status text colour, and words. A danger message is an alert. Screen readers read the others without interrupting.

- Do: say what happened and what to do next, with counts ("3 ducts could not be renumbered. They are locked by another user.").
- Don't: use a status colour without an icon and words.

```tsx
<Message tone="warning">12 ducts already have a number. They will be skipped.</Message>
```

```xml
<ContentControl Style="{DynamicResource Reope.Message.Warning}" Content="12 ducts already have a number. They will be skipped." />
```

WPF has danger and warning messages only. There is no toast yet, on the web or in WPF. The tokens for one are ready: `surface-inverse`, `text-inverse` and `z-index-toast`.

### Tag

A tag is a short label on a row or a person: a status, a role, a domain. It is `line-height-md` high, in `text-size-sm`, with a 1 px `border` edge.

- **Status tag.** `status` is `danger`, `warning`, `success` or `info`. The tag gets the status icon (the same as the message's), the status text colour (`danger-text` and so on) and the status tint, so it reads without colour. Use it for a log level, a run result or a health check in a table column.
- **Plain or neutral.** No `status`, or `neutral`: words only, in `text`. Use it for a role or a type.
- **Removable.** With `onRemove`, the tag ends in a close button. `removeLabel` names it with the thing it removes ("Remove example.com"). The button is `target-min` wide and the tag's height, so keep removable tags a space apart.

- Do: write the status in the tag ("Error", "Expired"), and keep one meaning per colour in a view.
- Don't: use a status tag for a category, or a category colour for a status. A category tag uses a `cat-*` mark.

```tsx
<Tag status="danger">Error</Tag>
<Tag>Admin</Tag>
<Tag onRemove={() => removeDomain('example.com')} removeLabel="Remove example.com">example.com</Tag>
```

Accessibility: the icon is hidden from screen readers, because the words say the status. In high contrast the tint is gone and the edge, icon and words stay. WPF has no tag yet.

### Progress

A progress bar is `progress-height` high, in `progress-fill` on `progress-track`, with words that say how far it got ("Linking 84 of 182 doors"). When the length is unknown, the bar is indeterminate.

- Do: count in the units of the task.
- Don't: show a percentage alone.

```tsx
<progress value={84} max={182} />
```

```xml
<ProgressBar Value="84" Maximum="182" />
<ProgressBar IsIndeterminate="True" />
```

For a Revit job with Cancel, use the progress pair. See [Revit patterns](#revit-patterns).

### Empty state

An empty state sits in the centre of the space it fills. It has a short title, one line on what to do next, and at most one button.

```tsx
<EmptyState title="No doors found" text="Pick a level that has doors, or check the whole model." action={<Button>Check whole model</Button>} />
```

WPF has no empty state control. Centre a title, one line of text and one button.

### Loading and failing

`Load` shows one read from a server as loading, failed, empty or ready. It never shows two of them at once.

- **Loading.** "Loading the apps…" in `text-muted`. It appears after a short wait, so a quick answer does not flicker.
- **Failed.** A danger message says what could not load and why, with **Try again** at its end. When something was shown before the failure, it stays under the message, which says that it may be old or incomplete.
- **Empty.** When the value is an empty list, `empty` is shown. A `Table` with an add row says it is empty by itself.
- **Busy.** A new answer is on its way for what is shown, such as after a new filter. The old content fades until it comes.

- Do: keep one error for the read and another for what people do on the page. **Try again** only reads.
- Do: put a `Load` around each part of a page that loads by itself. One failure then leaves the rest in use.
- Don't: say that nothing matches when the read failed.
- Don't: use `Load` for something that is not there. Trying again does not help, so use an empty state ("App not found").

```tsx
<Load what="the apps" value={apps} error={loadError} onRetry={load} empty={<EmptyState title="No apps yet" text="Register the first app." />}>
  {(apps) => <Table rows={apps} rowId={(a) => a.id} columns={columns} />}
</Load>
```

`value` is `null` until the first answer. Clear `error` when a new try starts. The error says why, and what to do about it ("Dokk did not answer. Check your connection."), never a bare status code. See [Errors](#errors).

WPF has no `Load`. For a Revit job, see [Revit patterns](#revit-patterns).

### Page header

`PageHeader` is the title row of a page: a title, one or two sentences, and the buttons for the whole page at the end. The row is as high without buttons as with them, so the title stays put from page to page.

- Do: put the title above the cards, never inside the first one.
- Do: use `level={2}` for a titled section inside its own card.
- Don't: put a button here that acts on one row or one card.

```tsx
<PageHeader title="Members" text="People who can open the tools of this org." actions={<Button icon="plus">Add members</Button>} />
```

In a `stack`, the stack's gap is the space under the header. An `h2` or `h3` right in a stack starts `space-6` below the block above it, and sits `space-1` over its own content. Set no heading margins in the app.

### Side list

`SideNav` is the list of pages beside the content in the [admin page shell](#admin-page-shell).

- **Groups.** The first group has no heading and holds the pages people use most. The others name what they share ("ToolMaker"), so the entries under them can be short ("Usage").
- **Open page.** `current` is its `href`. It gets the `selection` tint and semibold text.
- **Narrow.** At 760 px or less, the list folds into one button that names the open page with its group ("ToolMaker: Usage"). It opens the list above the content. Escape closes it, and so does picking a page. A list of one page is not folded.

- Do: keep a page's full name in its title and in the browser tab ("ToolMaker Usage"), since the short one means little there.
- Don't: make a group for one page.

```tsx
<SideNav label="Admin" current="/admin/orgs" onNavigate={navigate} groups={[
  { items: [{ label: 'Orgs', href: '/admin/orgs', icon: 'building-2' }, { label: 'Audit', href: '/admin/audit', icon: 'history' }] },
  { label: 'ToolMaker', items: [{ label: 'Models', href: '/admin/toolmaker/models' }, { label: 'Usage', href: '/admin/toolmaker/usage' }] },
]} />
```

`onNavigate` is for an app that changes page without a reload. WPF has neither part.

### Tooltip

A tooltip only names or repeats something. It is never the only place where an explanation stands, because people on a keyboard or a touch screen may not see it. Choose by what the reader needs:

| The reader needs it | Use |
|---|---|
| To do the task, or to avoid a mistake | Text on the page: a line under the heading, a `hint` on the field, or the words in the confirm |
| Once, to know what a word means | An "i" button (`Info`) |
| To know what an icon button does, or its key | A tooltip with the same words as its name |
| To read text that is cut off | A tooltip with the full text |

A tooltip is a short label in `tooltip-text` on `tooltip-bg` ("Run (Enter)").

```xml
<Button Content="_Run" ToolTip="Run (Enter)" />
```

On the web, a tooltip is the `title` attribute, next to an `aria-label` on an icon button. The `tip` class in `reope.css` is the chart tooltip only.

**Info.** A small "i" button right after the word or the heading it explains. The text shows on hover, on keyboard focus and on a tap. The pointer can move onto it, and Escape closes it without closing the pane around it.

- Do: write one or two sentences in plain words.
- Don't: put a link, a button, or a consequence people must know before they act behind an "i".

```tsx
<h3>Permissions</h3>
<Info about="Permissions">What this member may do. Permissions from teams and plans can't be changed here.</Info>
```

`about` names the button ("About Permissions"). WPF has no such button yet: use a line of text.

### Title bar

The title bar is at the top of every tool window. It holds the title, then **Help** and **Close**, with the 2 px `title-bar-line` under it. A web bar can show the logo before the title.

```xml
<ContentControl Style="{DynamicResource Reope.TitleBar}" Content="Renumber ducts" />
```

In WPF, **Help** raises `ApplicationCommands.Help`, and **Close** closes the window. On the web, the bar is a `header` with the `bar` class.

### First-run banner and help drawer

`FirstRunBanner` and `HelpDrawer` are on the web and in WPF. See [First run and help](#first-run-and-help).

### Onboarding

Onboarding shows a few short steps in a card at the top of a pane, or in a dialog. It only displays. The tool decides when it shows and stores the dismissal.

```tsx
<Onboarding open={firstRun} variant="panel" steps={steps} finishLabel="Got it" onFinish={dismiss} onSkip={dismiss} />
```

Onboarding is web only. For the first run of a tool, use the banner in [First run and help](#first-run-and-help).
