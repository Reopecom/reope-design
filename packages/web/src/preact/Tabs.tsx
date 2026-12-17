import type { ComponentChildren } from 'preact';
import { useId, useRef, useState } from 'preact/hooks';

export type Tab = { id: string; label: string; panel: ComponentChildren };

/** Tabs with one tab stop: arrow keys, Home and End move and select. Pass `selected` to control it. */
export function Tabs({ label, tabs, selected, onSelect }: { label: string; tabs: Tab[]; selected?: string; onSelect?(id: string): void }) {
  const id = useId();
  const [own, setOwn] = useState(tabs[0]?.id);
  const current = selected ?? own;
  const list = useRef<HTMLDivElement>(null);
  const pick = (tab: string, focus = false) => {
    setOwn(tab);
    onSelect?.(tab);
    if (focus) list.current!.querySelector<HTMLElement>(`#${CSS.escape(`${id}-${tab}`)}`)?.focus();
  };
  const onKeyDown = (e: KeyboardEvent) => {
    const at = tabs.findIndex((t) => t.id === current);
    const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    pick(tabs[(to + tabs.length) % tabs.length].id, true);
  };
  const shown = tabs.find((t) => t.id === current);
  return (
    <div class="tabs">
      <div ref={list} role="tablist" aria-label={label} onKeyDown={onKeyDown}>
        {tabs.map((t) => (
          <button key={t.id} id={`${id}-${t.id}`} role="tab" aria-selected={t.id === current} aria-controls={`${id}-panel`}
            tabIndex={t.id === current ? 0 : -1} onClick={() => pick(t.id)}>
            {t.label}
          </button>
        ))}
      </div>
      {shown && <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-${shown.id}`} tabIndex={0}>{shown.panel}</div>}
    </div>
  );
}
