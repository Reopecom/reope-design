# Fonts

The UI fonts for all Reope tools. Both have the SIL Open Font License 1.1. They may be bundled with a product if the `OFL.txt` goes with them.

| Font | Files | Source | Version |
|---|---|---|---|
| Inter | Regular (400), SemiBold (600), static | [rsms/inter](https://github.com/rsms/inter), tag `v4.1`, `docs/font-files/` | 4.1 |
| IBM Plex Mono | Regular (400) | [IBM/plex](https://github.com/IBM/plex), `packages/plex-mono/fonts/complete/` | commit `ba3013d72a8419a22c758cc51c44e04ac7ea565b` |

Inter was added 2026-12-18 ([decision 0003](../docs/decisions/0003-inter.md)). IBM Plex Mono was downloaded 2026-12-17. Its file has the same git hash as in the source, and its `OFL.txt` is the repo's `LICENSE.txt`.

- **WOFF2** is for the web. The Inter WOFF2 files are the ones from the tag. `fonts.css` declares the three files.
- **TTF** is for WPF. WPF needs one file per weight, not the variable font. The Inter TTF files were made from the WOFF2 files with fontTools.

`inter/OFL.txt` was put together from the copyright line in the font files and the standard OFL 1.1 text. Replace it with the `LICENSE.txt` from the same tag when you next have it.

Only the weights the design uses are here. To add one, take it from the same source. Without an italic or bold file, WPF and browsers draw a fake one.

## Feature settings

- Web: `font-feature-settings: "cv05" 1` on Inter. It puts a tail on lowercase l, so l and uppercase I never look alike.
- WPF: none. WPF's `Typography` cannot turn on cv05. The stylistic set ss02 would give the tail, but it also gives a slashed zero and a serif I, so it is not used.

## Numbers

Always ask for equal-width digits in tables:

- Web: `font-variant-numeric: tabular-nums`
- WPF: `Typography.NumeralAlignment="Tabular"`

Zero in Inter has no slash, so it is not mistaken for Ø.

## Missing characters

Checked with fontTools on 2026-12-18. These are shown in the fallback font:

- diameter `⌀` (U+2300) and heavy check `✔` (U+2714), in both fonts. Use `Ø` for diameter.
- empty set `∅` (U+2205), the Greek letter `μ` (U+03BC) and ballot x `✗` (U+2717) in IBM Plex Mono

Inter has `∅`, `μ`, the arrows `←` `↑` `→` `↓`, `✓` and `✗`. Still use icons for arrows and checks in the UI.
