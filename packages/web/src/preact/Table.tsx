import type { ComponentChildren } from 'preact';
import { useState } from 'preact/hooks';
import { Icon } from './Button';

/** `key` names the column in `sort` and `onSort`; it defaults to the header. */
export type Column<T> = { header: string; cell(row: T): ComponentChildren; num?: boolean; clip?: boolean; key?: string; sortable?: boolean };

export type Sort = { key: string; dir: 'asc' | 'desc' };

export type TableProps<T> = {
  rows: T[];
  columns: Column<T>[];
  rowId(row: T): string;
  selectable?: boolean;
  selected?: Set<string>;
  onSelect?(ids: Set<string>): void;
  /** The order the app sorted the rows in. The table never sorts: it shows the sort and asks for a new one with onSort. */
  sort?: Sort;
  onSort?(key: string): void;
};

/** A plain table. A `sortable` column's header is a button that asks the app to sort (onSort); `sort` states the order.
 *  With `selectable`, a check box column (the cue that is not colour) and an "N selected" count.
 *  Pass `selected` to control the selection, or leave it out and listen to onSelect. */
export function Table<T>({ rows, columns, rowId, selectable = false, selected, onSelect, sort, onSort }: TableProps<T>) {
  const [own, setOwn] = useState<Set<string>>(() => new Set());
  const sel = selected ?? own;
  const set = (ids: Set<string>) => { setOwn(ids); onSelect?.(ids); };
  const toggle = (id: string) => { const ids = new Set(sel); ids.has(id) ? ids.delete(id) : ids.add(id); set(ids); };
  const all = rows.length > 0 && rows.every((r) => sel.has(rowId(r)));
  return (
    <>
      {selectable && <p class="muted" role="status">{sel.size} selected</p>}
      <table>
        <thead>
          <tr>
            {selectable && (
              <th class="pick">
                <input type="checkbox" aria-label={`Select all ${rows.length} rows`} checked={all} indeterminate={!all && sel.size > 0}
                  onClick={() => set(new Set(all ? [] : rows.map(rowId)))} />
              </th>
            )}
            {columns.map((c) => {
              const key = c.key ?? c.header;
              const dir = sort?.key === key ? sort.dir : undefined;
              return (
                <th key={key} scope="col" class={c.num ? 'num' : undefined} aria-sort={dir && (dir === 'asc' ? 'ascending' : 'descending')}>
                  {c.sortable ? (
                    <button type="button" class={dir ? 'sort sorted' : 'sort'} onClick={() => onSort?.(key)}>
                      {c.header}<Icon name={dir ? (dir === 'asc' ? 'chevron-up' : 'chevron-down') : 'chevrons-up-down'} />
                    </button>
                  ) : c.header}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const id = rowId(row);
            return (
              <tr key={id} class={selectable && sel.has(id) ? 'selected' : undefined}>
                {selectable && <td class="pick"><input type="checkbox" aria-label={`Select ${id}`} checked={sel.has(id)} onClick={() => toggle(id)} /></td>}
                {columns.map((c) => <td key={c.header} class={[c.num && 'num', c.clip && 'clip'].filter(Boolean).join(' ') || undefined}>{c.cell(row)}</td>)}
              </tr>
            );
          })}
        </tbody>
      </table>
    </>
  );
}
