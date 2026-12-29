import type { ComponentChildren, JSX } from 'preact';
import { useId, useRef, useState } from 'preact/hooks';
import { Icon } from './Button';

export type SideNavItem = {
  label: string;
  href: string;
  /** An icon's name in reope.css, or the app's own. */
  icon?: string | JSX.Element;
  /** After the label, such as a mark for pages that only some people see. */
  end?: ComponentChildren;
};

/** Pages that belong together. Leave the label out for the first group, the pages people use most. */
export type SideNavGroup = { label?: string; items: SideNavItem[] };

export type SideNavProps = {
  /** Names the list for screen readers: "Admin". */
  label: string;
  /** Whose pages these are, such as the customer's name. */
  title?: ComponentChildren;
  groups: SideNavGroup[];
  /** The href of the page that is open. */
  current?: string;
  /** For an app that changes page without a reload. A click that opens a new tab is left to the browser. */
  onNavigate?(href: string): void;
};

/** The list of pages beside the content. At 760 px or less it folds into one button that names the open page. */
export function SideNav({ label, title, groups, current, onNavigate }: SideNavProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const filled = groups.filter((g) => g.items.length > 0);
  const group = filled.find((g) => g.items.some((i) => i.href === current));
  const page = group?.items.find((i) => i.href === current);
  // Folding a list of one page behind a button would only hide it.
  const folds = filled.flatMap((g) => g.items).length > 1;

  const close = () => {
    setOpen(false);
    button.current?.focus(); // does nothing in a wide window, where the button is not shown
  };
  const go = (event: MouseEvent, href: string) => {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    if (onNavigate) {
      event.preventDefault();
      onNavigate(href);
    }
    close();
  };

  return (
    <nav class={folds ? 'side folds' : 'side'} aria-label={label}
      onKeyDown={(e) => { if (e.key === 'Escape' && open) close(); }}>
      {title && <div class="side-title">{title}</div>}
      {folds && (
        <button ref={button} type="button" class="side-toggle" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
          <Icon name="menu" />
          <span>{page ? (group!.label ? `${group!.label}: ${page.label}` : page.label) : label}</span>
          <Icon name={open ? 'chevron-up' : 'chevron-down'} />
        </button>
      )}
      <div id={id} class={open ? 'side-list open' : 'side-list'}>
        {filled.map((g, i) => (
          <div key={g.label ?? i}>
            {g.label && <div id={`${id}-${i}`} class="side-label">{g.label}</div>}
            <ul aria-labelledby={g.label ? `${id}-${i}` : undefined}>
              {g.items.map((item) => (
                <li key={item.href}>
                  <a href={item.href} aria-current={item === page ? 'page' : undefined} onClick={(e) => go(e, item.href)}>
                    {typeof item.icon === 'string' ? <Icon name={item.icon} /> : item.icon}
                    {item.label}
                    {item.end}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </nav>
  );
}
