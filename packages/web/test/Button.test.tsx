import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/preact';
import { Button } from '../src/preact';

describe('Button', () => {
  it('names its action and runs it on click', () => {
    const run = vi.fn();
    render(<Button variant="primary" onClick={run}>Export 42 sheets</Button>);
    const b = screen.getByRole('button', { name: 'Export 42 sheets' });
    expect(b.className).toBe('primary');
    expect(b.getAttribute('type')).toBe('button');
    fireEvent.click(b);
    expect(run).toHaveBeenCalledOnce();
  });

  it('Button_busy_is_disabled_and_announced', () => {
    render(<Button busy>Exporting</Button>);
    const b = screen.getByRole('button', { name: 'Exporting' });
    expect(b).toHaveProperty('disabled', true);
    expect(b.getAttribute('aria-busy')).toBe('true');
  });

  it('an icon-only button is square and keeps its label', () => {
    render(<Button variant="subtle" icon="settings" aria-label="Settings" />);
    const b = screen.getByRole('button', { name: 'Settings' });
    expect(b.className).toBe('subtle icon');
    expect(b.querySelector('.i[data-i="settings"][aria-hidden="true"]')).not.toBeNull();
  });
});
