import { Fragment, type ComponentChildren } from 'preact';
import { useId, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { Button, Icon } from './Button';

export type Column<T> = {
  header: string;
  cell(row: T): ComponentChildren;
  num?: boolean;
  /** One line, cut with an ellipsis. Text gets its whole value as the title. */
  clip?: boolean;
  /** Names the column in `sort` and `onSort`; it defaults to the header. */
  key?: string;
  sortable?: boolean;
  /** px. Columns without a width share what is left. */
  width?: number;
  /** px. The least a column without a width can do with: 128 when left out. */
  min?: number;
  /** When the columns do not fit: `hide` columns go one by one, the last first; then every `below` column moves to a line of
   *  its own under the row. What a hidden column says must be in the detail or the open item. */
  narrow?: 'hide' | 'below';
  /** The header is for screen readers only, as over a column of row menus. */
  hideHeader?: boolean;
  /** What the add row has in this column: a field, with `form` as its form attribute, or a value that follows what is typed.
   *  A `hide` column with one moves below instead, so no field goes missing. */
  add?(form: string): ComponentChildren;
};

export type Sort = { key: string; dir: 'asc' | 'desc' };

export type TableProps<T> = {
  rows: readonly T[];
  columns: Column<T>[];
  rowId(row: T): string;
  /** What a row's check box is called, when the id is not for people. */
  rowLabel?(row: T): string;
  /** A function leaves out the rows that cannot be selected. */
  selectable?: boolean | ((row: T) => boolean);
  selected?: Set<string>;
  onSelect?(ids: Set<string>): void;
  /** Leave out the "N selected" line, when the app shows the count itself. */
  count?: boolean;
  /** The order the app sorted the rows in. The table never sorts: it shows the sort and asks for a new one with onSort. */
  sort?: Sort;
  onSort?(key: string): void;
  /** Opens a row: a click anywhere on it, or its first cell, which is a button, or a link with `href`. */
  onOpen?(row: T): void;
  /** The open item's address. Without one, that row does not open. */
  href?(row: T): string | undefined;
  /** The id of the row whose item is open beside the table. */
  current?: string;
  /** What an unfolded row shows below it; nothing while it is folded. onOpen folds and unfolds. */
  detail?(row: T): ComponentChildren;
  /** A first row that adds an item, from the fields in the columns' `add`. Its button stands in the last column. */
  add?: {
    /** What the button does, such as "Add level". */
    label: string;
    disabled?: boolean;
    onAdd(): void;
    /** A line under the add row, such as what the new item would do. */
    note?: ComponentChildren;
  };
  /** What the table says when it has no rows. */
  empty?: ComponentChildren;
};

/** px: the default `min`, the check box column, and the chevron of a row that unfolds. */
const FLEX = 128, PICK = 36, CHEVRON = 18;

/** The columns that fit in `room` px: those in the row, those on the line under it, and the row's least width. */
export function fitColumns<T>(columns: Column<T>[], room: number, extra: number) {
  let inline = columns;
  const min = () => inline.reduce((sum, c) => sum + (c.width ?? c.min ?? FLEX), extra);
  for (const c of columns.filter((c) => c.narrow === 'hide').reverse()) {
    if (min() <= room) break;
    inline = inline.filter((x) => x !== c);
  }
  const under = min() > room ? inline.filter((c) => c.narrow === 'below') : [];
  inline = inline.filter((c) => !under.includes(c));
  return { inline, under, min: min() };
}

function SortHeader({ label, sorted, num, class: cls, onSort }: { label: string; sorted?: Sort['dir']; num?: boolean; class?: string; onSort(): void }) {
  return (
    <th scope="col" role="columnheader" class={[num && 'num', cls].filter(Boolean).join(' ') || undefined} aria-sort={sorted && (sorted === 'asc' ? 'ascending' : 'descending')}>
      <button type="button" class={sorted ? 'sort sorted' : 'sort'} onClick={onSort}>
        {label}<Icon name={sorted ? (sorted === 'asc' ? 'chevron-up' : 'chevron-down') : 'chevrons-up-down'} />
      </button>
    </th>
  );
}

/** A plain table. A `sortable` column's header is a button that asks the app to sort (onSort); `sort` states the order.
 *  With `selectable`, a check box column (the cue that is not colour) and an "N selected" count.
 *  Pass `selected` to control the selection, or leave it out and listen to onSelect.
 *  With a `width` or `narrow` on a column, the table keeps its column widths, fits itself to its room and scrolls when it cannot. */
export function Table<T>({ rows, columns: given, rowId, rowLabel = rowId, selectable = false, selected, onSelect, count = true, sort, onSort, onOpen, href, current, detail, add, empty }: TableProps<T>) {
  const form = useId();
  const unfolds = !!detail && !!onOpen && !href;
  const columns = given.map((c, i) => ({
    ...c,
    narrow: c.add && add && c.narrow === 'hide' ? 'below' as const : c.narrow,
    width: c.width && unfolds && i === 0 ? c.width + CHEVRON : c.width,
  }));
  const [own, setOwn] = useState<Set<string>>(() => new Set());
  const sel = selected ?? own;
  const set = (ids: Set<string>) => { setOwn(ids); onSelect?.(ids); };
  const toggle = (id: string) => { const ids = new Set(sel); ids.has(id) ? ids.delete(id) : ids.add(id); set(ids); };
  const canSelect = typeof selectable === 'function' ? selectable : () => selectable;
  const pickable = selectable ? rows.filter(canSelect).map(rowId) : [];
  const picked = pickable.filter((id) => sel.has(id)).length;
  const all = picked > 0 && picked === pickable.length;
  // Only the rows shown change, so a pick that a filter hides stays.
  const toggleAll = () => { const ids = new Set(sel); for (const id of pickable) all ? ids.delete(id) : ids.add(id); set(ids); };

  const fitted = columns.some((c) => c.width || c.narrow);
  const box = useRef<HTMLDivElement>(null);
  const [room, setRoom] = useState(Infinity);
  useLayoutEffect(() => {
    if (!fitted) return;
    // 0 is a table that is not laid out, as in a hidden tab: it has no room to fit yet.
    const measure = () => setRoom(box.current!.clientWidth || Infinity);
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const watch = new ResizeObserver(measure);
    watch.observe(box.current!);
    return () => watch.disconnect();
  }, [fitted]);
  const { inline, under, min } = fitColumns(columns, fitted ? room : Infinity, selectable ? PICK : 0);
  const shown = [...inline, ...under];
  const two = under.length > 0;
  // One value under the row is named by the header. Several need their names beside them.
  const labelled = under.length > 1;
  // On two lines a row is a grid, which some browsers no longer read as a table without the roles.
  const role = (name: string) => (two ? name : undefined) as 'row';
  // One column has to take what is left: one without a width, or else the last that is not just buttons.
  const last = inline.some((c) => !c.width) ? undefined : [...inline].reverse().find((c) => !c.hideHeader);
  const track = (c: Column<T>) => (c.width && c !== last ? `${c.width}px` : 'minmax(0, 1fr)');
  const style = two ? { '--columns': [...(selectable ? [`${PICK}px`] : []), ...inline.map(track)].join(' ') } : fitted ? { minWidth: `${min}px` } : undefined;
  const cls = (...names: (string | false | undefined)[]) => names.filter(Boolean).join(' ') || undefined;

  // The first column's content is what opens the row.
  const cell = (row: T, c: Column<T>, content: ComponentChildren) => {
    if (c !== columns[0]) return content;
    const to = href?.(row);
    if (to) return (
      <a href={to} data-open onClick={(e) => {
        if (!onOpen || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        onOpen(row);
      }}>{content}</a>
    );
    return onOpen && !href
      ? <button type="button" class="row-open" data-open aria-expanded={detail ? !!detail(row) : undefined} onClick={() => onOpen(row)}>{content}</button>
      : content;
  };
  // The row passes its click on to its first cell's link or button; its other controls keep theirs.
  const open = (e: MouseEvent) => {
    if ((e.target as Element).closest('a, button, input, select, textarea, label, dialog, [popover]')) return;
    // Dragging over a value to copy it is not a click on the row.
    if (getSelection()?.toString()) return;
    (e.currentTarget as Element).querySelector<HTMLElement>('[data-open]')?.click();
  };

  const spread = (children: ComponentChildren, name: string) =>
    <tr class={name} role={role('row')}><td class="under" colSpan={shown.length + (selectable ? 1 : 0)} role={role('cell')}>{children}</td></tr>;

  const table = (
    <table class={cls(fitted && 'fitted', two && 'two-line')} style={style} role={role('table')}>
      {fitted && !two && <colgroup>{selectable && <col style={{ width: `${PICK}px` }} />}{inline.map((c) => <col key={c.key ?? c.header} style={c.width ? { width: `${c.width}px` } : undefined} />)}</colgroup>}
      <thead role={role('rowgroup')}>
        <tr role={role('row')}>
          {selectable && (
            <th class="pick" role={role('columnheader')}>
              <input type="checkbox" aria-label={`Select all ${pickable.length} rows`} checked={all} indeterminate={!all && picked > 0} disabled={!pickable.length} onClick={toggleAll} />
            </th>
          )}
          {shown.map((c) => {
            const key = c.key ?? c.header, line = under.includes(c) && 'under';
            const quiet = c.hideHeader || (labelled && !!line);
            if (c.sortable) return <SortHeader key={key} label={c.header} num={c.num} class={line || undefined} sorted={sort?.key === key ? sort.dir : undefined} onSort={() => onSort?.(key)} />;
            return <th key={key} scope="col" class={cls(c.num && 'num', line, line && quiet && 'quiet')} role={role('columnheader')}>{quiet ? <span class="sr-only">{c.header}</span> : c.header}</th>;
          })}
        </tr>
      </thead>
      <tbody role={role('rowgroup')}>
        {add && (
          <tr class="add" role={role('row')}>
            {selectable && <td class="pick" role={role('cell')} />}
            {shown.map((c) => {
              const line = under.includes(c), field = c.add?.(form);
              const content = c === columns.at(-1) ? <>{field}<Button type="submit" form={form} icon="plus" disabled={add.disabled} aria-label={add.label} title={add.label} /></> : field;
              if (line && labelled) return <td key={c.key ?? c.header} class="under labelled" role={role('cell')}>{content || content === 0 ? <><span class="label">{c.header}</span><div>{content}</div></> : null}</td>;
              return <td key={c.key ?? c.header} class={cls(c.num && 'num', line && 'under')} role={role('cell')}>{content}</td>;
            })}
          </tr>
        )}
        {add?.note && spread(add.note, 'add add-note')}
        {!rows.length && empty && spread(empty, 'empty-row')}
        {rows.map((row) => {
          const id = rowId(row), more = detail?.(row);
          const opens = href ? !!href(row) : !!onOpen;
          return (
            <Fragment key={id}>
              <tr class={cls(sel.has(id) && !!selectable && 'selected', opens && 'opens')} aria-current={current === id ? 'true' : undefined} role={role('row')} onClick={opens ? open : undefined}>
                {selectable && <td class="pick" role={role('cell')}>{canSelect(row) && <input type="checkbox" aria-label={`Select ${rowLabel(row)}`} checked={sel.has(id)} onClick={() => toggle(id)} />}</td>}
                {shown.map((c) => {
                  const content = c.cell(row), line = under.includes(c);
                  if (line && labelled) return <td key={c.key ?? c.header} class="under labelled" role={role('cell')}>{content || content === 0 ? <><span class="label">{c.header}</span><div class={c.clip ? 'clip' : undefined} title={c.clip && typeof content === 'string' ? content : undefined}>{content}</div></> : null}</td>;
                  return <td key={c.key ?? c.header} class={cls(c.num && 'num', c.clip && 'clip', line && 'under')} title={c.clip && typeof content === 'string' ? content : undefined} role={role('cell')}>{cell(row, c, content)}</td>;
                })}
              </tr>
              {more && spread(more, 'detail-row')}
            </Fragment>
          );
        })}
      </tbody>
    </table>
  );
  return (
    <>
      {selectable && count && <p class="muted" role="status">{sel.size} selected</p>}
      {/* A form cannot wrap a table row, so the add row's fields name it. Focus goes back to the first field for the next item. */}
      {add && <form id={form} hidden onSubmit={(e) => { e.preventDefault(); (e.currentTarget.elements[0] as HTMLElement).focus(); add.onAdd(); }} />}
      {fitted ? <div class="scroll-x" ref={box}>{table}</div> : table}
    </>
  );
}
