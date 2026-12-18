# 0001: Foundations

Status: final, 2026-12-14, with the direction in [0002](0002-direction.md).

[0001-foundations.html](0001-foundations.html) is the review page, opened on these picks. It is one file. Its fonts and icons load from the web, so offline it shows Segoe UI and no icons.

| Choice | Pick | Other candidates |
|---|---|---|
| UI font | Atkinson Hyperlegible Next | IBM Plex Sans, Inter |
| Accent (main button) | Ink: near-black in light theme, near-white in dark. Links and focus were gold; ink since 2026-12-15 (see below). | Olive, gold |
| Grey | Warm | Cool |
| Icons | Lucide | Fluent System Icons |
| Chart and tag colours | Set with brand burgundy: olive, burgundy, blue, plum, teal. Changed from the proposed set the same day. | Proposed set (olive, blue, rose, plum, brick), set listed in the spec |

The owner has not given reasons yet.

The UI font changed after this: IBM Plex Sans on 2026-12-17 ([0002](0002-direction.md#checked-in-revit)), then Inter on 2026-12-18 ([0003](0003-inter.md)).

## Where the chart colours come from

The four colours in spec §6.2 (olive, terracotta, slate, sage) were section colours in the 3XN proposal deck. They fail as chart colours. Olive and sage are 6 apart in full colour vision, where 15 is the floor, and two pairs are nearly the same for red-green colour-blind users.

The two new sets came from a search over sRGB colours with these rules, in both themes:

- at least 4.5:1 against the surface, so a colour also works as text
- distance between any two colours of at least 15 in full colour vision, 8 with red-green colour blindness and 6 with blue-yellow colour blindness (OKLab distance × 100)
- each colour stays in its own hue family

Claude chose the hue families. In the proposed set only olive comes from the brand. The burgundy set has olive, blue, plum and teal around the brand burgundy `#7d2a3e`, which is exact in light theme and lighter in dark.

| Closest pair | Proposed, light | Proposed, dark | Burgundy, light | Burgundy, dark |
|---|---|---|---|---|
| Full colour vision | 20.6 | 16.6 | 15.3 | 19.4 |
| Red-green colour blind | 11.5 | 9.0 | 9.2 | 10.3 |
| Blue-yellow colour blind | 11.4 | 6.9 | 8.6 | 9.0 |

## To check in Revit (plan 2)

- **Zero and Ø.** Atkinson draws zero with a slash that leans the opposite way to Ø. At 11 px, "Ø 200" needs a careful look in Revit. The font has no setting to turn the slash off. In a WPF test window on 2026-12-14 the two were easy to tell apart from 11 px up, because Ø is wider and its slash goes outside the letter. Not seen inside Revit yet.
- ~~**Gold links beside the warning colour.**~~ Settled 2026-12-15 without Revit: measured, gold links and the warning text were 1.1 apart in light theme and 2.5 in dark, where 15 is the floor. Only dark violets clear all four status colours in both themes. The owner chose ink links, always underlined, and an ink focus ring. A test keeps links and focus at least 15 from every status colour.
- **Warm grey beside Revit's own dark theme.**
- **Ink as the main button in dark theme.** Near-white is the strongest element on the screen.

## Chart colours beside status colours (2026-12-15)

A second critique found the chart colours close to the status colours: light burgundy 5.8 from the error text, olive 5.1 from the warning text, blue 4.7 from the info text, and dark teal and blue 4.9 from success and info. In Dokk, the "Checks" tags in burgundy text read as errors.

A search found no usable fix in colour. To pass as text, a category must sit at the same lightness as the status text, and the four status hues fill most of the colour wheel there. Clearing every status colour by 15 left no set of five in light theme and at most three neon colours in dark. Clearing them by 8, with small shifts, pushed the categories too close to each other for colour-blind users.

The owner chose to change how categories are used and keep the colours. A category is a mark (a chart series, a legend key, the square on a tag), never text colour. Tags have neutral text and border. Two tests back this: the reference CSS may not colour text with a category, and no category may come closer to a status colour than today's 4.7.

## Applied

The colours and the font name are in `tokens/semantic/`, and spec §6.2 has the new chart colours. A test now fails if two chart colours are too alike. The font files are in `fonts/`.
