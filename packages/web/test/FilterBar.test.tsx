import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/preact';
import { Button, FilterBar, Segmented, Select } from '../src/preact';

const bar = (apply = vi.fn(), clear = vi.fn()) => render(
  <FilterBar onApply={apply} onClear={clear} applyLabel="Show" presets={<Segmented label="Period" options={[{ value: 'all', label: 'All time' }]} value={null} onChange={() => {}} />}
    actions={<Button icon="download">Export JSON</Button>}>
    <Select label="Org"><option value="">Any org</option><option value="r">Reope</option></Select>
    <Select label="Level"><option value="">Any level</option><option>Error</option></Select>
  </FilterBar>,
);

describe('FilterBar', () => {
  it('holds its presets, then ordinary fields, then Apply and Clear, then its actions', () => {
    bar();
    const form = screen.getByRole('form', { name: 'Filters' });
    expect(within(form).getAllByRole('combobox').map((s) => s.id && document.querySelector(`label[for="${s.id}"]`)!.textContent)).toEqual(['Org', 'Level']);
    expect(within(form).getAllByRole('button').map((b) => b.textContent)).toEqual(['All time', 'Show', 'Clear', 'Export JSON']);
    expect(screen.getByRole('group', { name: 'Period' }).compareDocumentPosition(screen.getByLabelText('Org'))).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(screen.getByRole('button', { name: 'Show' }).getAttribute('type')).toBe('submit');
  });

  it('Apply and Enter in a field apply the filters once, and Clear clears them', () => {
    const apply = vi.fn(), clear = vi.fn();
    bar(apply, clear);
    fireEvent.click(screen.getByRole('button', { name: 'Show' }));
    fireEvent.submit(screen.getByRole('form', { name: 'Filters' }));
    expect(apply).toHaveBeenCalledTimes(2);
    fireEvent.click(screen.getByRole('button', { name: 'Clear' }));
    expect(clear).toHaveBeenCalledOnce();
    expect(apply).toHaveBeenCalledTimes(2);
  });
});
