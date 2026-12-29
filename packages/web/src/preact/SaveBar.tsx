import type { ComponentChildren } from 'preact';
import { useEffect, useRef } from 'preact/hooks';
import { Button } from './Button';

export type SaveBarProps = {
  /** How many changes wait, when the form can count them. */
  count?: number;
  /** Why the form cannot be saved yet, in words. Save is off while it is set. */
  blocked?: string | null;
  /** The save button's words. */
  action?: string;
  /** A save is on its way. */
  busy?: boolean;
  onSave(): void;
  /** Leave it out when there is nothing to go back to. */
  onDiscard?(): void;
};

/** The foot of a form with a save step: what waits, why it cannot be saved yet, Save and Discard. It stays in view while
 *  the form scrolls. Render it while there is something to save. */
export function SaveBar({ count, blocked, action = 'Save', busy = false, onSave, onDiscard }: SaveBarProps) {
  return (
    <div class="foot-bar" role="group" aria-label="Unsaved changes">
      <p role="status">
        <span>{count === undefined ? 'Unsaved changes' : `${count} unsaved ${count === 1 ? 'change' : 'changes'}`}</span>
        {blocked && <span class="muted">{blocked}</span>}
      </p>
      <div class="actions">
        <Button variant="primary" busy={busy} disabled={!!blocked} onClick={onSave}>{action}</Button>
        {onDiscard && <Button disabled={busy} onClick={onDiscard}>Discard</Button>}
      </div>
    </div>
  );
}

export type UndoProps = {
  /** What was done, with its name: "Removed Door Ratings from Structural." */
  children: ComponentChildren;
  /** The way back is on its way. */
  busy?: boolean;
  onUndo(): void;
  onClose(): void;
};

/** Says what was just done and takes it back. It stays until the next change or until it is closed: a message that goes
 *  away by itself is gone before some people have read it. */
export function Undo({ children, busy = false, onUndo, onClose }: UndoProps) {
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // The button that did it often goes away with the item. Then the keyboard goes on from here, not from the top of the page.
    if (document.activeElement === document.body) bar.current!.querySelector('button')!.focus({ preventScroll: true });
    // The foot of a pane that starts far down the page can be below the window. jsdom has no scrollIntoView.
    bar.current!.scrollIntoView?.({ block: 'nearest' });
  }, []);
  return (
    <div ref={bar} class="foot-bar">
      <p role="status">{children}</p>
      <div class="actions">
        <Button busy={busy} onClick={onUndo}>Undo</Button>
        <Button variant="subtle" icon="x" aria-label="Close" onClick={onClose} />
      </div>
    </div>
  );
}
