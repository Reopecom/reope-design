import type { ComponentChildren } from 'preact';
import { Icon } from './Button';
import { STATUS_ICONS } from './Message';

export type TagProps = {
  /** A status tag has the status icon and text colour on its tint; neutral and no status are words only. */
  status?: keyof typeof STATUS_ICONS | 'neutral';
  children: ComponentChildren;
} & ({ onRemove?: undefined; removeLabel?: undefined } | { onRemove(): void; removeLabel: string });

/** A short label on a row or a person: a status, a role, a domain. Never colour alone: a status has its icon and words.
 *  With onRemove it ends in a close button, named by removeLabel ("Remove reope.com"). */
export function Tag({ status, children, onRemove, removeLabel }: TagProps) {
  const tone = status && status !== 'neutral' ? status : undefined;
  return (
    <span class={tone ? `tag ${tone}` : 'tag'}>
      {tone && <Icon name={STATUS_ICONS[tone]} />}
      {children}
      {onRemove && <button type="button" class="icon subtle" aria-label={removeLabel} onClick={onRemove}><Icon name="x" /></button>}
    </span>
  );
}
