import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/preact';
import { useState } from 'preact/hooks';
import { Button, Confirm, Dialog } from '../src/preact';

function DeleteSetup({ onConfirm = () => {} }: { onConfirm?: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Delete setup…</Button>
      <Confirm open={open} title="Delete the setup “Room numbers to doors”?" text="Its 2 tasks stop running. You can't undo this."
        action="Delete setup" onConfirm={() => { setOpen(false); onConfirm(); }} onCancel={() => setOpen(false)} />
    </>
  );
}

describe('Dialog and Confirm', () => {
  it('Dialog is a modal native dialog named by its title', () => {
    render(<Dialog open title="Export sheets" onClose={() => {}} actions={<Button>Close</Button>}><p>42 sheets</p></Dialog>);
    const d = screen.getByRole('dialog', { name: 'Export sheets' });
    expect(d.tagName).toBe('DIALOG');
    expect(d.hasAttribute('open')).toBe(true);
    expect(d.getAttribute('aria-describedby') && document.getElementById(d.getAttribute('aria-describedby')!)!.textContent).toBe('42 sheets');
  });

  it('Confirm_focuses_cancel', () => {
    render(<DeleteSetup />);
    fireEvent.click(screen.getByRole('button', { name: 'Delete setup…' }));
    const d = screen.getByRole('alertdialog', { name: 'Delete the setup “Room numbers to doors”?' });
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Cancel' }));
    expect(d.querySelector('button.danger')!.textContent).toBe('Delete setup');
  });

  it('escape_cancels_and_restores_focus', async () => {
    const del = vi.fn();
    render(<DeleteSetup onConfirm={del} />);
    const opener = screen.getByRole('button', { name: 'Delete setup…' });
    opener.focus();
    fireEvent.click(opener);
    fireEvent.keyDown(document.activeElement!, { key: 'Escape' });
    await waitFor(() => expect(document.activeElement).toBe(opener));
    expect(screen.queryByRole('alertdialog')).toBeNull();
    expect(del).not.toHaveBeenCalled();
  });

  it('the danger button runs the action', () => {
    const del = vi.fn();
    render(<DeleteSetup onConfirm={del} />);
    fireEvent.click(screen.getByRole('button', { name: 'Delete setup…' }));
    fireEvent.click(screen.getByRole('button', { name: 'Delete setup' }));
    expect(del).toHaveBeenCalledOnce();
  });

  it('unmounting an open dialog does not report a close', async () => {
    const onClose = vi.fn();
    const view = render(<Dialog open title="Export sheets" onClose={onClose} actions={<Button>Close</Button>}>42 sheets</Dialog>);
    view.unmount();
    await new Promise((r) => setTimeout(r, 10));
    expect(onClose).not.toHaveBeenCalled();
  });
});
