import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/preact';
import { Menu } from '../src/preact';

const items = (del = () => {}) => [
  { label: 'Rename setup', onSelect: () => {} },
  { label: 'Duplicate setup', onSelect: () => {} },
  { label: 'Delete setup…', onSelect: del, danger: true },
];

describe('Menu', () => {
  it('opens on its button and focuses the first item', () => {
    render(<Menu label="More actions for Room numbers to doors" items={items()} />);
    const button = screen.getByRole('button', { name: 'More actions for Room numbers to doors' });
    expect(button.getAttribute('aria-haspopup')).toBe('menu');
    expect(button.getAttribute('aria-expanded')).toBe('false');
    fireEvent.click(button);
    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(document.activeElement).toBe(screen.getByRole('menuitem', { name: 'Rename setup' }));
  });

  it('Menu_arrow_keys_move', () => {
    render(<Menu label="More actions" items={items()} />);
    fireEvent.click(screen.getByRole('button', { name: 'More actions' }));
    const [first, second, third] = screen.getAllByRole('menuitem');
    fireEvent.keyDown(first, { key: 'ArrowDown' });
    expect(document.activeElement).toBe(second);
    fireEvent.keyDown(second, { key: 'End' });
    expect(document.activeElement).toBe(third);
    fireEvent.keyDown(third, { key: 'ArrowDown' });
    expect(document.activeElement).toBe(first);
    fireEvent.keyDown(first, { key: 'ArrowUp' });
    expect(document.activeElement).toBe(third);
    fireEvent.keyDown(third, { key: 'Home' });
    expect(document.activeElement).toBe(first);
  });

  it('runs an item, closes, and gives focus back to its button', () => {
    const del = vi.fn();
    render(<Menu label="More actions" items={items(del)} />);
    const button = screen.getByRole('button', { name: 'More actions' });
    fireEvent.click(button);
    fireEvent.click(screen.getByRole('menuitem', { name: 'Delete setup…' }));
    expect(del).toHaveBeenCalledOnce();
    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(button);
  });

  it('Escape closes it and gives focus back', () => {
    render(<Menu label="More actions" items={items()} />);
    const button = screen.getByRole('button', { name: 'More actions' });
    fireEvent.click(button);
    fireEvent.keyDown(document.activeElement!, { key: 'Escape' });
    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(button);
  });
});
