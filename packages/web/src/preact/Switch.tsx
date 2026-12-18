export type SwitchProps = { checked: boolean; onChange(checked: boolean): void; label: string; disabled?: boolean };

/** An on/off setting that applies at once: a native check box with role="switch", its label on the left and the
 *  switch on the right of a control-height row. For a choice that waits for a Save or Apply, use Checkbox. */
export function Switch({ checked, onChange, label, disabled }: SwitchProps) {
  return (
    <label class="switch">
      <span>{label}</span>
      <input type="checkbox" role="switch" checked={checked} disabled={disabled} onChange={(e) => onChange(e.currentTarget.checked)} />
    </label>
  );
}
