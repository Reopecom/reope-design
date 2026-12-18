import type { ComponentChildren } from 'preact';
import { useEffect, useId, useRef } from 'preact/hooks';
import { Button } from './Button';

export type HelpDrawerProps = {
  open: boolean;
  does: ComponentChildren;
  changes: ComponentChildren;
  /** The docs page or section for this tool, dialog or tab. */
  docsUrl: string;
  /** F1 asks for this; wire the Help button to it too, so both open the one drawer. */
  onOpen(): void;
  onClose(): void;
};

/** Help inside the tool, never a second modal: the first-run text again and a link to the docs. It covers the right
 *  side of its nearest positioned box (the tool, or the dialog it sits in). Focus moves in when it opens and goes
 *  back when it closes. Escape closes the drawer only, not a dialog around it. Mount it always: it listens for F1. */
export function HelpDrawer({ open, does, changes, docsUrl, onOpen, onClose }: HelpDrawerProps) {
  const heading = useRef<HTMLHeadingElement>(null);
  const id = useId();
  useEffect(() => {
    const f1 = (e: KeyboardEvent) => { if (e.key === 'F1') { e.preventDefault(); onOpen(); } };
    document.addEventListener('keydown', f1);
    return () => document.removeEventListener('keydown', f1);
  }, [onOpen]);
  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    heading.current!.focus();
    return () => opener?.focus();
  }, [open]);
  if (!open) return null;
  return (
    <aside class="drawer" aria-labelledby={`${id}-title`}
      // A cancelled keydown is not a close request, so a <dialog> around the tool stays open.
      onKeyDown={(e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); onClose(); } }}>
      <header>
        <h2 id={`${id}-title`} ref={heading} tabIndex={-1}>Help</h2>
        <Button variant="subtle" icon="x" aria-label="Close help" onClick={onClose} />
      </header>
      <p>{does}</p>
      <p>{changes}</p>
      <p><a href={docsUrl} target="_blank" rel="noreferrer">Read more in the docs</a></p>
    </aside>
  );
}
