export type SegmentedProps<T extends string = string> = {
  /** Names the group for screen readers: "Period". */
  label: string;
  options: { value: T; label: string; disabled?: boolean }[];
  /** null: none chosen, as when people set their own dates. */
  value: T | null;
  onChange(value: T): void;
  disabled?: boolean;
};

/** Joined buttons, one chosen, for a view or a period. They are buttons with aria-pressed, not radios, so an arrow
 *  key never starts a load. For a stored setting use Switch or Select. */
export function Segmented<T extends string>({ label, options, value, onChange, disabled }: SegmentedProps<T>) {
  return (
    <div class="segmented" role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" aria-pressed={o.value === value} disabled={disabled || o.disabled} onClick={() => onChange(o.value)}>{o.label}</button>
      ))}
    </div>
  );
}
