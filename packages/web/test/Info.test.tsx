import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/preact';
import { Info } from '../src/preact';

beforeEach(() => { vi.useFakeTimers(); });
afterEach(() => { vi.useRealTimers(); });
const shown = () => screen.getByText('Who can sign in.').hasAttribute('data-popover-open');
const wait = () => act(() => { vi.advanceTimersByTime(200); });

function show() {
  const outer = vi.fn();
  render(<div onKeyDown={outer}><Info about="Members">Who can sign in.</Info></div>);
  return { outer, button: screen.getByRole('button', { name: 'About Members' }) };
}

it('is a button named by what it is about and described by the text', () => {
  const { button } = show();
  expect(document.getElementById(button.getAttribute('aria-describedby')!)!.textContent).toBe('Who can sign in.');
  expect(shown()).toBe(false);
});

it('shows on focus, and Escape closes it and nothing round it', () => {
  const { outer, button } = show();
  fireEvent.focusIn(button);
  expect(shown()).toBe(true);
  fireEvent.keyDown(button, { key: 'Escape' });
  expect(shown()).toBe(false);
  expect(outer).not.toHaveBeenCalled();
  fireEvent.keyDown(button, { key: 'Escape' });
  expect(outer).toHaveBeenCalledOnce();
});

it('shows on hover, stays while the pointer crosses to the text, and closes when it leaves', () => {
  const { button } = show();
  const box = button.parentElement!;
  fireEvent.mouseEnter(box);
  fireEvent.mouseLeave(box);
  fireEvent.mouseEnter(box);
  wait();
  expect(shown()).toBe(true);
  fireEvent.mouseLeave(box);
  wait();
  expect(shown()).toBe(false);
});

it('closes when focus moves on, and a tap opens it', () => {
  const { button } = show();
  fireEvent.click(button);
  expect(shown()).toBe(true);
  fireEvent.focusOut(button);
  expect(shown()).toBe(false);
});
