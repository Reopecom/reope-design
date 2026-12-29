import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/preact';
import { useState } from 'preact/hooks';
import { SaveBar, Undo } from '../src/preact';

const button = (name: string) => screen.getByRole('button', { name }) as HTMLButtonElement;

describe('SaveBar', () => {
  it('counts what waits, saves and discards', () => {
    const save = vi.fn(), discard = vi.fn();
    const { rerender } = render(<SaveBar count={1} onSave={save} onDiscard={discard} />);
    expect(screen.getByRole('status').textContent).toBe('1 unsaved change');
    fireEvent.click(button('Save'));
    fireEvent.click(button('Discard'));
    expect([save, discard].map((f) => f.mock.calls.length)).toEqual([1, 1]);
    rerender(<SaveBar count={3} onSave={save} />);
    expect(screen.getByRole('status').textContent).toBe('3 unsaved changes');
    expect(screen.queryByRole('button', { name: 'Discard' })).toBeNull();
  });

  it('says why it cannot save, and does not', () => {
    const save = vi.fn();
    render(<SaveBar blocked="Every document needs a description" action="Save setup" onSave={save} />);
    expect(screen.getByRole('status').textContent).toContain('Every document needs a description');
    expect(button('Save setup').disabled).toBe(true);
  });
});

describe('Undo', () => {
  function Members({ onUndo = () => {} }: { onUndo?: () => void }) {
    const [gone, setGone] = useState(false);
    return (
      <>
        {!gone && <button onClick={() => setGone(true)}>Remove Ada</button>}
        <button>Other</button>
        {gone && <Undo onUndo={onUndo} onClose={() => setGone(false)}>Removed Ada from Structural.</Undo>}
      </>
    );
  }

  it('says what was done and takes it back', () => {
    const undo = vi.fn();
    render(<Members onUndo={undo} />);
    fireEvent.click(button('Remove Ada'));
    expect(screen.getByRole('status').textContent).toBe('Removed Ada from Structural.');
    fireEvent.click(button('Undo'));
    expect(undo).toHaveBeenCalledOnce();
    fireEvent.click(button('Close'));
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('takes focus only when the button that did it is gone', () => {
    const view = render(<Members />);
    button('Remove Ada').focus();
    fireEvent.click(button('Remove Ada'));
    expect(document.activeElement).toBe(button('Undo'));
    view.unmount();
    render(<Members />);
    button('Other').focus();
    fireEvent.click(button('Remove Ada'));
    expect(document.activeElement).toBe(button('Other'));
  });
});
