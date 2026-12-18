## Working with Impeccable

Impeccable reviews and improves a UI with `/impeccable` commands.

### Set up a repository

1. Run `/impeccable init`. It writes `PRODUCT.md`. Answer its questions yourself. Do not let it guess.
2. Do not run `/impeccable document`. `DESIGN.md` and `.impeccable/design.json` come from this system's tokens. Copy both from the `reope-design` repository, where `npm run build` writes them. Do not edit them.
3. Commit `PRODUCT.md`, `DESIGN.md`, `.impeccable/config.json`, `.impeccable/design.json` and `.impeccable/critique/ignore.md`.

### Improve a tool

1. Run `critique`.
2. Make only the fixes it names.
3. Run `polish`.
4. Before a release, run `audit`, then `critique` again to confirm.

### Build something new

1. Run `shape`. It writes a brief and no code. Confirm the brief.
2. Build the tool.
3. Run `critique`, `polish` and `audit`.

### Rules for every run

- Run `critique` and `audit` in light theme and in dark theme. A tool counts as adopted only when both pass.
- Ask the system for a missing token. Do not add one in the tool.
- Replace a control you rebuilt with the shared style.
- Record an approved exception in `.impeccable/critique/ignore.md` with a one-line reason. See [Bend rules](#bend-rules).
- Impeccable can save reports to an online account, and a report can hold screenshots of client projects. In a repository with client data, keep reports on your computer until the team confirms what is uploaded.

### What works on each surface

| Surface | `critique` | `polish` and fixes | `audit` | `live` |
|---|---|---|---|---|
| Web admin: Dokk, radar-dashboard, ToolFinder | Full | Yes | Full | Yes, with the dev server |
| WebView panes and ToolMaker tools | Full, through a local debug port on the running window | Yes | Full, through the same port | If the frontend has its own dev server |
| WPF windows | Design review from screenshots | On XAML and C#, judged by eye | No, web only | No |
| Ribbon icons, TaskDialog | No | No | No | No |

The detector and `audit` read web markup only. For WPF, a Roslyn analyzer will do the detector's job. It is not built yet.
