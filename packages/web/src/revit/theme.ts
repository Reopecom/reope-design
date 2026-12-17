import { effect, signal, type ReadonlySignal } from '@preact/signals';
import { webViewSignal } from '@reopecom/web-view-core/signals';

export type RevitTheme = 'light' | 'dark';

const parse = (value: unknown): RevitTheme | null => (value === 'light' || value === 'dark' ? value : null);

const theme = signal(parse(new URLSearchParams(location.search).get('theme')));
// The C# half sends {"theme":"light"|"dark"}. Read only: a write here would echo back to the host.
const message = webViewSignal<unknown>('$theme', null);
effect(() => {
  const next = parse((message.value as { theme?: unknown } | null)?.theme);
  if (next) theme.value = next;
});

/** Revit's theme: the `theme` query for the first paint, then each `$theme` message. Null with no host, so the OS theme applies. */
export const revitTheme: ReadonlySignal<RevitTheme | null> = theme;

/** Sets `data-theme` on `root` from Revit's theme, which reope.css reads. Call it before the first render. Returns an unsubscribe. */
export function followRevitTheme(root: HTMLElement = document.documentElement): () => void {
  return effect(() => {
    if (revitTheme.value) root.dataset.theme = revitTheme.value;
  });
}
