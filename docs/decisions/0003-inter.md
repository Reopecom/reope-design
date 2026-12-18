# 0003: Inter

Status: decided by the owner, 2026-12-18. It replaces the UI font from [0002](0002-direction.md#checked-in-revit).

UI text uses **Inter**, Regular (400) and SemiBold (600), as static files from version 4.1. Inter has the SIL Open Font License 1.1. **IBM Plex Mono** stays for code, IDs and paths, because Inter has no mono.

| Surface | Font | Feature settings |
|---|---|---|
| Web | Inter | `font-feature-settings: "cv05" 1` |
| WPF | Inter | None |

## Why

The UI font changed once before. Atkinson Hyperlegible Next was picked on 2026-12-14. IBM Plex Sans replaced it on 2026-12-17, because Atkinson has a slashed zero.

The owner then tested IBM Plex Sans in the new Reope UI artifact. The owner found it quite narrow at small sizes, and it looked pixelated. This is the owner's observation. It was not measured.

## The l and the I

In plain Inter, lowercase l and uppercase I look alike. The character variant cv05 puts a tail on the l, so the two never clash.

- **Web:** plain Inter with cv05 on.
- **WPF:** plain Inter with no feature settings. WPF's `Typography` has no property for character variants (cvNN). A test on 2026-12-18 with the Inter TTF files showed that `StylisticSet1` and `StylisticSet2` work, and that WPF cannot turn on cv05.

The only way to the tail in WPF is the stylistic set ss02. It also gives a slashed zero and a serif I. That breaks the rule that zero has no slash, and the advice to use Ø for diameter. So in a WPF window, l and I look alike. IDs, marks and paths use IBM Plex Mono, where they differ.

## What stays

- Zero has no slash. Use Ø for diameter.
- Both surfaces use one family. When a WPF window and a web pane sit side by side in Revit, they show the same font. Only the l differs.
- Tables and number fields use tabular numbers.

## Consequences

- Inter is wider than IBM Plex Sans. In the test, a line with "10 770 m²" wrapped in a 480 px column. Layouts in about 60 WPF tools may move. Check each tool at its narrowest pane width when it takes the new package.
- Impeccable's detector flags Inter as overused. This is a deliberate choice.
- A custom Inter file with cv05 built in would give WPF the same l as the web. It was considered and not done. The licence terms for a changed font must be checked first.

## Other options

| Option | Result |
|---|---|
| ss02 on both surfaces | Not chosen: it brings a slashed zero and a serif I |
| IBM Plex Sans in WPF, Inter on the web | Not chosen: two families side by side in Revit |
| A custom Inter file with cv05 built in | Not done: it needs a licence check first |

## Applied

The font name is in `tokens/semantic/scale.json`. The font files are in `fonts/inter/`, and [fonts/README.md](../../fonts/README.md) lists them.
