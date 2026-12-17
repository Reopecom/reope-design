## Foundations

The foundations are in the sections above: [Layers](#layers), [Colour](#colour), [Type](#type), [Density](#density) and [Space and motion](#space-and-motion). [Token names](#token-names) lists every token. This section explains how the tokens are built and named.

### Token layers

Tokens come in three layers. A token points only at the layer under it.

| Layer | Source | Holds | Used by |
|---|---|---|---|
| Primitive | `tokens/primitive/` | Ramps, brand colours and the brand's `role-*` colours | The semantic layer only |
| Semantic | `tokens/semantic/` | What a value is for: `surface`, `text-muted`, `danger-text`, `control-height` | Tools |
| Component | None yet | A value that only one component needs | Tools |

There is no component token yet. A component gets one only when no semantic token fits. To ask for one, see [Bend rules](#bend-rules).

### Names

Each token has one name. Each platform writes it in its own form.

| Platform | Form | Example |
|---|---|---|
| CSS | `--reope-<name>` | `--reope-text-muted` |
| WPF colour resource | `Reope.<Name>Brush` | `Reope.TextMutedBrush` |
| WPF size resource | `Reope.<Name>` | `Reope.Space3` |
| C# | `ReopeTokens.<Mode>.<Name>` | `ReopeTokens.Dark.TextMuted` |
| TypeScript | `tokens.<mode>.<name>` | `tokens.dark.textMuted` |

The mode is a theme (`Light` or `Dark`), a density (`Comfortable` or `Compact`), or `Scale` for values that are the same in every mode. The build fails if two tokens get the same name on one platform.
