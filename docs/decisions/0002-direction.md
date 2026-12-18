# 0002: Direction

Status: approved by the owner, 2026-12-14. The picks in [0001](0001-foundations.md) are final with it.

**Layers.** Cards sit on a light grey ground in light theme and on near-black in dark. A thin border and a small shadow separate them from the ground. The main button is ink. Links are ink and underlined, and the focus ring is ink (changed 2026-12-15, see 0001).

The approved mockups are in `review/comps/`. Open `index.html` there after `npm run build`.

## Candidates

![The three directions in light and dark](0002-direction-candidates.png)

Left to right: lines, layers, ink frame.

Both review pages are saved as they were shown. Each is one file that opens in a browser. Fonts and icons load from the web, so offline they show Segoe UI and no icons.

- [0002-direction-candidates.html](0002-direction-candidates.html): A, B and C, with all three mockups.
- [0002-direction-greys.html](0002-direction-greys.html): B in two sizes, with the three greys.

| Direction | What it was | Result |
|---|---|---|
| A, lines | One flat surface with thin lines between parts | Not chosen. Its small sizes became the compact density. |
| B, layers | Cards on a darker ground | Chosen |
| C, ink frame | Dark header and framed groups with a title strip | Not chosen |

The owner preferred B and asked for two changes: less space above card titles, and a grey that looks less dark and dirty. The space went from 17 px to 11 px (9 px in compact). The grey went from `#efeeea` to `#f4f4f2`, which is lighter and less yellow. The border and shadow separate the cards, so the ground does not need to be darker.

## Two densities

Text size is the same in both.

| | Compact | Comfortable |
|---|---|---|
| Use for | Panes docked in Revit | Dokk, other web pages, large tool windows |
| Buttons and fields | 24 px | 28 px |
| Table rows | 26 px | 30 px |
| Between cards | 8 px | 12 px |
| Card padding | 8 px above the title, 10 px elsewhere | 10 px above the title, 12 px elsewhere |
| Card corners | 6 px | 8 px |
| Key figures | 20 px | 24 px |

## Small details Claude decided

- **`surface-sunken` is removed.** In this direction it had the same value as `surface` in both themes. Hovered rows and wells inside a card use `surface`.
- **Teal in light theme is `#027d6c`**, before `#00816b`. The old one had a contrast of 4.38:1 on the new ground, and 4.5:1 is the minimum. The new one has 4.59:1 and stays far enough from olive.
- **Control corners are 4 px in both densities.** The mockup had 5 px in comfortable.
- **Some gaps moved by 2 to 4 px** to fit the spacing scale: below card titles in compact, and between key figures.
- **New tokens:** `row-height`, `shadow-card`, `shadow-popover`, `space-2-5` (10 px) and `text-size-3xl` (24 px).

## Where the mockups differ from the spec

In the ToolMaker chat pane the main button sits with the result and scrolls with it. Spec §6.7 puts it at the bottom of the pane, but there the message box has that place. Panes without a message box follow the spec.

## Brand colour (2026-12-15)

A second critique found the tools had almost no Reope in them. Three places for brand olive were drawn in `review/brand-options/`: the logo only, a line under the title bar, or an edge on selected rows. The owner picked the line under the title bar. It is 2 px, in the logo colour, under every web title bar and WPF window caption, and olive appears nowhere else apart from the logo. The logo itself got a small version with thicker strokes for 20 to 32 px (`docs/artifact/logos.md`).

## Still to check in Revit

The mockups are drawn in a browser. Plan 2 checks these in real Revit, and a problem there reopens the pick:

- Atkinson's zero next to Ø at 11 px (clear in a WPF test window, 2026-12-14)
- warm grey beside Revit's own dark theme
- the near-white main button in dark theme
- the olive title bar line beside Revit's own window frame

## Checked in Revit

The owner looked at the check window in Revit 2025.5, light and dark, on 2026-12-17.

- **Zero next to Ø at 11 px, and the slashed zero in schedule values:** changed. The owner does not want the slashed zero. Atkinson has no setting for it, so the font is now IBM Plex Sans, with IBM Plex Mono for code. *Update 2026-12-18:* Inter replaced IBM Plex Sans. See [0003](0003-inter.md).
- **Warm grey beside Revit's dark theme:** kept.
- **Near-white main button in dark:** kept.
- **Olive title bar line beside Revit's window frame:** kept.
