# Product findings from the comp critiques

The comps in `review/comps/` were frozen on 2026-12-16. These findings from the last critique (`.impeccable/critique/2026-12-16T07-26-10Z__review-comps-index-html.md`, IDs `R26-Fn`) are product decisions or one-product polish, so they belong to the product, not the design system. The owner decides each during that product's pilot (plan 6).

**Entry gate for the plans:** a finding goes into a design-system plan only if it changes a token, `reope.css`, a shared component, or a rule that two or more products use. Everything else comes here.

## ToolMaker (plan 6 Task 1)

- R26-F15, F16: the selection bar's rating list in order, with "From the wall" first.
- R26-F17: "need a new rating" for doors whose rating is too low.
- R26-F18: five icon-only bar buttons, maybe grouped into a labelled menu.
- R26-F19: the disabled composer while running says when it can be used again.
- R26-F20: the failed message names the fix in Revit as well as the skip.
- R26-F37: the chat bubble names the speaker for screen readers ("You said:").
- R26-F39: "next step" buttons read as plain text.
- R26-F40: rows stay visible, read only, while running.

## Dokk (plan 6 Task 2)

- R26-F9: "Runs by org" chart title.
- R26-F10: tags look like buttons.
- R26-F11: sortable table headers.
- R26-F12: failed runs link to the filtered log.
- R26-F23: chart is one tab stop with arrow keys; Escape closes the tooltip.
- R26-F24: day totals and direct labels on the stacked chart.
- R26-F25: "Updated 14:05" on figures.
- R26-F26: "Clear filters" quiet until a filter changes.
- R26-F27: figure captions with period and definition.

## WPF sample tool (copy, for the tool's own team)

- R26-F6: "Show 6 in model" next to the problem count.
- R26-F30, F31: "Open setup file…", "Save" and "Save as…".
- R26-F32: undo line before Run.
- R26-F41: hints for "Match by" and "Skip in-place families".

## Polish, any product

- R26-F42: `text-wrap: pretty` on headings and paragraphs.

## ToolMaker rules moved out of the brand book (plan 5, owner approved 2026-12-18)

These rules only ToolMaker uses. They left `docs/artifact/README.md` so the shared rules stay shared. They belong in ToolMaker's own docs. The comps in `review/comps/` still show them. The selection bar (`.selbar`) stayed in the brand book because its styles are in `reope.css`.

- Keys (line 35, chat pane part): In a chat pane, Enter sends and Shift+Enter adds a line, and the main result action takes Ctrl+Enter.
- **Running.** The footer shows a `progress` bar (`progress-track`, `progress-fill`, `progress-height`) with words for how far it got ("Linking 84 of 182 doors") and a button in place of Close that says what happens to the work done so far ("Stop and undo"). The setup shows as read-only text while it runs, not as disabled fields, so people can still read what is running.
- **In a docked pane** (ToolMaker), the result card goes through the same states in place: progress with "Stop and undo", then done with counts and the undo line, or failed with what stopped it, what happened to the work already done, and one way forward ("Set 14, skip D-203").
- In a chat pane, such as ToolMaker's, the message box has the bottom. The main button sits with the result: in a result card, under the summary and above the list, so a long list never hides it. Your own messages sit in a `surface` well with a `border`; `selection` is only for picked rows and their action bar.
- A list that shows part of its rows says so per group ("3 of 12 shown") and offers the rest ("Show all 12"). A bulk action never acts on rows the person cannot reach.
- After a check, the main button does the fix the person asked for ("Set 15 ratings from the walls"). Run again is a secondary button. While rows are selected, a main button that acts on every row says so ("Set all 15 ratings from the walls").
