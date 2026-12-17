import { useId, useRef, useState } from 'preact/hooks';
import { Icon } from './Button';

export type MenuItem = { label: string; onSelect(): void; danger?: boolean };

/** A "more actions" menu on the native popover: its button toggles it, Escape and a click outside close it,
 *  arrow keys, Home and End move between items, and focus goes back to the button. */
export function Menu({ label, items }: { label: string; items: MenuItem[] }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const entries = () => [...list.current!.querySelectorAll<HTMLButtonElement>('[role="menuitem"]')];
  const onToggle = (e: Event) => {
    const now = (e as ToggleEvent).newState === 'open';
    setOpen(now);
    if (now) entries()[0]?.focus();
    else if (list.current!.contains(document.activeElement) || document.activeElement === document.body) button.current!.focus();
  };
  const onKeyDown = (e: KeyboardEvent) => {
    const all = entries();
    const at = all.indexOf(document.activeElement as HTMLButtonElement);
    const to = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: all.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    all[(to + all.length) % all.length].focus();
  };
  return (
    <>
      <button ref={button} class="icon subtle" aria-label={label} aria-haspopup="menu" aria-expanded={open} popovertarget={id}>
        <Icon name="ellipsis-vertical" />
      </button>
      <div ref={list} id={id} popover="auto" role="menu" aria-label={label} class="menu" onToggle={onToggle} onKeyDown={onKeyDown}>
        {items.map((item) => (
          <button key={item.label} role="menuitem" tabIndex={-1} class={item.danger ? 'danger-text' : undefined}
            onClick={() => { list.current!.hidePopover(); item.onSelect(); }}>
            {item.label}
          </button>
        ))}
      </div>
    </>
  );
}
