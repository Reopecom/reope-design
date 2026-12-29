## Content details

These rules add to [Content](#content).

### Units, numbers and dates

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

### Ask first or offer Undo

A question before every small step teaches people to press yes without reading. Ask only when the answer matters, and otherwise make the step easy to take back.

| The action | Do | Example |
|---|---|---|
| Can't be put back exactly, or can't be put back from this screen | Ask first | Delete a plan, revoke a release, add credit, sign someone out |
| Reaches every customer or a whole list in one press | Ask first | Save a setup for all organizations, remove all apps, add everyone |
| Takes away one thing, and the screen can put it back exactly | Do it at once and offer Undo | Remove one member from a team |
| Has its opposite in the same place, and nothing is lost | Do it at once | A switch, a choice in a list |

- Check what the server does before you choose Undo. If removing one thing also clears others, putting it back does not bring those back, so ask first and say what goes.
- Undo puts back what was there, not a default. An app that was on beta comes back on beta.
- The question says who or what it affects, and whether it can be put back.

### Review checklist

Check every screen and message against this list before review:

- One name for each thing, as in `content/names.json`: "tool", not "app" (R26-F8).
- A button that opens a window ends in "…": "Open setup file…".
- A write shows the undo line before the run and after it: "Undo in Revit takes back the whole run."
- An action that can't be put back asks first, and one that can offers Undo.
- A failure names the fix as well as the skip.
- A count of problem elements offers "Show N in model".
