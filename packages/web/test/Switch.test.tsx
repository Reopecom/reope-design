import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/preact';
import { Switch } from '../src/preact';

describe('Switch', () => {
  it('is a switch named by its label, and reports the new state', () => {
    const change = vi.fn();
    render(<Switch label="Self managed" checked={false} onChange={change} />);
    const sw = screen.getByRole('switch', { name: 'Self managed' }) as HTMLInputElement;
    expect(sw.checked).toBe(false);
    fireEvent.click(sw);
    expect(change).toHaveBeenCalledWith(true);
  });

  it('shows the state the app passes in', () => {
    render(<Switch label="Self managed" checked onChange={() => {}} />);
    expect((screen.getByRole('switch', { name: 'Self managed' }) as HTMLInputElement).checked).toBe(true);
  });

  // jsdom still toggles a disabled box on a synthetic click; the browser does not, so check what a reader is told.
  it('a disabled switch says so', () => {
    render(<Switch label="Self managed" checked={false} disabled onChange={() => {}} />);
    expect(screen.getByRole('switch', { name: 'Self managed' })).toHaveProperty('disabled', true);
  });
});
