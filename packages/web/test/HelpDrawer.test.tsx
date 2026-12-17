import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/preact';
import { useState } from 'preact/hooks';
import { Button, Dialog, HelpDrawer } from '../src/preact';

const docsUrl = 'https://docs.example.com/door-ratings#set-ratings';
const text = { does: 'Checks that doors in fire rated walls have a rating.', changes: 'Changes nothing until you press Set ratings.' };

// A tool as an app wires it: the app holds the open state; Help and F1 both open the one drawer.
function Tool() {
  const [help, setHelp] = useState(false);
  return (
    <div>
      <Button variant="subtle" icon="circle-help" aria-label="Help" onClick={() => setHelp(true)} />
      <input aria-label="Prefix" />
      <HelpDrawer open={help} {...text} docsUrl={docsUrl} onOpen={() => setHelp(true)} onClose={() => setHelp(false)} />
    </div>
  );
}
const drawer = () => screen.queryByRole('complementary', { name: 'Help' });

describe('HelpDrawer', () => {
  it('help_button_and_f1_open_the_same_drawer', () => {
    render(<Tool />);
    expect(drawer()).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Help' }));
    const byButton = drawer()!;
    expect(byButton.textContent).toContain(text.does);
    expect(byButton.textContent).toContain(text.changes);
    fireEvent.click(screen.getByRole('button', { name: 'Close help' }));
    expect(drawer()).toBeNull();
    fireEvent.keyDown(screen.getByRole('textbox', { name: 'Prefix' }), { key: 'F1' });
    expect(drawer()!.innerHTML).toBe(byButton.innerHTML);
    expect(screen.getAllByRole('complementary')).toHaveLength(1);
  });

  it('F1 stops the browser opening its own help', () => {
    render(<Tool />);
    expect(fireEvent.keyDown(document.body, { key: 'F1' })).toBe(false);
  });

  it('escape_closes_drawer_not_dialog', async () => {
    const closeDialog = vi.fn();
    render(<Dialog open title="Door ratings" onClose={closeDialog} actions={<Button>Close</Button>}><Tool /></Dialog>);
    const field = screen.getByRole('textbox', { name: 'Prefix' });
    field.focus();
    fireEvent.keyDown(field, { key: 'F1' });
    expect(document.activeElement).toBe(screen.getByRole('heading', { name: 'Help' }));
    fireEvent.keyDown(document.activeElement!, { key: 'Escape' });
    await new Promise((r) => setTimeout(r, 10));
    expect(drawer()).toBeNull();
    expect(document.activeElement).toBe(field);
    expect(screen.getByRole('dialog', { name: 'Door ratings' }).hasAttribute('open')).toBe(true);
    expect(closeDialog).not.toHaveBeenCalled();
  });

  it('closing with the button also returns focus', () => {
    render(<Tool />);
    const help = screen.getByRole('button', { name: 'Help' });
    help.focus();
    fireEvent.click(help);
    fireEvent.click(screen.getByRole('button', { name: 'Close help' }));
    expect(document.activeElement).toBe(help);
  });

  it('drawer_links_to_the_given_docs_url', () => {
    render(<HelpDrawer open {...text} docsUrl={docsUrl} onOpen={() => {}} onClose={() => {}} />);
    const link = screen.getByRole('link');
    expect(link.getAttribute('href')).toBe(docsUrl);
    expect(drawer()!.contains(link)).toBe(true);
  });
});
