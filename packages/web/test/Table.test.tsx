import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/preact';
import { Table } from '../src/preact';

type Door = { mark: string; level: string; rating: string };
const doors: Door[] = [
  { mark: 'D-104', level: 'Level 01', rating: 'None' },
  { mark: 'D-203', level: 'Level 02, plant room mezzanine', rating: 'None' },
  { mark: 'D-221', level: 'Level 02', rating: 'EI 30' },
];
const columns = [
  { header: 'Mark', cell: (d: Door) => d.mark },
  { header: 'Level', cell: (d: Door) => d.level, clip: true },
  { header: 'Door', cell: (d: Door) => d.rating, num: true },
];

describe('Table', () => {
  it('shows headers and rows', () => {
    render(<Table rows={doors} columns={columns} rowId={(d) => d.mark} />);
    expect(screen.getAllByRole('columnheader').map((h) => h.textContent)).toEqual(['Mark', 'Level', 'Door']);
    expect(screen.getAllByRole('row')).toHaveLength(4);
    expect(screen.getByText('Level 02, plant room mezzanine').className).toBe('clip');
    expect(screen.queryByRole('checkbox')).toBeNull();
  });

  it('Table_counts_selection', () => {
    render(<Table rows={doors} columns={columns} rowId={(d) => d.mark} selectable />);
    expect(screen.getByRole('status').textContent).toBe('0 selected');
    fireEvent.click(screen.getByRole('checkbox', { name: 'Select D-104' }));
    fireEvent.click(screen.getByRole('checkbox', { name: 'Select D-221' }));
    expect(screen.getByRole('status').textContent).toBe('2 selected');
    const row = screen.getByRole('checkbox', { name: 'Select D-104' }).closest('tr')!;
    expect(row.className).toBe('selected');
  });

  it('the header check box selects every row and then none', () => {
    const seen: string[][] = [];
    render(<Table rows={doors} columns={columns} rowId={(d) => d.mark} selectable onSelect={(s) => seen.push([...s])} />);
    const all = screen.getByRole('checkbox', { name: 'Select all 3 rows' });
    fireEvent.click(all);
    expect(screen.getByRole('status').textContent).toBe('3 selected');
    fireEvent.click(all);
    expect(screen.getByRole('status').textContent).toBe('0 selected');
    expect(seen).toEqual([['D-104', 'D-203', 'D-221'], []]);
  });

  it('a controlled selection shows what the app passes in', () => {
    render(<Table rows={doors} columns={columns} rowId={(d) => d.mark} selectable selected={new Set(['D-203'])} onSelect={() => {}} />);
    expect(within(screen.getByRole('checkbox', { name: 'Select D-203' }).closest('tr')!).getByRole('checkbox')).toHaveProperty('checked', true);
    expect(screen.getByRole('status').textContent).toBe('1 selected');
  });

  it('a sortable header is a button that asks to sort, and states the sort', () => {
    const sorted: string[] = [];
    const cols = [{ ...columns[0], sortable: true }, { ...columns[1], key: 'level', sortable: true }, columns[2]];
    render(<Table rows={doors} columns={cols} rowId={(d) => d.mark} sort={{ key: 'level', dir: 'desc' }} onSort={(k) => sorted.push(k)} />);
    const [mark, level, door] = screen.getAllByRole('columnheader');
    expect(level.getAttribute('aria-sort')).toBe('descending');
    expect(mark.getAttribute('aria-sort')).toBeNull();
    expect(within(level).getByRole('button', { name: 'Level' }).querySelector('[data-i]')!.getAttribute('data-i')).toBe('chevron-down');
    expect(within(mark).getByRole('button', { name: 'Mark' }).querySelector('[data-i]')!.getAttribute('data-i')).toBe('chevrons-up-down');
    expect(within(door).queryByRole('button')).toBeNull();
    fireEvent.click(within(mark).getByRole('button'));
    fireEvent.click(within(level).getByRole('button'));
    expect(sorted).toEqual(['Mark', 'level']);
  });

  it('an ascending sort shows the up chevron', () => {
    render(<Table rows={doors} columns={[{ ...columns[0], sortable: true }]} rowId={(d) => d.mark} sort={{ key: 'Mark', dir: 'asc' }} onSort={() => {}} />);
    const th = screen.getByRole('columnheader');
    expect(th.getAttribute('aria-sort')).toBe('ascending');
    expect(th.querySelector('[data-i]')!.getAttribute('data-i')).toBe('chevron-up');
  });
});
