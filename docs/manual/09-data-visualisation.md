## Data visualisation

### Palettes

| Palette | Use | Status |
|---|---|---|
| Categorical | Series that have no order: tools, orgs or events | Five colours. See "Categories" in [Colour](#colour). |
| Sequential | One value from low to high | Not defined yet |
| Diverging | Values on both sides of a midpoint | Not defined yet |

Series take the categories in this order: `category-blue`, `category-burgundy`, `category-plum`, `category-teal`, `category-olive`. Olive comes last, so the largest series never reads as the brand. Each colour has a `-tint` for an area behind the series.

The Design Manual's chart order (olive, burgundy, olive-dark, yellow, gold) is not used. Some of those colours are too close to tell apart.

### Chart rules

- Label series directly where you can.
- A series keeps its colour on every page and with every filter. Fix the colour to the name, not to the place in the list.
- Every value can be read without a mouse. Let the bars take keyboard focus, or show the same values in a table.
- Draw gridlines in `chart-grid` and axes in `chart-axis`.
- Use tabular figures for values and the number format in [Units, numbers and dates](#units-numbers-and-dates).
- Colour is never the only cue. In Windows high contrast, each series gets a pattern, the same in bars, legend and tooltip.
- Use a chart for trends and comparisons, a table for records, and a plain number for one figure.

### Recipe

On the web, `reope.css` styles a bar chart with the `chart`, `legend` and `tip` classes. `review/comps/dokk-admin.html` shows them with sample data. For values in script, read the tokens:

```ts
import { tokens } from '@reopecom/design/tokens';

const series = ['categoryBlue', 'categoryBurgundy', 'categoryPlum', 'categoryTeal', 'categoryOlive'] as const;
const colour = (theme: 'light' | 'dark', i: number) => tokens[theme][series[i % series.length]];
```

WPF has no chart style yet.
