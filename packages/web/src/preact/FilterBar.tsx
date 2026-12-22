import type { ComponentChildren } from 'preact';
import { Button } from './Button';

export type FilterBarProps = {
  /** Ordinary Field and Select controls. Put From and To in a `<div class="pair">`, so they wrap together. */
  children: ComponentChildren;
  onApply(): void;
  onClear(): void;
  applyLabel?: string;
  /** The first row: a Segmented with named periods, above the date fields it sets. */
  presets?: ComponentChildren;
  /** The last row, for what works on the filtered result: Export. */
  actions?: ComponentChildren;
};

/** The one filter panel: optional presets, then fields that wrap with Apply and Clear beside them, then an optional
 *  row of actions. It is a form, so Enter in a field applies too. */
export function FilterBar({ children, onApply, onClear, applyLabel = 'Apply', presets, actions }: FilterBarProps) {
  return (
    <form class="filterbar" aria-label="Filters" onSubmit={(e) => { e.preventDefault(); onApply(); }}>
      {presets}
      <div class="filters">
        {children}
        <div class="actions"><Button type="submit">{applyLabel}</Button><Button variant="subtle" onClick={onClear}>Clear</Button></div>
      </div>
      {actions && <div class="actions">{actions}</div>}
    </form>
  );
}
