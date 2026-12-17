// jsdom has no modal <dialog> and no popover API. These stand in for what the browser does, so the tests can
// check the components' own behaviour; the previews are checked in a real browser too.
import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/preact';

afterEach(cleanup);

const focusFirst = (root: HTMLElement) =>
  (root.querySelector<HTMLElement>('[autofocus]') ?? root.querySelector<HTMLElement>('button, input, select, textarea, [tabindex]'))?.focus();

Object.assign(HTMLDialogElement.prototype, {
  showModal(this: HTMLDialogElement) { this.setAttribute('open', ''); focusFirst(this); },
  close(this: HTMLDialogElement) {
    if (!this.hasAttribute('open')) return;
    this.removeAttribute('open');
    // As in the browser, the close event is queued as a task, not fired at once.
    setTimeout(() => this.dispatchEvent(new Event('close')));
  },
});

// jsdom hides [popover] but never matches :popover-open, so show the ones this stand-in opened.
document.head.append(Object.assign(document.createElement('style'), { textContent: '[data-popover-open] { display: block !important; }' }));
const toggle = (el: HTMLElement, open: boolean) => {
  if (el.hasAttribute('data-popover-open') === open) return;
  el.toggleAttribute('data-popover-open', open);
  el.dispatchEvent(Object.assign(new Event('toggle'), { newState: open ? 'open' : 'closed', oldState: open ? 'closed' : 'open' }));
};
Object.assign(HTMLElement.prototype, {
  showPopover(this: HTMLElement) { toggle(this, true); },
  hidePopover(this: HTMLElement) { toggle(this, false); },
  togglePopover(this: HTMLElement) { toggle(this, !this.hasAttribute('data-popover-open')); },
});

// The browser's Escape: cancel on the top modal dialog, light dismiss on an open popover.
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  const pop = document.querySelector<HTMLElement>('[data-popover-open]');
  if (pop) return toggle(pop, false);
  const dialog = [...document.querySelectorAll('dialog[open]')].pop() as HTMLDialogElement | undefined;
  if (!dialog) return;
  const cancel = new Event('cancel', { cancelable: true });
  dialog.dispatchEvent(cancel);
  if (!cancel.defaultPrevented) dialog.close();
});
// A popovertarget button toggles its popover, as in the browser.
document.addEventListener('click', (e) => {
  const id = (e.target as Element).closest?.('[popovertarget]')?.getAttribute('popovertarget');
  const pop = id && document.getElementById(id);
  if (pop) toggle(pop, !pop.hasAttribute('data-popover-open'));
});
