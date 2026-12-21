import type { ComponentChildren } from 'preact';
import { Button } from './Button';

export type FilterBarProps = {
  /** Ordinary Field and Select controls. */
  children: ComponentChildren;
  onApply(): void;
  onClear(): void;
  applyLabel?: string;
  /** A second row, end-aligned: presets, Export. */
  actions?: ComponentChildren;
};

/** The one filter panel: fields that wrap, Apply and Clear beside them, and an optional row of actions under them.
 *  It is a form, so Enter in a field applies too. */
export function FilterBar({ children, onApply, onClear, applyLabel = 'Apply', actions }: FilterBarProps) {
  return (
    <form class="filterbar" aria-label="Filters" onSubmit={(e) => { e.preventDefault(); onApply(); }}>
      <div class="filters">
        {children}
        <div class="actions"><Button type="submit">{applyLabel}</Button><Button variant="subtle" onClick={onClear}>Clear</Button></div>
      </div>
      {actions && <div class="actions">{actions}</div>}
    </form>
  );
}
