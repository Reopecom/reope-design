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

  it('a Confirm body can be markup, and still describes the question', () => {
    render(<Confirm open title="Remove the domain?" action="Remove domain" onConfirm={() => {}} onCancel={() => {}}>
      <p>Members who sign in with <b>example.com</b> lose access.</p><p>You can't undo this.</p>
    </Confirm>);
    const d = screen.getByRole('alertdialog', { name: 'Remove the domain?' });
    const body = document.getElementById(d.getAttribute('aria-describedby')!)!;
    expect(body.querySelectorAll('p')).toHaveLength(2);
    expect(body.querySelector('b')!.textContent).toBe('example.com');
    expect(screen.getByRole('button', { name: 'Remove domain' })).toBeTruthy();
  });

  it('a Confirm that saves or adds has a primary button, and Cancel still has focus', () => {
    render(<Confirm open title="Add 500 € of credit?" text="It can't be removed." tone="primary" action="Add credit" onConfirm={() => {}} onCancel={() => {}} />);
    expect(screen.getByRole('button', { name: 'Add credit' }).className).toBe('primary');
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Cancel' }));
  });

  it('a Dialog without actions has no empty button row', () => {
    render(<Dialog open title="Org saved" onClose={() => {}}><p>Saved.</p></Dialog>);
    expect(screen.getByRole('dialog', { name: 'Org saved' }).querySelector('.actions')).toBeNull();
  });
});
