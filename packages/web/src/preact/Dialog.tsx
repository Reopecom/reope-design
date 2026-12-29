import type { ComponentChildren, Ref } from 'preact';
import { useEffect, useId, useRef } from 'preact/hooks';
import { Button } from './Button';

export type DialogProps = {
  open: boolean;
  title: string;
  onClose(): void;
  /** The button row, main action first. Leave it out for a dialog whose content holds its own buttons. */
  actions?: ComponentChildren;
  role?: 'dialog' | 'alertdialog';
  children?: ComponentChildren;
  /** The title element, for a caller that moves focus to it (Onboarding). */
  titleRef?: Ref<HTMLHeadingElement>;
};

/** A modal on the native <dialog>: Escape closes it through onClose, and focus goes back to where it was. */
export function Dialog({ open, title, onClose, actions, role = 'dialog', children, titleRef }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const isOpen = useRef(open);
  isOpen.current = open;
  const id = useId();
  useEffect(() => {
    const dialog = ref.current!;
    if (!open) return;
    opener.current = document.activeElement as HTMLElement | null;
    dialog.showModal();
    return () => {
      // The close event comes later, as a task; by then this close is ours, not the reader's.
      isOpen.current = false;
      dialog.close();
      opener.current?.focus();
    };
  }, [open]);
  return (
    <dialog ref={ref} class="dialog" role={role === 'alertdialog' ? role : undefined} aria-labelledby={`${id}-title`} aria-describedby={`${id}-body`}
      // The browser closes on Escape (it may refuse to let that be cancelled), so follow it and tell the app.
      onClose={() => { if (isOpen.current) onClose(); }}>
      {open && (
        <>
          <h2 id={`${id}-title`} ref={titleRef} tabIndex={-1}>{title}</h2>
          <div id={`${id}-body`}>{children}</div>
          {actions && <div class="actions">{actions}</div>}
        </>
      )}
    </dialog>
  );
}

/** The question's body: `text` for one sentence, or `children` for markup. */
export type ConfirmProps = {
  open: boolean;
  title: string;
  action: string;
  /** `danger` when the action deletes something or takes it away from someone, `primary` when it saves or adds. */
  tone?: 'danger' | 'primary';
  onConfirm(): void;
  onCancel(): void;
} & ({ text: string; children?: undefined } | { text?: undefined; children: ComponentChildren });

/** Asks before something that cannot be put back, or that reaches many at once. The button names the action; Cancel has focus,
 *  so Enter never acts. */
export function Confirm({ open, title, text, children, action, tone = 'danger', onConfirm, onCancel }: ConfirmProps) {
  return (
    <Dialog open={open} title={title} onClose={onCancel} role="alertdialog"
      actions={<><Button variant={tone} onClick={onConfirm}>{action}</Button><Button autofocus onClick={onCancel}>Cancel</Button></>}>
      {children ?? <p>{text}</p>}
    </Dialog>
  );
}
