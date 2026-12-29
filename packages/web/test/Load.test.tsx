import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/preact';
import { Load } from '../src/preact';

const show = (props: { value: string[] | null; error?: string | null; busy?: boolean; onRetry?: () => void }) => (
  <Load what="the levels" onRetry={() => {}} empty={<p>No levels yet.</p>} {...props}>
    {(levels) => <ul>{levels.map((l) => <li key={l}>{l}</li>)}</ul>}
  </Load>
);

describe('Load', () => {
  it('shows only that it loads until there is an answer', () => {
    const { container } = render(show({ value: null }));
    expect(screen.getByRole('status').textContent).toBe('Loading the levels…');
    expect(container.querySelector('.load')!.getAttribute('aria-busy')).toBe('true');
    expect(screen.queryByText('No levels yet.')).toBeNull();
  });

  it('a failure says so with Try again, and not that it loads or is empty', () => {
    render(show({ value: null, error: 'The server did not answer.' }));
    expect(screen.getByRole('alert').textContent).toBe('Could not load the levels.The server did not answer.Try again');
    expect(screen.queryByRole('status')).toBeNull();
    expect(screen.queryByText('No levels yet.')).toBeNull();
  });

  it('keeps what was shown when a later try fails', () => {
    render(show({ value: ['Level 01'], error: 'The server did not answer.' }));
    expect(screen.getByRole('alert').textContent).toContain('Could not refresh the levels. What you see may be old or incomplete.');
    expect(screen.getByRole('listitem').textContent).toBe('Level 01');
  });

  it('an empty list shows what empty says', () => {
    const { container } = render(show({ value: [] }));
    expect(screen.getByText('No levels yet.')).toBeTruthy();
    expect(container.querySelector('ul')).toBeNull();
    expect(container.querySelector('[aria-busy]')).toBeNull();
  });

  it('is busy, with what it shows, while a new answer is on its way', () => {
    const { container } = render(show({ value: ['Level 01'], busy: true }));
    expect(container.querySelector('.load')!.getAttribute('aria-busy')).toBe('true');
    expect(screen.getByRole('listitem')).toBeTruthy();
  });

  it('keeps the focus in place from Try again until the answer is there', () => {
    const onRetry = vi.fn();
    const { container, rerender } = render(show({ value: null, error: 'The server did not answer.', onRetry }));
    const button = screen.getByRole('button', { name: 'Try again' });
    button.focus();
    fireEvent.click(button);
    expect(onRetry).toHaveBeenCalledTimes(1);
    rerender(show({ value: null }));
    expect(document.activeElement).toBe(container.querySelector('.load'));
    rerender(show({ value: ['Level 01'] }));
    expect(document.activeElement).toBe(container.querySelector('.load'));
  });
});
