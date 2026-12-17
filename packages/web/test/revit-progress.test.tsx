import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/preact';
import type { IMessage } from '@reopecom/web-view-core';

/** A fresh page with WebView2's channel back to the host, then the module loaded as the page loads it. */
async function open() {
  const postMessage = vi.fn();
  Object.assign(window, { chrome: { webview: { postMessage } } });
  vi.resetModules();
  const { RevitProgress } = await import('../src/revit/progress');
  render(<footer><RevitProgress /></footer>);
  return postMessage;
}

/** What the C# half does: WebViewCore runs window.dispatchWebViewEvent in the page. */
const host = (header: string, payload: unknown) => act(() => window.dispatchWebViewEvent({ header, method: 'set', payload } as IMessage));

afterEach(() => { delete (window as { chrome?: unknown }).chrome; });

describe('RevitProgress', () => {
  it('RevitProgress_shows_words_and_bar', async () => {
    await open();
    expect(document.querySelector('footer')!.childElementCount).toBe(0);
    host('$progress', { done: 84, total: 182, label: 'Linking doors' });
    expect(screen.getByRole('status').textContent).toBe('Linking 84 of 182 doors');
    const bar = screen.getByRole('progressbar') as HTMLProgressElement;
    expect([bar.value, bar.max]).toEqual([84, 182]);
    expect(bar.getAttribute('aria-labelledby')).toBe(screen.getByRole('status').id);
    // Malformed progress is ignored, so a newer or broken host cannot blank the footer.
    for (const payload of [{ done: 'x', total: 182 }, { done: 200, total: 182 }, { done: 1.5, total: 2 }, null]) host('$progress', payload);
    expect(screen.getByRole('status').textContent).toBe('Linking 84 of 182 doors');
  });

  it('RevitProgress_cancel_sends_message', async () => {
    const post = await open();
    host('$progress', { done: 1, total: 2, label: 'Linking doors' });
    // Nothing named $cancel goes out on load: a running host would read it as Cancel.
    expect(post.mock.calls.some(([m]) => m.header === '$cancel')).toBe(false);
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(post).toHaveBeenLastCalledWith(expect.objectContaining({ header: '$cancel', method: 'run', payload: {} }));
  });

  it('RevitProgress_end_shows_message_with_role_alert', async () => {
    await open();
    host('$progress', { done: 84, total: 182, label: 'Linking doors' });
    host('$progress-end', { message: 'Stopped: 3 doors could not be linked.', tone: 'danger' });
    expect(screen.getByRole('alert').textContent).toBe('Stopped: 3 doors could not be linked.');
    expect(screen.queryByRole('progressbar')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Cancel' })).toBeNull();
    host('$progress-end', { message: 'Unknown tone.', tone: 'sepia' });
    expect(screen.getByRole('alert').textContent).toBe('Stopped: 3 doors could not be linked.');
    // The next job shows its progress again.
    host('$progress', { done: 1, total: 5, label: 'Linking doors' });
    expect(screen.getByRole('status').textContent).toBe('Linking 1 of 5 doors');
  });
});
