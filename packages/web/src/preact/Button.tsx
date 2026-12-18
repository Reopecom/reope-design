import type { ComponentChildren, JSX } from 'preact';

/** A Lucide icon from reope.css by name (packages/web/src/icons.json). Decorative: the control names itself. */
export function Icon({ name }: { name: string }) {
  return <span class="i" data-i={name} aria-hidden="true" />;
}

export type ButtonProps = {
  variant?: 'primary' | 'secondary' | 'subtle' | 'danger';
  icon?: string;
  busy?: boolean;
  children?: ComponentChildren;
  // The element's own attributes (type, disabled, form): JSX.HTMLAttributes lost them when Preact split it per element.
} & JSX.IntrinsicElements['button'];

/** A native button. Label it with what it does ("Export 42 sheets"); an icon-only button needs aria-label. */
export function Button({ variant = 'secondary', icon, busy = false, disabled, type = 'button', class: cls, children, ...rest }: ButtonProps) {
  const iconOnly = icon && (children === undefined || children === null || children === '');
  const classes = [variant !== 'secondary' && variant, iconOnly && 'icon', cls].filter(Boolean).join(' ');
  return (
    <button {...rest} type={type} class={classes || undefined} disabled={busy || disabled} aria-busy={busy || undefined}>
      {icon && <Icon name={icon} />}
      {children}
    </button>
  );
}
