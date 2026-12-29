import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/preact';
import { Table, type Column } from '../src/preact';
import { fitColumns } from '../src/preact/Table';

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

describe('fitColumns', () => {
  const col = (header: string, width?: number, narrow?: 'hide' | 'below'): Column<Door> => ({ header, width, narrow, cell: () => '' });
  // 100 + 80 + 90 + 60 px and 128 px for the message, which has no width.
  const log = [col('Time', 100), col('Level', 80), col('Org', 90, 'hide'), col('User', 60, 'hide'), col('Message', undefined, 'below')];
  const at = (room: number, extra = 0) => { const f = fitColumns(log, room, extra); return `${f.inline.map((c) => c.header)}|${f.under.map((c) => c.header)}`; };

  it('keeps every column while there is room', () => expect(at(458)).toBe('Time,Level,Org,User,Message|'));
  it('drops hide columns one by one, the last first', () => {
    expect(at(457)).toBe('Time,Level,Org,Message|');
    expect(at(397)).toBe('Time,Level,Message|');
  });
  it('then moves the below columns to a second line, and the check box column counts', () => {
    expect(at(307)).toBe('Time,Level|Message');
    expect(at(308, 36)).toBe('Time,Level|Message');
  });
  it('a column that needs more room says so', () => {
    const mail = [{ ...col('Email'), min: 240 }, col('Role', 120, 'below')];
    expect(fitColumns(mail, 360, 0).under).toEqual([]);
    expect(fitColumns(mail, 359, 0)).toMatchObject({ inline: [mail[0]], under: [mail[1]] });
  });
  it('leaves a table with no narrow columns to scroll', () => expect(fitColumns([col('A', 200), col('B')], 100, 0)).toMatchObject({ under: [], min: 328 }));
});

it('names each value under the row when there are several', () => {
  const room = vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(200);
  render(<Table rows={doors} rowId={(d) => d.mark} columns={[columns[0], { ...columns[1], narrow: 'below' }, { header: 'Note', cell: () => '', narrow: 'below' }]} />);
  const [mark, level, note] = screen.getAllByRole('cell');
  expect(mark.textContent).toBe(doors[0].mark);
  expect(level.textContent).toMatch(/^Level./);
  expect(note.textContent).toBe('');
  room.mockRestore();
});

it('shows every column where nothing is laid out, as in a hidden tab or a test', () => {
  render(<Table rows={doors} columns={[columns[0], { ...columns[1], narrow: 'hide' }]} rowId={(d) => d.mark} />);
  expect(screen.getAllByRole('columnheader').map((h) => h.textContent)).toEqual(['Mark', 'Level']);
});

describe('Table rows that open', () => {
  afterEach(() => vi.restoreAllMocks());
  const row = (text: string) => screen.getByText(text).closest('tr')!;

  it('a click anywhere in the row opens it once, and the first cell is a button for the keyboard', () => {
    const opened: string[] = [];
    render(<Table rows={doors} columns={columns} rowId={(d) => d.mark} current="D-203" onOpen={(d) => opened.push(d.mark)} />);
    fireEvent.click(screen.getByText('EI 30'));
    fireEvent.click(screen.getByRole('button', { name: 'D-104' }));
    expect(opened).toEqual(['D-221', 'D-104']);
    expect(row('D-203').getAttribute('aria-current')).toBe('true');
    expect(row('D-104').getAttribute('aria-current')).toBeNull();
    expect(screen.getByRole('button', { name: 'D-104' }).getAttribute('aria-expanded')).toBeNull();
  });

  it("a row's own controls and check box do not open it", () => {
    const opened: string[] = [];
    const cols = [...columns, { header: 'Role', cell: () => <select><option>member</option></select> }];
    render(<Table rows={doors.slice(0, 1)} columns={cols} rowId={(d) => d.mark} selectable onOpen={(d) => opened.push(d.mark)} />);
    fireEvent.click(screen.getByRole('combobox'));
    fireEvent.click(screen.getByRole('checkbox', { name: 'Select D-104' }));
    expect(opened).toEqual([]);
  });

  it('with href the first cell is a link: a plain click stays in the app, a modified one is the browser\'s', () => {
    const opened: string[] = [];
    render(<Table rows={doors} columns={columns} rowId={(d) => d.mark} href={(d) => (d.mark === 'D-221' ? undefined : `#${d.mark}`)} onOpen={(d) => opened.push(d.mark)} />);
    const link = screen.getByRole('link', { name: 'D-104' });
    expect(link.getAttribute('href')).toBe('#D-104');
    expect(fireEvent.click(link)).toBe(false);
    expect(fireEvent.click(link, { ctrlKey: true })).toBe(true);
    fireEvent.click(screen.getByText('EI 30'));
    expect(opened).toEqual(['D-104']);
    expect(screen.queryByRole('link', { name: 'D-221' })).toBeNull();
  });

  it('gives the first column room for the chevron, only when its rows unfold', () => {
    const sized = columns.map((c, i) => (i === 0 ? { ...c, width: 100 } : c));
    const first = (el: Element) => el.querySelector<HTMLElement>('col')!.style.width;
    expect(first(render(<Table rows={doors} columns={sized} rowId={(d) => d.mark} onOpen={() => {}} />).container)).toBe('100px');
    expect(first(render(<Table rows={doors} columns={sized} rowId={(d) => d.mark} onOpen={() => {}} detail={() => null} />).container)).toBe('118px');
  });

  it('a row unfolds its detail below it, over every column', () => {
    render(<Table rows={doors} columns={columns} rowId={(d) => d.mark} selectable onOpen={() => {}} detail={(d) => d.mark === 'D-203' && <p>Mezzanine door</p>} />);
    expect(screen.getByRole('button', { name: 'D-203' }).getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByRole('button', { name: 'D-104' }).getAttribute('aria-expanded')).toBe('false');
    expect(row('D-203').nextElementSibling!.textContent).toBe('Mezzanine door');
    expect(screen.getByText('Mezzanine door').closest('td')!.colSpan).toBe(4);
  });
});

describe('Table selection', () => {
  it('names a row by its label, leaves out rows that cannot be selected, and keeps picks that are filtered out', () => {
    let picks = new Set(['gone']);
    render(<Table rows={doors} columns={columns} rowId={(d) => d.mark} rowLabel={(d) => `door ${d.mark}`} selectable={(d) => d.mark !== 'D-203'} count={false} selected={picks} onSelect={(s) => { picks = s; }} />);
    expect(screen.queryByRole('status')).toBeNull();
    expect(screen.queryByRole('checkbox', { name: 'Select door D-203' })).toBeNull();
    fireEvent.click(screen.getByRole('checkbox', { name: 'Select all 2 rows' }));
    expect([...picks]).toEqual(['gone', 'D-104', 'D-221']);
  });
});

describe('Table headers and cut text', () => {
  it('a hidden header still names its column, and cut text has its whole value in the title', () => {
    render(<Table rows={doors} columns={[...columns, { header: 'Actions', hideHeader: true, cell: () => 'x' }]} rowId={(d) => d.mark} />);
    expect(screen.getByRole('columnheader', { name: 'Actions' }).firstElementChild!.className).toBe('sr-only');
    expect(screen.getByText('Level 02, plant room mezzanine').title).toBe('Level 02, plant room mezzanine');
  });

  describe('the add row', () => {
    const add = { label: 'Add door', onAdd: vi.fn() };
    const cols: Column<Door>[] = [
      { ...columns[0], width: 100, add: (form) => <input form={form} aria-label="Mark" /> },
      { ...columns[1], width: 100, narrow: 'hide', add: (form) => <input form={form} aria-label="Level" /> },
      { header: 'Actions', hideHeader: true, width: 48, cell: () => null },
    ];

    it('asks to add on submit, and goes back to the first field', () => {
      render(<Table rows={doors} rowId={(d) => d.mark} columns={cols} add={add} />);
      const first = screen.getAllByRole('row')[1], button = within(first).getByRole('button', { name: 'Add door' });
      expect(button.closest('td')).toBe(first.lastElementChild);
      fireEvent.click(button);
      expect(add.onAdd).toHaveBeenCalledOnce();
      expect(document.activeElement).toBe(screen.getByRole('textbox', { name: 'Mark' }));
    });

    it('keeps every field where there is little room, and shows its note', () => {
      const room = vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(160);
      const table = (more: object) => <Table rows={doors} rowId={(d) => d.mark} columns={cols} {...more} />;
      const { rerender } = render(table({ add: { ...add, note: 'Would be on the roof' } }));
      expect(screen.getByRole('textbox', { name: 'Level' }).closest('td')!.className).toBe('under');
      expect(screen.getByText('Would be on the roof')).toBeTruthy();
      rerender(table({}));
      expect(screen.queryByRole('columnheader', { name: 'Level' })).toBeNull();
      room.mockRestore();
    });

    it('stays when there are no rows, which the table says', () => {
      render(<Table rows={[]} rowId={(d: Door) => d.mark} columns={cols} add={{ ...add, disabled: true }} empty="No doors yet." />);
      expect(screen.getByRole('button', { name: 'Add door' })).toHaveProperty('disabled', true);
      expect(screen.getByText('No doors yet.')).toBeTruthy();
    });
  });
});
