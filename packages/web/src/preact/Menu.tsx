import { useId, useRef, useState } from 'preact/hooks';
import { Icon } from './Button';

/** An action; a radio or check item that says whether it is on; or a group label that starts a group of the items after it. */
export type MenuItem =
  | { kind?: 'item'; label: string; onSelect(): void; danger?: boolean }
  | { kind: 'radio' | 'check'; label: string; checked: boolean; onSelect(): void }
  | { kind: 'group'; label: string };
type Choice = Exclude<MenuItem, { kind: 'group' }>;
const ROLES = { item: 'menuitem', radio: 'menuitemradio', check: 'menuitemcheckbox' } as const;

/** A "more actions" menu on the native popover: its button toggles it, Escape and a click outside close it,
 *  arrow keys, Home and End move between items, and focus goes back to the button. Radio and check items show a
 *  check mark when on (the app passes `checked`); a group label names the items under it, as Theme: System, Light, Dark. */
export function Menu({ label, items, icon = 'ellipsis-vertical' }: { label: string; items: MenuItem[]; icon?: string }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const entries = () => [...list.current!.querySelectorAll<HTMLButtonElement>('[role^="menuitem"]')];
  const onToggle = (e: Event) => {
    const now = (e as ToggleEvent).newState === 'open';
    setOpen(now);
    if (now) entries()[0]?.focus();
    else if (list.current!.contains(document.activeElement) || document.activeElement === document.body) button.current!.focus();
  };
  const entry = (item: Choice) => {
    const kind = item.kind ?? 'item';
    return (
      <button key={item.label} role={ROLES[kind]} aria-checked={item.kind === 'radio' || item.kind === 'check' ? item.checked : undefined} tabIndex={-1}
        class={'danger' in item && item.danger ? 'danger-text' : undefined}
        onClick={() => { list.current!.hidePopover(); item.onSelect(); }}>
        {kind !== 'item' && <Icon name="check" />}
        {item.label}
      </button>
    );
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
        <Icon name={icon} />
      </button>
      <div ref={list} id={id} popover="auto" role="menu" aria-label={label} class="menu" onToggle={onToggle} onKeyDown={onKeyDown}>
        {groups(items).map((g, i) => g.label === undefined ? g.items.map(entry) : (
          <div key={g.label} role="group" aria-labelledby={`${id}-g${i}`}><div id={`${id}-g${i}`} class="menu-label">{g.label}</div>{g.items.map(entry)}</div>
        ))}
      </div>
    </>
  );
}

/** Splits the items at each group label; items before the first label have no group. */
function groups(items: MenuItem[]) {
  const out: { label?: string; items: Choice[] }[] = [{ items: [] }];
  for (const item of items) item.kind === 'group' ? out.push({ label: item.label, items: [] }) : out[out.length - 1].items.push(item);
  return out.filter((g) => g.label !== undefined || g.items.length);
}
