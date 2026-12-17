## Content details

These rules add to [Content](#content).

### Units, numbers and dates

**To be confirmed by the owner.** Until then, new tools follow this rule.

| What | Rule | Example |
|---|---|---|
| Thousands | A narrow no-break space (U+202F) between groups of three digits | 10 770 |
| Decimals | A point | 0.05 |
| Units | After the number, with a space | 10 mm |
| Dates in the current year | Day and short month | 12 Dec |
| Other dates | Day, short month and year | 12 Dec 2026 |
| Times | 24-hour clock | 14:02 |

Use tabular figures wherever numbers line up (see [Type](#type)). WPF's `NumberBox` shows its range in the Windows number format today, so it can differ from this rule.

### Errors

An error says what happened, whether anything changed, and what to do next. When the tool skipped something, the error names the fix as well as the skip.

- "Not run, and nothing changed. Fix **Within**, then run again."
- "Stopped at 9 of 15: Revit can't change D-203 because it is inside a group. Ungroup it and run again, or skip D-203."

### Empty states

The title says what is missing. The line under it says what to do next. One button does it, if there is one.

- Title: "No doors found". Text: "Pick a level that has doors, or check the whole model."

### Review checklist

Check every screen and message against this list before review:

- One name for each thing, as in `content/names.json`: "tool", not "app" (R26-F8).
- A button that opens a window ends in "…": "Open setup file…".
- A write shows the undo line before the run and after it: "Undo in Revit takes back the whole run."
- A failure names the fix as well as the skip.
- A count of problem elements offers "Show N in model".
