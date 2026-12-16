# Logos

`reope-logo.png` is the Reope wordmark, stacked on two lines, in brand olive `#8b7d3b` on a transparent ground. It is 647 × 1000 px.

Use it at 48 px tall and up, on `surface` or `surface-raised` in light theme.

## Small logo

`reope-logo-small.png` is the same wordmark with its strokes thickened, so it holds up from 20 to 32 px tall. At 16 px it blurs on a standard-density screen. It is a shape only, an alpha mask 63 × 96 px, coloured by the `logo` token:

- light theme: brand olive `#8b7d3b`
- dark theme: lifted olive `#ac9f60`
- Windows high contrast: the system text colour

On the web, use it as a CSS mask over a `logo` background (see `.logo` in the reference CSS), with `role="img"` and `aria-label="Reope"`. In WPF, use it as the `OpacityMask` of a rectangle filled with the `logo` brush.

Use only these two files. Do not recolour the logo outside the `logo` token, or redraw it. An SVG is still to come.
