# 0004: What the pilots taught

Status: draft, 2026-12-29. It covers the Dokk pilot. ToolMaker and MCPTools are added when they have run. The owner has not decided on the verdicts yet.

The question for each lesson is what Dokk had to build or bend by itself, and whether the next tool should have to do the same. How good Dokk looks is a different question, and the Impeccable reviews answer that one.

## How a lesson gets a verdict

| Verdict | When |
|---|---|
| **System** | Every web tool meets it (loading, errors, tables), or the system's own part or rule failed |
| **Wait** | Useful, but only Dokk has needed it. It goes in when a second tool does |
| **Dokk** | It is about Dokk's own content |

This follows the entry gate in [product-findings.md](../backlog/product-findings.md): a shared part needs two or more products. The exception is a part the system already has that did not work.

## The numbers

Counted in Dokk's `ui/src` at commit 46e180d, with preview.3 of the web package.

| System part | Files in Dokk that use it | What Dokk has beside it |
|---|---|---|
| `Table` | 1 | 24 hand-written tables in 17 files |
| `Confirm` | 0 | Its own confirm on top of `Dialog`, used from 14 files |
| `Button` | 24 uses | 67 plain `<button>` |
| `Select` | 9 uses | 19 plain `<select>` |
| `HelpDrawer`, `Onboarding`, `FirstRunBanner`, `Tabs` | 0 | Nothing |

A plain `<button>` or `<select>` gets the system's look from `reope.css`, so those are not errors. They show that the component gives too little over the plain element.

Dokk's own stylesheet has 472 rules. Sorted by class name, so the shares are approximate:

| Part of the stylesheet | Share |
|---|---|
| Things every admin tool needs: tables 20 %, tiles 8 %, page frame and menu 6 %, title row and spacing 6 %, edit in place and save bar 4 %, charts 4 %, detail pane 2 %, hover card 2 % | about 52 % |
| Dokk's own content: tool wall, conversation, permissions, billing, company context | about 36 % |
| Small helpers, not sorted | about 11 % |
| Dead rules left from before the pilot | about 2 % |

So about half of what Dokk styles by itself is work the next web tool would repeat. That share is the number to bring down.

## Lessons for the system

### 1. `Table` fits only plain rows

This is the biggest gap. Dokk's 24 tables need these things, and `Table` has none of them:

| Need | Tables |
|---|---|
| A sideways scroll box | 23 |
| A width or class per column | 18 |
| A row for adding an item | 6 |
| A row that opens an item, with `aria-current` | 5 |
| A tone on a row, such as "not mapped yet" | 5 |
| A row that unfolds details below it | 3 |

Ten tables also have fields in their cells. `Table` can do that already, through `cell`.

Dokk's `SortHeader` copies the markup of `Table`'s sortable heading, because the heading is not exported.

**Verdict: System.** Give `Table` a scroll box, a column width, an open row, a row tone and an unfolding row, and export the sortable heading. On paper that covers the 18 tables without an add row. The six others need an add row as well.

**Built on 2026-12-29**, and tried on Dokk's Logs and Members. Everything but the row tone is in. Most of Dokk's toned rows use a class that has no style, so nothing shows the need yet. `Table` also got a way to leave out rows that cannot be selected, which Members needed. The other 16 tables without an add row moved the same day, and Dokk's own copy of the sortable heading is gone. The last six followed when `Table` got an add row. Five of them have one. The sixth, model prices, has a second row for a price's upper tier, which is now a row of its own in the same columns. Dokk has no hand-written table left, so the sortable heading is not exported.

### 2. A table has no narrow form

At 375 px, Dokk's tables scroll sideways and hide the column that matters: the message in Logs, the role in Members. A docked Revit pane is just as narrow, so this is not only about phones.

Dokk worked around it by giving two Logs columns zero width. That clashed with the system's rule that unfolds a clipped cell while its row has focus (`tr:focus-within > td.clip`). The hidden cells wrapped one letter per line, and an opened row grew from 32 px to 623 px.

**Verdict: System.** Let a column say how important it is, so the table can drop it or move it under the first column when there is little room. Nobody then needs a zero width. Write a browser test at 360 px.

**Built on 2026-12-29.** There is no fixed breakpoint. The table compares the room it has with the widths of its columns, so it also adapts in a list beside an open item. In Logs, an opened row is 54 px at 375 px wide before and after. Members showed that a column must be able to say how little it can do with: the first try cut every email address to three letters. The 16 others showed that several values under one row need their labels beside them: a stack of headings at the top of the table did not say which value was which.

### 3. Loading and failing have no pattern

20 Dokk files write their own "Loading…", and 27 show errors with a `Message`. When a load fails, Logs says "No logs match" and Apps says "Loading…" for ever. No page has "Try again".

`EmptyState` covers only the third case, where there is nothing to show. The rule for error texts exists in [Content](../manual/06-content-details.md#errors), but no part applies it.

**Verdict: System.** One part that takes the state of a load (loading, failed, empty, ready) and shows only one of them, with "Try again" on a failure.

**Built on 2026-12-29** as `Load`, and in use on every Dokk page that reads a list or an item. With every read refused, 29 pages said what failed at 1280 and 375 px, none said "Loading…" or "No … match", and Try again brought each page back. Dokk taught four things:

- A page needs one error for its reads and one for what people do on it. With one shared error, a failed save looked like a failed load, or the next load wiped it.
- After a filter fails, the old rows must go. They would look like the answer to the new filter.
- "Not there" is not a failure. Trying again does not help, so it is an empty state.
- What a page fetches on the side, such as names for a filter, fails in silence. Try again must fetch that too. At first, nine Dokk pages did not come back the same after Try again.

When the whole server was down, Dokk showed the sign-in form. It now says that Dokk did not answer.

### 4. `Confirm` asks only about destruction

`Confirm` always has a danger button. Dokk also asks before it saves a price or adds credit, where nothing is destroyed. It also has a button that opens its own question, and a menu entry that does the same (`ConfirmButton`, `ActionMenu`, `DialogButton`).

**Verdict: System.** Add a `tone` to `Confirm`, and a rule for when to ask first and when to offer Undo instead. The manual has an undo rule for Revit and none for the web. **Wait** with the buttons that open a dialog.

**Built on 2026-12-29.** `Confirm` takes `tone="primary"`, and Dokk's own confirm now uses it. The rule is [Ask first or offer Undo](../manual/06-content-details.md#ask-first-or-offer-undo), with an `Undo` part for the web. In Dokk, one member or app taken out of a team, one share and one domain now go at once with Undo. Everything else that asked still asks. Three things came up:

- Only the server shows whether Undo is honest. When Dokk unassigns a plan, it also takes that plan's permissions from members and teams, and assigning it again does not bring them back. The question did not say so. Now it does.
- Turning a permission off in a plan does the same, and Dokk asked only for the last one of a group. Now it asks for each.
- Undo has to put back what was there. An app on beta comes back on beta, not on the default channel.

### 5. Unsaved edits have no pattern

Dokk has two forms with a save step, and each did it in its own way: one with a sticky bar and a count, one with buttons at the foot. Both now ask before leaving, with Dokk's `LeaveGuard`.

**Verdict: System** for the save bar and the rule. **Wait** with the leave question as code, because it depends on each app's router.

**Built on 2026-12-29** as `SaveBar`, and in use on both forms, Company context and ToolMaker Models. Discard now has Undo as well, because it threw away every change without a question. The bar and Undo share one look and one place, the foot of the card or the pane.

### 6. The page title row and the space under headings

`reope.css` sets heading margins to zero and has no page title row. Dokk wrote its own title row and its own spacing rules, and got them wrong several times: titles inside the card on some pages and above it on others, and dialogs stuck to the top edge because a spacing rule removed their centring margin.

**Verdict: System.** A page header with a title, one line of text and buttons at the end, and one rule for the space after a heading.

**Built on 2026-12-29** as `PageHeader`, and in use on every Dokk page. The titles now start at the same height with the same space under them, with or without a button. Two things came up:

- The space under a title is the stack's gap. Dokk's Apps page had no stack, so its space was larger than on the other pages.
- A `header` inside a card already means the card's own title row, so `PageHeader` is a `div`. The first try put the text beside the title.

### 7. The admin page frame is too thin

The [admin page shell](../manual/05-layout-templates.md#admin-page-shell) is a bar, a side list and the content. Dokk has 11 entries in one flat list. On a phone they wrap to five rows and take 192 px before the page starts. The system's own rule does the same: at 760 px or less the side list goes above the content.

**Verdict: System.** Groups with a heading in the side list, and one menu button when it is narrow.

**Built on 2026-12-29** as `SideNav`, and in use in Dokk's admin and org pages. On a 375 px phone, Dokk's list is one button of 36 px instead of five rows of 192 px. Three things came up:

- Under a heading, names can be short. The button and the browser tab then need the whole name: "ToolMaker: Usage", since an org has two pages called Usage.
- Dokk's own links took every click, so Ctrl and a click did not open a new tab. `SideNav` leaves those clicks to the browser.
- A member who sees one page gets no button.

The main navigation in the bar has no narrow form. With five entries it fits at 375 px. A person in many orgs has to scroll it.

### 8. Editing a name in place

Dokk's `InlineEdit` is used for orgs, plans, teams and permissions. The reviews found that it ignores Space, loses focus when it closes, and has no label. Each tool that builds its own will repeat these faults.

**Verdict: Wait** for a second tool. It is the first in line when one asks.

### 9. Class names clash

The system's class names are plain words with no prefix. Dokk had `.field`, `.check` and `.detail` before it took the system in. Both sets of rules now hit the same elements, and the result depends on specificity and on the order of the files. `.steps` and `.readonly` exist on both sides too, but do not meet on one element today.

**Verdict: System, before 1.0.** There were two ways: give the classes a prefix, or put the look in a cascade layer so that an app's rule always wins. The layer needs no new markup, so it was tried on 2026-12-29.

It was tested on 30 Dokk pages with made-up data, by reading the style of every element with and without the layer. The pages were checked at 1280, 900 and 375 px in light, and at 1280 px in dark. Hover, focus, dialogs and menus were checked at 1280 px in light.

- Two of Dokk's broad rules had to change. `th, td` turned number columns to the left, and `.card` hid the tint of the open item.
- After that, no page looks different at rest. On hover, Dokk's own rules now hold: a field with an error stays red, and the tool wall keeps its colours.
- The risk is an app with broad rules. A reset such as `* { padding: 0; }` takes the padding from every control. One line that sets the layer order cures it. The [adoption guide](../manual/14-adoption-guide.md#your-css-and-the-layer) has it.

ToolMaker is the open question. Its generated tools write broad rules, and none was tested. The layer is final when that pilot has passed.

### 10. Built, but not used

The help drawer, onboarding and first-run banner are in the package. Dokk uses none of them. The reviews still marked Dokk down for help written for insiders.

**Verdict: open.** Dokk does not show that these parts are wrong, only that nothing led to them. Test them in MCPTools, where the first run matters more, and say in the adoption guide when a web admin needs help and when it does not.

### 11. Rules that were written and not followed

- An error says what happened and what to do next. Dokk shows a status code. (`no_text`, named here before, came from test data: ToolMaker sends whole sentences.)
- An open item lives in the URL. Dokk's open tool and open conversation do not.
- No card in a card. Dokk's lists do it.

A rule in the manual did not stop these, for a person or for an agent. **Verdict: System.** Put them in the review checklist, and look at which ones a lint can catch in plan 7.

**Written on 2026-12-29.** They are in the [review checklist](../manual/06-content-details.md#review-checklist), with four more that the reviews found in Dokk:

- An action that fails says so. Accepting or declining an invitation hid the error.
- An icon has one meaning, and a chart series keeps its colour. Dokk used one icon for several pages, and one host changed colour between two pages.
- Chart values can be read without a mouse. Dokk shows them only on hover.
- An admin page works in a narrow window and is not designed for phones. The manual did not say which, so the menu button looked like the start of a phone version.

No lint is written yet, and Dokk does not follow all of these rules yet.

### 12. The filter panel showed everything at once

`FilterBar` was one panel with one look, and still too much of it. The date fields always took room, although a period button had already set them. On Operator activity the only real filter, Action, stood between the dates. Logs and an org's Usage had four rows.

**Verdict: System. Built on 2026-12-29.** The bar now takes the periods and the dates itself, and shows the dates only under a last period, Custom. Export stands at the end of the period row. At 1280 px the panel in Logs went from 177 to 85 px, and an org's Usage from 121 to 28 px, with the group-by row under it as before. All eight pages with periods use it.

Group by stays a row of its own. It changes the columns of the table, not which rows count.

### 13. The open row had a square line inside a rounded card

The open item had a line all the way round. On a card it follows the corners. On a table row it is a hard box, and the owner of Dokk read it as a mistake.

**Verdict: System. Built on 2026-12-29.** An open row now shows its first cell in semibold with the tint, like the open page in the side list. Cards keep the line, and high contrast keeps it for both.

### 14. A long version ran into the next column

Dokk gave its Version column a fixed width, and a beta version is longer than that.

**Verdict: System, as a rule.** `Table` already shares the room between columns with no width. The manual now says to give a width only to values of a known length.

### 15. A cross looked different from place to place

Dokk's panes closed with a cross without a border, while the crosses that remove an app from a plan or a team had one, inside a tile that has a border too. Members hid its only common action, Remove, in a menu.

**Verdict: System, as a rule.** A cross never has a border and always means "close" or "take off this list". Deleting for good goes in a menu. `Button` already has the subtle variant, so there is no new code.

### 16. Filters stood in a card of their own

Dokk put a card round every filter bar. A bar with only periods does not need one. With no card at all, the fields ran into the table under them, and two bars on one page looked like one form.

**Verdict: System. Built on 2026-12-29.** The periods stand on the page. In preview.5, `FilterBar` put the dates, the fields and Group by in one panel. On Dokk's pages that was too much: a wide panel round one select, or round Group by alone, above a chart that Group by does not change. In preview.6 a panel needs two or more fields or the dates, the only filter stands on the period row, and Group by stands above its table. In a card there is no panel. Two bars on a page get a heading each.

### 17. Nothing said that a row unfolds

A row that unfolds in place looked like any other row, so Dokk's owner did not find what was under it.

**Verdict: System. Built on 2026-12-29.** A `Table` with `detail` draws a chevron before the first cell's text, right when closed and down when open.

### 18. Nothing decided what is a tooltip

Dokk had visible text, "i" buttons, hover cards and plain `title` tooltips, and no rule for which to use. Some explanations stood only in a `title`, where a keyboard does not reach them.

**Verdict: System. Built on 2026-12-29.** The manual has a table that chooses. `Info` is the "i" button, moved from Dokk: a rule that asks for one needs the part.

## Lessons that wait or stay in Dokk

| What | Verdict | Why |
|---|---|---|
| Tiles for "on" and "off" items, grouped by owner | Wait | Made for plans and teams |
| Table rows that open to be edited | Wait | Dokk's company documents: the row is text, and its fields unfold under it. `Table` already unfolds a row, so this is a way to use it. Make it a pattern when a second tool edits a list this way |
| Hover card | Wait | Only Dokk is known to have one |
| A line of explanation under a `Switch` | Wait | Dokk's team settings. In the system it could be tied to the switch for screen readers, which Dokk's own line is not |
| "Add …" button that opens a searchable list | Wait | Made for the members and apps of a team |
| Stacked bars per day | Wait | The system has chart styles that Dokk did not use. Look at why when a second tool needs a chart |
| Copy button, paste icon | Wait | Small |
| `useRead`, the hook that runs a read and keeps its error and its retry | Wait | Every page in Dokk uses it with `Load`. Move it when a second tool writes the same |
| Jump with Ctrl+K | Wait | Dokk does not have it, and no need is shown elsewhere |
| Overview page per customer | Dokk | Dokk's own content |
| Audit events as sentences | Dokk | Dokk's own words. The rule "no raw codes" is lesson 11 |
| Tool wall, conversation, permissions, billing | Dokk | Dokk's own content |

## Already given back

The pilot has added these to the system. The first group is published, the second is on a branch.

- **preview.2:** `Tag`, `Switch`, `FilterBar` and the group-by row, sortable `Table` columns, radio and check items in `Menu`, the list and detail pattern, the `text-subtle` token, icons, and an add-row look.
- **preview.3, not published:** `Segmented`, periods and dates in `FilterBar`, a `Table` that fits its room, opens rows and has an add row, `Load` for loading and failing, `PageHeader`, `SideNav`, `SaveBar`, `Undo`, a tone for `Confirm`, an outline for the open item, and a gap between the buttons at the end of a card's header.

## Proposed order

1. Class names (9). The layer is in, and the ToolMaker pilot confirms it or not.
2. `Table` with its narrow form (1, 2). Done, and in use for all 24 of Dokk's tables. The filter panel (12) went with it.
3. Loading and failing (3). Done, and in use on all of Dokk's pages.
4. Page header, side list groups and menu button (6, 7). Done, and in use in Dokk.
5. `Confirm` tone, save bar, and the rule for ask or undo (4, 5). Done, and in use in Dokk.

Then move Logs, Members and Company context to the new parts and count again. If Dokk's share of repeated styling does not drop, the parts are wrong. After that, start the next pilot.

## Not checked

- Whether ToolMaker or MCPTools need the parts marked **Wait**. Only Dokk was read.
- Dark theme, high contrast and screen readers for the gaps above.
- The estimate for Matrix Tool, which plan 6 takes from the MCPTools pilot.
