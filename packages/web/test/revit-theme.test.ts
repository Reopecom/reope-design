import { afterEach, describe, expect, it, vi } from 'vitest';
import type { IMessage } from '@reopecom/web-view-core';

const root = document.documentElement;

/** A fresh page: the URL the host navigated to, then the module loaded as the page loads it. */
async function open(search = '') {
  history.replaceState(null, '', '/' + search);
  vi.resetModules();
  return import('../src/revit/theme');
}

/** What the C# half does: WebViewCore runs window.dispatchWebViewEvent in the page. */
const host = (payload: unknown) => window.dispatchWebViewEvent({ header: '$theme', method: 'set', payload } as IMessage);

afterEach(() => root.removeAttribute('data-theme'));

describe('followRevitTheme', () => {
  it('reads_query_on_start', async () => {
    const { followRevitTheme, revitTheme } = await open('?theme=dark');
    followRevitTheme();
    expect(root.dataset.theme).toBe('dark');
    expect(revitTheme.value).toBe('dark');
  });

  it('applies_theme_message', async () => {
    const { followRevitTheme } = await open('?theme=light');
    const stop = followRevitTheme();
    host({ theme: 'dark' });
    expect(root.dataset.theme).toBe('dark');
    stop();
    host({ theme: 'light' });
    expect(root.dataset.theme).toBe('dark');
  });

  it('ignores_unknown_fields', async () => {
    const { followRevitTheme } = await open('?theme=light');
    followRevitTheme();
    host({ theme: 'dark', accent: 'teal' });
    expect(root.dataset.theme).toBe('dark');
    // Values it does not know are ignored too, so a newer host cannot break the page.
    for (const payload of [{ theme: 'sepia' }, {}, null, 'light'] as const) host(payload);
    window.dispatchWebViewEvent({ header: '$accent', method: 'set', payload: 'teal' } as IMessage);
    expect(root.dataset.theme).toBe('dark');
  });

  it('no_backend_falls_back_to_os', async () => {
    const { followRevitTheme, revitTheme } = await open('?theme=sepia');
    followRevitTheme();
    expect(root.hasAttribute('data-theme')).toBe(false);
    expect(revitTheme.value).toBeNull();
  });
});
