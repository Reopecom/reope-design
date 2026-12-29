import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/preact';
import { useState } from 'preact/hooks';
import { Button, Checkbox, Field, FilterBar, Select } from '../src/preact';

const options = [{ value: '7d', label: 'Last 7 days' }, { value: 'all', label: 'All time' }];
const names = () => within(screen.getByRole('form', { name: 'Filters' })).getAllByRole('button').map((b) => b.textContent);
const pressed = () => screen.queryAllByRole('button', { pressed: true }).map((b) => b.textContent);
const press = (name: string) => fireEvent.click(screen.getByRole('button', { name }));

function Bar({ start = '7d', fields = true, disabled = false, apply = vi.fn(), clear = vi.fn() }: { start?: string | null; fields?: boolean; disabled?: boolean; apply?: () => void; clear?: () => void }) {
  const [period, setPeriod] = useState<string | null>(start);
  return (
    <FilterBar onApply={apply} onClear={clear} applyLabel="Show" period={{ options, value: period, onChange: setPeriod, disabled }}
      dates={<Field label="From"><input type="date" onInput={() => setPeriod(null)} /></Field>} actions={<Button icon="download">Export JSON</Button>}>
      {fields && <Select label="Org"><option value="">Any org</option></Select>}
    </FilterBar>
  );
}

describe('FilterBar', () => {
  it('holds its periods and actions, then ordinary fields, then Apply and Clear', () => {
    render(<Bar />);
    expect(names()).toEqual(['Last 7 days', 'All time', 'Custom', 'Export JSON', 'Show', 'Clear']);
    expect(screen.getByRole('group', { name: 'Period' }).compareDocumentPosition(screen.getByLabelText('Org'))).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(screen.getByRole('button', { name: 'Show' }).getAttribute('type')).toBe('submit');
  });

  it('Apply and Enter in a field apply the filters once, and Clear clears them', () => {
    const apply = vi.fn(), clear = vi.fn();
    render(<Bar apply={apply} clear={clear} />);
    press('Show');
    fireEvent.submit(screen.getByRole('form', { name: 'Filters' }));
    expect(apply).toHaveBeenCalledTimes(2);
    press('Clear');
    expect(clear).toHaveBeenCalledOnce();
    expect(apply).toHaveBeenCalledTimes(2);
  });

  it('shows the dates only under Custom, and a named period or Clear puts them away', () => {
    render(<Bar />);
    expect(pressed()).toEqual(['Last 7 days']);
    expect(screen.queryByLabelText('From')).toBeNull();

    press('Custom');
    expect(pressed()).toEqual(['Custom']);
    fireEvent.input(screen.getByLabelText('From'), { target: { value: '2026-12-01' } });
    expect(pressed()).toEqual(['Custom']);

    press('Last 7 days');
    expect(pressed()).toEqual(['Last 7 days']);
    expect(screen.queryByLabelText('From')).toBeNull();

    press('Custom');
    press('Clear');
    expect(screen.queryByLabelText('From')).toBeNull();
  });

  it('opens on Custom when the dates are nobody\'s named period', () => {
    render(<Bar start={null} />);
    expect(pressed()).toEqual(['Custom']);
    expect(screen.getByLabelText('From')).toBeTruthy();
  });

  it('needs no Apply while there is nothing to fill in', () => {
    render(<Bar fields={false} />);
    expect(names()).toEqual(['Last 7 days', 'All time', 'Custom', 'Export JSON']);
    press('Custom');
    expect(names()).toEqual(['Last 7 days', 'All time', 'Custom', 'Export JSON', 'Show', 'Clear']);
  });

  it('puts Group by after the fields in the same panel, and a bar with only periods has no panel', () => {
    const { container, rerender } = render(<FilterBar onApply={() => {}} onClear={() => {}} groupBy={<Checkbox label="App" />}><Select label="Org"><option value="">Any org</option></Select></FilterBar>);
    const group = screen.getByRole('group', { name: 'Group by' });
    expect(within(group).getByLabelText('App')).toBeTruthy();
    expect(group.parentElement!.contains(screen.getByLabelText('Org'))).toBe(true);
    rerender(<FilterBar onApply={() => {}} onClear={() => {}} period={{ options, value: '7d', onChange: () => {} }} />);
    expect(container.querySelector('.filter-panel')).toBeNull();
  });

  it('Custom loads nothing, so it stays on while a period loads', () => {
    render(<Bar disabled />);
    expect(screen.getByRole('button', { name: 'All time' })).toHaveProperty('disabled', true);
    expect(screen.getByRole('button', { name: 'Custom' })).toHaveProperty('disabled', false);
  });
});
