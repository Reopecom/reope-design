import { cloneElement, type ComponentChildren, type JSX, type VNode } from 'preact';
import { useId } from 'preact/hooks';
import { Icon } from './Button';

export type FieldProps = { label: string; hint?: string; error?: string; children: VNode<any> };

/** A label for one input, select or textarea (the label names it; hint and error describe it). Links the hint and the error with aria-describedby and marks the input invalid. */
export function Field({ label, hint, error, children }: FieldProps) {
  const id = useId();
  const described = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ');
  return (
    <div class="field">
      <label for={children.props.id ?? `${id}-input`}>{label}</label>
      {cloneElement(children, { id: children.props.id ?? `${id}-input`, 'aria-describedby': described || undefined, 'aria-invalid': error ? 'true' : undefined })}
      {hint && <span class="hint" id={`${id}-hint`}>{hint}</span>}
      {error && <span class="error" id={`${id}-error`}><Icon name="circle-alert" />{error}</span>}
    </div>
  );
}

/** A native select inside a Field. */
export function Select({ label, hint, error, children, ...rest }: Omit<FieldProps, 'children'> & { children: ComponentChildren } & JSX.HTMLAttributes<HTMLSelectElement>) {
  return <Field label={label} hint={hint} error={error}><select {...rest}>{children}</select></Field>;
}

/** A native check box with its label to the right and an optional hint under it. */
export function Checkbox({ label, hint, ...rest }: { label: string; hint?: string } & JSX.HTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <>
      <label class="check"><input {...rest} type="checkbox" aria-describedby={hint ? `${id}-hint` : undefined} />{label}</label>
      {hint && <span class="hint" id={`${id}-hint`}>{hint}</span>}
    </>
  );
}
