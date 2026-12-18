import type { ComponentChildren } from 'preact';
import { Button, Icon } from './Button';

export type FirstRunBannerProps = { open: boolean; does: ComponentChildren; changes: ComponentChildren; onDismiss(): void };

/** A compact banner at the top of the tool on its first run: what the tool does, what it changes, and Got it.
 *  It never blocks and never takes focus. It only displays: the app decides when it is the first run, and stores
 *  Got it (onDismiss) or the first finished run. Give HelpDrawer the same text. */
export function FirstRunBanner({ open, does, changes, onDismiss }: FirstRunBannerProps) {
  if (!open) return null;
  return (
    <section class="message info banner" aria-label="About this tool">
      <Icon name="info" />
      <div><p>{does}</p><p>{changes}</p></div>
      <Button onClick={onDismiss}>Got it</Button>
    </section>
  );
}
