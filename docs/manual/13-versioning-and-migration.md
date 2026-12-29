## Versioning and migration

The packages follow semantic versioning. `@reopecom/design` is at `1.0.0-preview.6` and the NuGet packages at `1.0.0-preview.1` today. In preview.2, `table.edit` became opt-in: a table that wants the compact edit cell must now ask for it. In preview.3, `FilterBar` takes named periods in `period` and the From and To fields in `dates`, which show under Custom, and `actions` moves to the end of the period row. In preview.5, `FilterBar` draws a panel round its dates and fields and takes the group-by check boxes in `groupBy`, and a table row that unfolds shows a chevron. Take a card of your own round a filter bar away. In preview.6, `groupBy` is gone again: put the check boxes in a `groupby` row right above the table. One field has no panel, and the only filter can stand in `actions`.

| Change | Version |
|---|---|
| A token, a component, a message or a field is removed or renamed | Major |
| Something is added | Minor |
| A value changes and every name stays | Patch |

### Promises for major version 1

- ToolMaker's old CSS variable names (`--bg`, `--surface`, `--text-dim` and the others in `toolmaker-aliases.css`) keep working, so archived tools keep rendering.
- Messages between the C# half and the web half of a Revit pair are additive. Each half ignores what it does not know. Each pair lists its messages in `messages.json`.

### Changelog and migration notes

There is no changelog yet. From version 1.0.0, each release lists what was added, changed and removed, and each major release has migration notes with the old name, the new name and the steps.
