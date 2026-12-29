import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/preact';
import { SideNav, type SideNavGroup } from '../src/preact';

const groups: SideNavGroup[] = [
  { items: [{ label: 'Orgs', href: '/orgs' }, { label: 'Usage', href: '/usage' }] },
  { label: 'ToolMaker', items: [{ label: 'Usage', href: '/toolmaker/usage' }] },
  { label: 'Nothing here', items: [] },
];
const toggle = () => screen.getByRole('button');

describe('SideNav', () => {
  it('groups the pages under their headings and marks the open one', () => {
    render(<SideNav label="Admin" groups={groups} current="/toolmaker/usage" />);
    expect(screen.getByRole('navigation', { name: 'Admin' })).toBeTruthy();
    expect(screen.getByRole('list', { name: 'ToolMaker' }).textContent).toBe('Usage');
    expect(screen.queryByText('Nothing here')).toBeNull();
    expect(screen.getAllByRole('link').filter((a) => a.getAttribute('aria-current')).map((a) => a.getAttribute('href'))).toEqual(['/toolmaker/usage']);
  });

  it('the button names the open page with its group, and opens and closes the list', () => {
    render(<SideNav label="Admin" groups={groups} current="/toolmaker/usage" />);
    expect(toggle().textContent).toBe('ToolMaker: Usage');
    expect(toggle().getAttribute('aria-expanded')).toBe('false');
    fireEvent.click(toggle());
    expect(toggle().getAttribute('aria-expanded')).toBe('true');
    fireEvent.keyDown(screen.getAllByRole('link')[0], { key: 'Escape' });
    expect(toggle().getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(toggle());
  });

  it('a click changes page in the app and closes the list; a click for a new tab is left alone', () => {
    const onNavigate = vi.fn();
    render(<SideNav label="Admin" groups={groups} current="/orgs" onNavigate={onNavigate} />);
    fireEvent.click(toggle());
    const link = screen.getAllByRole('link')[1];
    expect(fireEvent.click(link, { ctrlKey: true })).toBe(true);
    expect(onNavigate).not.toHaveBeenCalled();
    expect(fireEvent.click(link)).toBe(false);
    expect(onNavigate).toHaveBeenCalledWith('/usage');
    expect(toggle().getAttribute('aria-expanded')).toBe('false');
  });

  it('one page is not hidden behind a button', () => {
    render(<SideNav label="Org" groups={[{ items: [{ label: 'Members', href: '/members' }] }]} current="/members" />);
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.getByRole('link', { name: 'Members' })).toBeTruthy();
  });
});
