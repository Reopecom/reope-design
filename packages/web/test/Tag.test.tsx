import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/preact';
import { Tag } from '../src/preact';

describe('Tag', () => {
  it('a status tag carries an icon and its words, so colour is never the only cue', () => {
    const icons = new Set<string>();
    for (const status of ['danger', 'warning', 'success', 'info'] as const) {
      const { container } = render(<Tag status={status}>Failed</Tag>);
      const tag = container.querySelector('.tag')!;
      expect(tag.textContent).toBe('Failed');
      expect(tag.classList.contains(status)).toBe(true);
      const icon = tag.querySelector('[data-i]')!;
      expect(icon.getAttribute('aria-hidden')).toBe('true');
      icons.add(icon.getAttribute('data-i')!);
    }
    expect(icons.size).toBe(4);
  });

  it('a plain or neutral tag is words only', () => {
    const { container } = render(<><Tag>Admin</Tag><Tag status="neutral">Self managed</Tag></>);
    expect([...container.querySelectorAll('.tag')].map((t) => [t.className, t.querySelector('[data-i]')])).toEqual([['tag', null], ['tag', null]]);
  });

  it('a removable tag has a close button with a name', () => {
    const remove = vi.fn();
    render(<Tag onRemove={remove} removeLabel="Remove reope.com">reope.com</Tag>);
    fireEvent.click(screen.getByRole('button', { name: 'Remove reope.com' }));
    expect(remove).toHaveBeenCalledOnce();
  });
});
