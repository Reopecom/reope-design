// WCAG 2.2 contrast check of documented foreground/background token pairs, in every theme.
import { wcagContrast } from 'culori';

export function checkContrast(resolved, pairs) {
  const byName = new Map(resolved.tokens.map((t) => [t.name, t]));
  const valueIn = (name, theme) => {
    const t = byName.get(name);
    if (!t) throw new Error(`Contrast pair names unknown token "${name}"`);
    return typeof t.value === 'object' ? t.value[theme] : t.value;
  };
  const failures = [];
  for (const { fg, bg, min } of pairs)
    for (const theme of resolved.themes) {
      const ratio = Math.round(wcagContrast(valueIn(fg, theme), valueIn(bg, theme)) * 100) / 100;
      if (ratio < min) failures.push({ fg, bg, theme, ratio, min });
    }
  return failures;
}
