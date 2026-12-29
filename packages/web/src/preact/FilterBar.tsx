import { toChildArray, type ComponentChildren } from 'preact';
import { useId, useState } from 'preact/hooks';
import { Button } from './Button';
import { Segmented, type SegmentedProps } from './Segmented';

export type FilterBarProps<T extends string = string> = {
  /** Ordinary Field and Select controls. */
  children?: ComponentChildren;
  onApply(): void;
  onClear(): void;
  applyLabel?: string;
  /** The named periods. One applies at once; `value` is null when the dates are people's own. */
  period?: Omit<SegmentedProps<T>, 'label'>;
  /** The From and To fields, in a `<div class="pair">`. They show under a last period, Custom. */
  dates?: ComponentChildren;
  /** What works on the filtered result, at the end of the period row: Export. */
  actions?: ComponentChildren;
  /** A Checkbox for each column the rows can be grouped by. They apply at once, so they need no Apply. */
  groupBy?: ComponentChildren;
};

/** The one filter panel: a row of periods with the actions at its end, then one panel with what people fill in: the
 *  dates when Custom is chosen, the fields with Apply and Clear, and Group by. It is a form, so Enter in a field applies too. */
export function FilterBar<T extends string>({ children, onApply, onClear, applyLabel = 'Apply', period, dates, actions, groupBy }: FilterBarProps<T>) {
  const id = useId();
  const [opened, setOpened] = useState(false);
  const custom = !!dates && (!period || period.value === null || opened);
  const fields = toChildArray(children).length > 0;
  const buttons = <div class="actions"><Button type="submit">{applyLabel}</Button><Button variant="subtle" onClick={() => { setOpened(false); onClear(); }}>Clear</Button></div>;
  return (
    <form class="filterbar" aria-label="Filters" onSubmit={(e) => { e.preventDefault(); onApply(); }}>
      {(period || actions) && (
        <div class="top">
          {period && (
            <Segmented<T | 'custom'> label="Period" value={custom ? 'custom' : period.value}
              options={[...period.options.map((o) => ({ ...o, disabled: period.disabled })), ...(dates ? [{ value: 'custom' as const, label: 'Custom' }] : [])]}
              onChange={(v) => { setOpened(v === 'custom'); if (v !== 'custom') period.onChange(v as T); }} />
          )}
          {actions && <div class="actions">{actions}</div>}
        </div>
      )}
      {(custom || fields || groupBy) && (
        <div class="filter-panel">
          {custom && <div class="filters">{dates}{!fields && buttons}</div>}
          {fields && <div class="filters">{children}{buttons}</div>}
          {groupBy && <div class="groupby" role="group" aria-labelledby={id}><span id={id}>Group by</span>{groupBy}</div>}
        </div>
      )}
    </form>
  );
}
