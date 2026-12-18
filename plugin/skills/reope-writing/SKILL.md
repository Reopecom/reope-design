---
name: reope-writing
description: Reope's writing rules for UI text and documentation. Use it whenever you write or review text in a Reope tool or repository - button labels, error messages, empty states, confirmations, tooltips, first-run and help text, user guides, release notes, READMEs - even for a single message or label, and even if nobody mentions a style guide.
---

# Reope writing

Reope tools are used by people who spend the day in Revit, often in a second language. Text that is short, literal and the same everywhere lets them act without reading twice. These rules come from the Reope UI manual: [Content](https://github.com/Reopecom/reope-design/blob/main/docs/artifact/README.md#content), [Content details](https://github.com/Reopecom/reope-design/blob/main/docs/manual/06-content-details.md) and [Help and documentation](https://github.com/Reopecom/reope-design/blob/main/docs/manual/08-help-and-documentation.md).

## Voice

- Clear, precise and direct. Plain Global English: short sentences, no idioms, no figures of speech.
- Sentence case everywhere: "Export sheets", not "Export Sheets".
- No exclamation marks, hype or emoji. No "Oops", "Sorry" or "Successfully".
- One or two short sentences per message.
- One name for each thing, everywhere. Product and company names are written Reope, ToolMaker, Dokk and NightRunner. A Reope product that a person runs is a "tool", never an "app".

## UI text

**Labels name the action.** "Export sheets", not "OK" or "Submit". Add the count when it helps: "Renumber 42 ducts". A button that opens a window ends in "…": "Open setup file…". Never use OK or Yes on a confirm.

**Messages say what happened and what to do next,** with counts and names: "Exported 42 sheets to C:\Exports."

**Errors** say what happened, whether anything changed, and what to do next. When the tool skipped something, name the fix as well as the skip.

- "Not run, and nothing changed. Fix **Within**, then run again."
- "Stopped at 9 of 15: Revit can't change D-203 because it is inside a group. Ungroup it and run again, or skip D-203."

Do not blame the user, show an exception text or a code alone, or say "An error occurred". If the cause is unknown, say what the tool tried and what the user can try.

**Field errors** sit under the field and say how to fix it: "Enter a distance from 1 to 1000 mm."

**Writes to the model** say how to undo them, before the run and after: "Undo in Revit takes back the whole run." The undo line can sit on its own line under the message. Write it only when it is true: the tool must commit the run as one transaction group. If it does not, fix the tool or say what one Undo takes back. Before a write, say what will change, with counts: "Will change 42 walls on 3 levels."

**Results** give counts, what was left and why, and one next step: "Linked 176 of 182 doors. 6 have no room." with the button "Show 6 in model".

**Done or failed.** A run that finished and left some elements as they were is *done*: a success message with the counts and the reason, not an error. A run that stopped before the end is *failed*: a danger message that says what stopped it and what happened to the work already done.

**Running** says how far it got: "Linking 84 of 182 doors". The button names what happens to the work done so far.

**Delete confirms** ask one question, name what goes and what it affects, and say it can't be undone. The danger button names the action ("Delete setup"). Cancel takes the focus.

**Empty states:** the title says what is missing, the line under it says what to do next. "No doors found" / "Pick a level that has doors, or check the whole model."

**Tooltips and hints** add what the label cannot say. A tooltip names the key: "Run (Enter)".

## Units, numbers and dates

| What | Rule | Example |
|---|---|---|
| Thousands | A narrow no-break space (U+202F) between groups of three digits | 10 770 |
| Decimals | A point | 0.05 |
| Units | After the number, with a space | 10 mm |
| Dates in the current year | Day and short month | 12 Dec |
| Other dates | Day, short month and year | 12 Dec 2026 |
| Times | 24-hour clock | 14:02 |

Use Ø for diameter, not ⌀ or ∅. Zero has no slash in the UI font, Inter, so Ø stands out.

Put IDs, marks and paths in the mono font, IBM Plex Mono. In a WPF window, Inter draws lowercase l and uppercase I alike. The mono font tells them apart.

## Documentation

For in-tool help, user guides, release notes, READMEs and the manual:

- Give each document one mode: tutorial, how-to, reference or explanation. Split a document that mixes them, and link the parts.
- Write one command per sentence. Put the condition before the step: "If the list is empty, pick another level."
- Put UI elements in bold: **Help**, **Got it**. Put code, file names and paths in code font: `reope.css`.
- Name things exactly as the UI does.
- Release notes say what changed for the user, not how it was built.

## Review checklist

Check every screen, message and page before review:

- [ ] One name for each thing, as above: "tool", not "app".
- [ ] Each button names its action; a button that opens a window ends in "…".
- [ ] Every write shows the undo line before the run and after it.
- [ ] Every failure says whether anything changed, and names the fix as well as the skip.
- [ ] A count of problem elements offers "Show N in model".
- [ ] Sentence case, no exclamation marks, no idioms.
- [ ] Numbers, units and dates follow the table.
