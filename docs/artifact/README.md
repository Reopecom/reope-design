# Reope UI

Shared UI for Reope tools: Revit panes, tool windows and web pages.

Reope ships many tools across about 100 repositories, and today each one looks different. Reope UI gives them one look: tokens, rules, components and patterns. It is a product UI system. Slides, marketing and print stay in the Reope Design Manual, which shares only the brand colours with this system.

Tools are working surfaces. They are dense, focused on a task, and familiar to people who spend the day in Revit.

**Status, 2026-12-15.** Foundations and direction are final (decisions 0001 and 0002 in the `reope-design` repository). Components come next. Three details are still to be checked inside Revit; see [Still open](#still-open).

The source is the `reope-design` repository. Change a value there and publish again. Do not edit tokens on this page.

## Principles

1. **The model comes first.** A tool serves the Revit model and the user's work in it, and never competes with Revit for attention.
2. **Familiar beats clever.** Standard controls and patterns, so any AEC user can trust a tool on first sight.
3. **One family, many tools.** Shared tokens and rules. A tool adapts only as [What a tool may change](#what-a-tool-may-change) allows.
4. **Finished by default.** A new tool, written by hand or by ToolMaker, starts on-brand without extra styling work.
5. **Brand is a layer.** Reope's look sits in one swappable file, so a client brand can replace it later.

## Rules

- **Same look, same meaning.** Elements that look alike behave alike and belong together. Different kinds of thing get visibly different treatment: a container and its satellites, required and optional, input and result.
- **Follow Revit.** Every tool follows Revit's light or dark theme and changes when Revit does. Nothing is louder than Revit's own chrome.
- **Not a default theme with a Reope colour on top.** Tools must not read as Microsoft Fluent, MUI or Vuetify.
- **No generic dashboard look.** No purple-blue gradients, emoji cards, left-border cards or decorative motion.
- **Accessible in both themes.** WCAG 2.2 AA, keyboard, and Windows high contrast.

## Content

- Clear, precise and direct.
- Labels name the action: "Export sheets", not "OK".
- Messages say what happened and what to do next, with counts and names where they help: "Exported 42 sheets".
- Anything that changes the model says how to undo it, before and after: "Undo in Revit takes back the whole run."
- Keys: the main button takes Enter (WPF `IsDefault`), Close and Cancel take Esc (`IsCancel`), and each WPF button and label has an access key (Alt and a letter). In a chat pane, Enter sends and Shift+Enter adds a line, and the main result action takes Ctrl+Enter. Text cells in tables take Enter to finish the edit, so Enter in them never runs a write. On the web, mark keys with `aria-keyshortcuts`, and the tooltip names them: "Run (Enter)".
- Every tool has a Help button (`circle-help`) in its title bar, last before Close. The Help button and F1 open the same help drawer inside the tool, never a second window, and the drawer links to the docs for that dialog or tab (see [First run and help](#first-run-and-help)). A field that needs explaining gets a hint line under it in `text-muted`, linked with `aria-describedby`.
- Sentence case. One or two short sentences per message.
- No exclamation marks, hype or emoji.
- UI text is English and kept ready for translation.

## Layers

This is the direction, approved 2026-12-14.

Cards sit on a light grey ground in light theme and on near-black in dark. A thin border and a small shadow separate them from the ground.

| Part | Token |
|---|---|
| Window and page ground | `surface` (`#f4f4f2` light, `#100f0e` dark) |
| Cards, title bars, inputs, popovers | `surface-raised`, `border`, `shadow-card` |
| Card corners | `radius-lg` (comfortable), `radius-md` (compact) |
| Menus, dialogs | `surface-raised`, `shadow-popover` |
| Tooltips | `tooltip-bg`, `tooltip-text` |
| Hovered rows, wells inside a card | `surface` |
| Selected row | `selection`, with its check box ticked |

## Colour

**The main button is ink.** `accent` is near-black in light theme and near-white in dark, with `on-accent` for its text. Use it for one main action per view.

**Links are ink and always underlined.** `accent-text` has the same value as `text`, so a link never looks like a status message. `focus-ring` is ink too: a 2 px outline with a 2 px gap.

**Text.** `text` for body text and headings, `text-muted` for labels and hints, and `text-disabled` for disabled controls only.

**Borders.** `border` for dividers. `border-strong` for the edges of inputs and controls, which need 3:1. `border-invalid` for a field with an error, always together with an error message.

**States.** Buttons use `control-hover` and `control-pressed`. The main button uses `accent-hover` and `accent-pressed`, and a destructive button uses `danger-hover` and `danger-pressed`. Fields use `input-bg`, with `input-border-hover` on hover. A disabled control uses `disabled-bg`, `disabled-border` and `text-disabled`, including the main button. A disabled control must never look like it can be clicked.

**Overlays.** `scrim` goes behind a modal dialog. Tooltips use `tooltip-bg` with `tooltip-text`, and nothing else. Toasts use `surface-inverse` with `text-inverse`.

**Running, failed, delete, done.** The review comps draw each of these once (`states.html`):

- **Running.** The footer shows a `progress` bar (`progress-track`, `progress-fill`, `progress-height`) with words for how far it got ("Linking 84 of 182 doors") and a button in place of Close that says what happens to the work done so far ("Stop and undo"). The setup shows as read-only text while it runs, not as disabled fields, so people can still read what is running.
- **Failed.** The field gets `border-invalid` and a message under it that says how to fix it, linked with `aria-describedby`. The footer repeats it as a `danger` message with `role="alert"`, and says whether anything changed.
- **Delete.** A modal confirm over `scrim` asks one question, names what goes and what it affects, and says it can't be undone. The danger button names the action ("Delete setup"), and Cancel takes focus so Enter never deletes.
- **In a docked pane** (ToolMaker), the result card goes through the same states in place: progress with "Stop and undo", then done with counts and the undo line, or failed with what stopped it, what happened to the work already done, and one way forward ("Set 14, skip D-203").
- **Done.** The footer says what changed in counts ("Linked 176 of 182 doors"), what was left as it was and why, and how to undo it, as a `success` message with `role="status"`. The main button is the one next step ("Show 6 in model"), not Run again.

**Status.** Messages and icons use `danger-text`, `warning-text`, `success-text` and `info-text`. The fills `danger`, `warning`, `success` and `info` are for badges and destructive buttons, with `on-danger`, `on-warning`, `on-success` or `on-info` for the text on them. Do not draw icons in the fills: light `warning` is under 3:1 on white. An inline message sits on its `-tint` (`danger-tint` and so on) with `-text` for the icon. Status always comes with an icon and words, never colour alone.

**Categories.** Five colours for chart series, legend keys and the mark on tags and groups: `category-olive`, `category-burgundy`, `category-blue`, `category-plum` and `category-teal`, each with a `-tint` for area backgrounds. Light-theme burgundy is the exact brand burgundy `#7d2a3e`.

- **A category is a mark, never text colour.** A tag has neutral text and border with a small square in the category colour. Category colours sit close to the status colours (4.7 apart at the closest, where 15 is clearly different), and no usable set of five gets clear of them, so they are kept apart by use instead. A test fails if the reference CSS colours text with a category.
- Each one still passes 4.5:1 on `surface` and on its tint, so every mark is easy to see.
- Any two are far enough apart in full colour vision and with colour blindness, and a test checks it.
- **One meaning per view.** If a chart on the view uses category colours, tags on that view stay neutral, so one colour never means a version in the chart and a type in the table.
- They never carry status and are never the only cue. Label series directly where you can.
- The Design Manual's chart order (olive, burgundy, olive-dark, yellow, gold) is not used here, because olive and olive-dark, and yellow and gold, are too close to tell apart.

**Brand and ramps.** The `brand-*` colours and the `neutral`, `olive`, `gold` and status ramps are listed so you can see where the semantic tokens come from. Tools use the semantic tokens above, never these directly.

**Brand colour.** Brand olive appears in two places only: the logo, and a 2 px `title-bar-line` under every title bar (web bars and WPF window captions). The place never changes, so olive says "this is a Reope tool" and never stands for a state. Buttons, links, focus and selection stay ink and grey.

**Brand roles.** A brand is one file of primitives: its colours, its grey ramp, four `role-*` colours for the main button (`accent`, `accent-hover`, `accent-pressed`, `on-accent`), and `logo` for the logo colour. Semantic tokens point only at primitives, so a second brand swaps that one file and keeps every rule. Status, category and overlay colours are shared by every brand. Links and the focus ring stay ink in every brand, so they never look like a status colour. A test builds a fictional second brand and checks that it passes every contrast pair.

Every text and background pair above passes WCAG 2.2 AA in both themes. The token build fails if one does not.

## Type

One font for every tool: **IBM Plex Sans**, Regular (400) and SemiBold (600). **IBM Plex Mono** is for code, IDs and paths. Both have the SIL Open Font Licence and ship with the system, so tools work offline.

- Hierarchy comes from size, weight and colour. There is no second display or serif face.
- Base size is 13 px (`md`). Titles are 17 px (`xl`); key figures are 24 px (`3xl`), or 20 px (`2xl`) in compact density.
- Use tabular numbers in tables and number fields: `font-variant-numeric: tabular-nums` on the web, `Typography.NumeralAlignment="Tabular"` in WPF.
- Sentence case everywhere.
- Zero has no slash, so it is not mistaken for Ø.
- The fonts have no ⌀ or ∅. Use Ø for diameter. Use icons for arrows and checks.

## Density

Density is a mode, like the theme. Each token below has one value per density. Text size is the same in both.

On the web, comfortable is the default and `data-density="compact"` on any element switches it. In WPF, read `ReopeTokens.Compact` or `ReopeTokens.Comfortable`.

| Token | Compact | Comfortable |
|---|---|---|
| Use for | Panes docked in Revit | Dokk, other web pages, large tool windows |
| `control-height`: buttons and fields | 24 px | 28 px |
| `row-height`: table rows | 26 px | 30 px |
| `bar-height`: title and top bars | 36 px | 44 px |
| `pane-padding`: inside a window or pane | 8 px | 12 px |
| `card-gap`: between cards | 8 px | 12 px |
| `card-padding-top`: above a card title | 8 px | 10 px |
| `card-padding`: card sides and bottom | 10 px | 12 px |
| `card-radius`: card corners | 6 px | 8 px |
| `figure-size`: key figures | 20 px | 24 px |
| `figure-gap`: between key figures | 16 px | 24 px |

Inputs, buttons and badges have `radius-sm` (4 px) corners in both.

## Space and motion

Spacing is on a 4 px base: `space-1` (4) to `space-8` (32), plus `space-2-5` (10) for card padding.

Motion is for changes of state only: 150 ms for hover and press, 200 ms to expand or reveal, 250 ms for panels and dialogs to enter. Use `easing-standard` for changes that stay on screen, `easing-enter` for things coming in, and `easing-exit` for things leaving. Reduced motion is respected.

Stacking order, lowest first: `z-index-sticky`, `z-index-menu`, `z-index-dialog`, `z-index-toast`, `z-index-tooltip`.

Charts draw gridlines in `chart-grid` and axes in `chart-axis`. Scrollbars use `scrollbar-thumb` and `scrollbar-thumb-hover`.

## Layout

- Panes follow the order of the task: inputs first, results after.
- One main action (run, export, apply) is one ink button at the bottom of the pane, full width in narrow docked panes, and stays visible while the content scrolls. Secondary actions sit beside or above it in a quieter style.
- In a chat pane, such as ToolMaker's, the message box has the bottom. The main button sits with the result: in a result card, under the summary and above the list, so a long list never hides it. Your own messages sit in a `surface` well with a `border`; `selection` is only for picked rows and their action bar.
- Dialogs keep the Windows convention: a button row at the bottom right, main action first.
- Views that show data lead with a few key figures, then charts, then the detailed list.
- Filters sit above what they affect. The current state stays visible: active filters, selection count.
- When people pick rows to act on, the table has a check box column and says how many are selected ("3 selected"). The tint alone is too faint to rely on: `selection` is 1.25:1 against a card.
- Picking rows is for acting on them. A bar right above the table, on `selection`, holds the count and the actions for those rows, and each action says how many it touches ("Set for 3 doors"). If nothing acts on a selection, leave out the check boxes.
- A list that shows part of its rows says so per group ("3 of 12 shown") and offers the rest ("Show all 12"). A bulk action never acts on rows the person cannot reach.
- After a check, the main button does the fix the person asked for ("Set 15 ratings from the walls"). Run again is a secondary button. While rows are selected, a main button that acts on every row says so ("Set all 15 ratings from the walls").
- Use a table for records people sort or select, a chart for trends and comparisons, and a plain number for one figure.
- Short content is grouped. Empty states sit in the centre and say what to do next.
- Nothing overflows: no clipped or overlapping text, no controls cut off. Check at the narrowest pane, with long names, in both themes.

## Icons

**Lucide** for UI icons, ISC licence. The ribbon icon spec (16 and 32 px, light and dark) is still to be written.

The Reope logo is under Logos.

## Windows high contrast

In high contrast, Windows picks every colour and the tokens step aside. Anything that colour alone was carrying must still show:

- Icons drawn as masks take the system text colour (`CanvasText`, `ButtonText`, `LinkText` or `GrayText`).
- Chart bars and legend keys take `CanvasText`. Series stay apart by their order and labels.
- A selected row shows its ticked check box. Rows and cells keep the system colours, because they hold fields and buttons.
- The current page in a nav list gets an outline.
- The main button gets a thicker border, so it still stands out from the other buttons.

The focus ring needs no rule: Windows draws outlines in the system colour.

## Using tokens

Tools use the semantic tokens: the names in [Token names](#token-names). Never the ramps or `brand-*` colours.

**Web.** Link `reope-tokens.css` and use the variables. Set the theme and density on `<html>`, or on any element that should differ from the page.

```html
<html data-theme="dark" data-density="compact">
```

```css
.result {
  background: var(--reope-surface-raised);
  border: 1px solid var(--reope-border);
  border-radius: var(--reope-card-radius);
  padding: var(--reope-card-padding-top) var(--reope-card-padding) var(--reope-card-padding);
}
.result .count { font-size: var(--reope-figure-size); font-variant-numeric: tabular-nums; }
```

With no `data-theme`, the page follows the operating system's light or dark setting.

**WPF.** Reference `Reope.Design.Wpf` and theme the window. Standard controls pick up the styles; colours and sizes are resources named after the tokens.

```csharp
window.ApplyReopeTheme();
```

```xml
<Border Background="{DynamicResource Reope.SurfaceRaisedBrush}">
  <Button Content="Renumber" Style="{DynamicResource Reope.Button.Primary}" />
</Border>
```

The logo is one image used as a mask, so it takes the theme's logo colour:

```xml
<Rectangle Width="16" Height="24" Fill="{DynamicResource Reope.LogoBrush}">
  <Rectangle.OpacityMask>
    <ImageBrush ImageSource="reope-logo-small.png" Stretch="Uniform" />
  </Rectangle.OpacityMask>
</Rectangle>
```

**TypeScript.** For charts and scripts that need values, not CSS:

```ts
import { tokens, type ReopeTheme } from './tokens';

const seriesColour = (theme: ReopeTheme) => tokens[theme].categoryOlive;
```

## Do and don't

| Do | Don't |
|---|---|
| Use the semantic tokens: `surface`, `text`, `border` and so on. | Use ramp steps (`neutral-light-9`) or brand colours (`brand-olive`) in a tool. |
| Use the density tokens for heights, padding and gaps. | Type pixel values or hex colours into a tool. |
| Give each view one ink main button. | Add a second main button, or colour a button with a brand colour. |
| Show status with an icon, words and a `-text` colour. | Use colour alone, or a status colour for a category or decoration. |
| Show a category as a mark: a chart series, a legend key, the square on a tag. | Colour text with a category colour. |
| Name the action on a danger button ("Delete setup") and give Cancel the focus. | Use OK or Yes on a confirm, or put a danger button anywhere but inside its confirm. |
| End every title bar with the 2 px `title-bar-line`. | Use brand olive anywhere else, such as a button, a selected row or a heading. |
| Keep links underlined, in `accent-text`. | Colour links with a brand or status colour. |
| Keep the focus ring on every control you can reach by keyboard. | Remove the outline, or replace it with a colour change only. |
| Put a card straight on the ground. | Put a card in a card, or draw a coloured bar down one side. |
| Check both themes, both densities and the narrowest pane. | Check only light theme at full width. |
| Ask for a missing token or component. | Add one inside a tool. |

## What a tool may change

A tool may adapt its layout and density, and may add data colours as local tokens on top of the system. It never changes the semantic tokens, the focus ring, control shapes or the type scale. A missing token or component is requested from the system, not added in the tool.

## Token names

Every semantic token, with its name in CSS, C# and TypeScript and its value in each theme or density. This list is generated from the tokens when the page is published.

<!-- token-names -->

## Still open

These are checked inside Revit in the next plan. A problem there reopens the pick.

- Warm grey next to Revit's own dark theme.
- The near-white main button in dark theme.
