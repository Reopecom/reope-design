# Fonts

The UI fonts for all Reope tools. Both have the SIL Open Font License 1.1. They may be bundled with a product if the `OFL.txt` goes with them.

| Font | Files | Source | Commit |
|---|---|---|---|
| IBM Plex Sans | Regular (400), SemiBold (600) | [IBM/plex](https://github.com/IBM/plex), `packages/plex-sans/fonts/complete/` | `ba3013d72a8419a22c758cc51c44e04ac7ea565b` |
| IBM Plex Mono | Regular (400) | [IBM/plex](https://github.com/IBM/plex), `packages/plex-mono/fonts/complete/` | `ba3013d72a8419a22c758cc51c44e04ac7ea565b` |

Downloaded 2026-12-17. Each file has the same git hash as in the source. `OFL.txt` is the repo's `LICENSE.txt`.

- **TTF** is for WPF. WPF needs one file per weight, not the variable font.
- **WOFF2** is for the web. `fonts.css` declares the three files.

Only the weights the design uses are here. To add one, take it from the same commit. Without an italic or bold file, WPF and browsers draw a fake one.

## Numbers

Always ask for equal-width digits in tables:

- Web: `font-variant-numeric: tabular-nums`
- WPF: `Typography.NumeralAlignment="Tabular"`

Zero in IBM Plex Sans has no slash. That is why we picked it over Atkinson Hyperlegible Next.

## Missing characters

Shown in the fallback font:

- diameter `⌀` and empty set `∅`, in both fonts. Use `Ø` for diameter.
- the Greek letter `μ` (U+03BC) in IBM Plex Mono
