import type { ComponentChildren } from 'preact';
import { useRef } from 'preact/hooks';
import { Button, Icon } from './Button';

export type LoadProps<T> = {
  /** What loads, as it reads inside a sentence: "the apps". */
  what: string;
  /** What has loaded. Null or undefined until the first answer. */
  value: T | null | undefined;
  /** Why the last try failed and what to do about it. Clear it when a new try starts. */
  error?: string | null;
  /** A new answer is on its way for what is shown, such as after a new filter. */
  busy?: boolean;
  onRetry(): void;
  /** Shown instead of the children when the value is an empty list. */
  empty?: ComponentChildren;
  children: (value: T) => ComponentChildren;
};

/** One read, shown as loading, failed, empty or ready, and never two of them. A failure has Try again. When something
 *  was shown before the failure it stays, under a message that says it may be old. */
export function Load<T>({ what, value, error, busy = false, onRetry, empty, children }: LoadProps<T>) {
  const box = useRef<HTMLDivElement>(null);
  const has = value !== null && value !== undefined;
  const waiting = !has && !error;
  const retry = () => {
    // Try again goes away while it works, so focus waits on the box instead of falling back to the page.
    box.current!.tabIndex = -1;
    box.current!.focus({ preventScroll: true });
    onRetry();
  };
  return (
    <div ref={box} class="load stack" aria-busy={busy || waiting || undefined}>
      {error && (
        <div class="message danger banner" role="alert">
          <Icon name="circle-alert" />
          <div>
            <p>{has ? `Could not refresh ${what}. What you see may be old or incomplete.` : `Could not load ${what}.`}</p>
            <p>{error}</p>
          </div>
          <Button onClick={retry}>Try again</Button>
        </div>
      )}
      {waiting && <p class="loading" role="status">Loading {what}…</p>}
      {has && (empty !== undefined && Array.isArray(value) && value.length === 0 ? empty : children(value))}
    </div>
  );
}
