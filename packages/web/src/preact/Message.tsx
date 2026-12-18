import type { ComponentChildren } from 'preact';
import { Icon } from './Button';

/** The icon for each status, shared by Message and Tag. */
export const STATUS_ICONS = { danger: 'circle-alert', warning: 'triangle-alert', success: 'circle-check', info: 'info' } as const;

/** An inline message on its status tint, with an icon so colour is never the only cue. A danger message is an alert;
 *  the others are announced politely. Say what happened and what to do next, with counts. */
export function Message({ tone, children }: { tone: keyof typeof STATUS_ICONS; children: ComponentChildren }) {
  return (
    <p class={`message ${tone}`} role={tone === 'danger' ? 'alert' : 'status'}>
      <Icon name={STATUS_ICONS[tone]} />
      <span>{children}</span>
    </p>
  );
}

/** Centred in the space it leaves: what is missing and the one thing to do next. */
export function EmptyState({ title, text, action }: { title: string; text: string; action?: ComponentChildren }) {
  return (
    <div class="empty">
      <h3>{title}</h3>
      <p>{text}</p>
      {action}
    </div>
  );
}
