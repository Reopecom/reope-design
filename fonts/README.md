# Fonts

The UI fonts for all Reope tools. Both have the SIL Open Font License 1.1. They may be bundled with a product if the `OFL.txt` goes with them.

| Font | Files | Source | Commit |
|---|---|---|---|
| Atkinson Hyperlegible Next | Regular (400), SemiBold (600) | [googlefonts/atkinson-hyperlegible-next](https://github.com/googlefonts/atkinson-hyperlegible-next) | `7925f50f649b3813257faf2f4c0b381011f434f1` (2025-02-21) |
| Atkinson Hyperlegible Mono | Regular (400) | [googlefonts/atkinson-hyperlegible-next-mono](https://github.com/googlefonts/atkinson-hyperlegible-next-mono) | `154d50362016cc3e873eb21d242cd0772384c8f9` (2024-11-20) |

Downloaded 2026-12-14. The projects have no numbered releases, so the commit is the version. Each file has the same git hash as in the source.

- **TTF** is for WPF. WPF needs one file per weight, not the variable font.
- **WOFF2** is for the web. `fonts.css` declares the three files.

Only the weights the design uses are here. To add one, take it from the same commit. Without an italic or bold file, WPF and browsers draw a fake one.

## Numbers

Numbers in tables need equal-width digits. They are off by default in Atkinson Hyperlegible Next.

- Web: `font-variant-numeric: tabular-nums`
- WPF: `Typography.NumeralAlignment="Tabular"`

Zero always has a slash in Atkinson Hyperlegible Next. The font has no setting to turn it off.

## Missing characters

Atkinson Hyperlegible Next does not have these, so they show in the fallback font (Segoe UI):

- arrows `←` `→`
- diameter `⌀`, empty set `∅`, check mark `✓`, prime marks `′` `″`
- the micro sign `µ` (U+00B5); the Greek letter `μ` (U+03BC) is there

Use an icon for arrows and check marks. Use `Ø` for diameter.
