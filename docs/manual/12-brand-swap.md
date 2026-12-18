## Brand swap

A brand is one file: `tokens/primitive/brand.json`. Semantic tokens point only at primitives, so a second brand replaces that file and keeps every rule. Status, category and overlay colours are shared by all brands. Links and the focus ring stay ink in every brand.

Phase 2 delivers a brand to a tool at run time, keyed on the Dokk org id. That part is not built yet. Today a brand is a build input.

### Make a brand file

A brand file must give these values:

| Path | What it is |
|---|---|
| `neutral.light.1` to `neutral.light.12` | The grey ramp for light theme |
| `neutral.dark.1` to `neutral.dark.12` | The grey ramp for dark theme |
| `brand.white` | White |
| `role.light.accent`, `role.dark.accent` | The main button fill |
| `role.light.accent-hover`, `role.dark.accent-hover` | The hovered main button |
| `role.light.accent-pressed`, `role.dark.accent-pressed` | The pressed main button |
| `role.light.on-accent`, `role.dark.on-accent` | Text on the main button |
| `role.light.logo`, `role.dark.logo` | The logo and the line under each title bar |

1. In a branch, replace `tokens/primitive/brand.json` with the new brand's file.
2. Run `npm test`. The contrast tests run on the new brand.
3. If a pair fails, change the brand's values. Never change a semantic token.
4. Run `npm run build`.

### Worked example: Brand B

Brand B is fictional. Its file is `test/fixtures/brand-b/brand.json`, and a test builds it on every run.

| Part | Reope | Brand B |
|---|---|---|
| Grey ramp | Warm grey | Cool grey, from `#f9fcff` to `#1c2023` in light theme |
| Main button, light theme | Ink | Violet `#553494`, hover `#45257d`, pressed `#371d65`, white text |
| Main button, dark theme | Near-white | Light violet `#c2b1f8`, with dark text |
| Logo and title bar line | Olive | Violet |
| Status colours | Shared | Shared, the same values |

The result passes every contrast pair in both themes. The ground, the text and the main button change. `danger` and the other status colours stay as they are.
