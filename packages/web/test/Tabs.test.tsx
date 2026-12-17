import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/preact';
import { Tabs } from '../src/preact';

const tabs = [
  { id: 'elements', label: 'Elements', panel: <p>Copy from rooms to doors.</p> },
  { id: 'parameters', label: 'Parameters', panel: <p>4 parameters.</p> },
  { id: 'tasks', label: 'Tasks', panel: <p>No tasks yet.</p> },
];

describe('Tabs', () => {
  it('shows the first tab, with one tab stop', () => {
    render(<Tabs label="Setup" tabs={tabs} />);
    expect(screen.getByRole('tablist', { name: 'Setup' })).toBeTruthy();
    const [first, second] = screen.getAllByRole('tab');
    expect(first.getAttribute('aria-selected')).toBe('true');
    expect(first.tabIndex).toBe(0);
    expect(second.tabIndex).toBe(-1);
    expect(screen.getByRole('tabpanel', { name: 'Elements' }).textContent).toBe('Copy from rooms to doors.');
  });

  it('arrow keys move and select, and wrap', () => {
    render(<Tabs label="Setup" tabs={tabs} />);
    const [first, , third] = screen.getAllByRole('tab');
    fireEvent.keyDown(first, { key: 'ArrowLeft' });
    expect(document.activeElement).toBe(third);
    expect(third.getAttribute('aria-selected')).toBe('true');
    expect(screen.getByRole('tabpanel', { name: 'Tasks' }).textContent).toBe('No tasks yet.');
    fireEvent.keyDown(third, { key: 'ArrowRight' });
    expect(document.activeElement).toBe(first);
  });

  it('a click selects a tab', () => {
    render(<Tabs label="Setup" tabs={tabs} />);
    fireEvent.click(screen.getByRole('tab', { name: 'Parameters' }));
    expect(screen.getByRole('tabpanel', { name: 'Parameters' }).textContent).toBe('4 parameters.');
  });
});
