import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/preact';
import { Segmented } from '../src/preact';

const options = [{ value: '7d', label: 'Last 7 days' }, { value: '30d', label: 'Last 30 days' }, { value: 'all', label: 'All time' }];
const pressed = () => within(screen.getByRole('group', { name: 'Period' })).getAllByRole('button').map((b) => b.getAttribute('aria-pressed'));

describe('Segmented', () => {
  it('is a named group of buttons, with the chosen one pressed', () => {
    render(<Segmented label="Period" options={options} value="30d" onChange={() => {}} />);
    expect(pressed()).toEqual(['false', 'true', 'false']);
  });

  it('null leaves every button unpressed', () => {
    render(<Segmented label="Period" options={options} value={null} onChange={() => {}} />);
    expect(pressed()).toEqual(['false', 'false', 'false']);
  });

  it('a click reports the value, and does not submit the form around it', () => {
    const change = vi.fn(), submit = vi.fn((e: Event) => e.preventDefault());
    render(<form onSubmit={submit}><Segmented label="Period" options={options} value={null} onChange={change} /></form>);
    fireEvent.click(screen.getByRole('button', { name: 'Last 7 days' }));
    expect(change).toHaveBeenCalledExactlyOnceWith('7d');
    expect(submit).not.toHaveBeenCalled();
  });

  it('disabled turns every button off and keeps the choice', () => {
    render(<Segmented label="Period" options={options} value="all" disabled onChange={() => {}} />);
    expect(screen.getAllByRole('button').every((b) => (b as HTMLButtonElement).disabled)).toBe(true);
    expect(pressed()).toEqual(['false', 'false', 'true']);
  });
});
