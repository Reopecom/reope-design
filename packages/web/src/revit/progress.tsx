import { effect, signal } from '@preact/signals';
import { useId } from 'preact/hooks';
import { dispatcher, Method } from '@reopecom/web-view-core';
import { webViewSignal } from '@reopecom/web-view-core/signals';
import { Button } from '../preact/Button';
import { Message } from '../preact/Message';

type Progress = { done: number; total: number; label: string };
type End = { message: string; tone: 'info' | 'success' | 'warning' | 'danger' };

const TONES: readonly unknown[] = ['info', 'success', 'warning', 'danger'];
const fields = (value: unknown) => (typeof value === 'object' && value !== null ? (value as Record<string, unknown>) : {});
const count = (n: unknown): n is number => Number.isInteger(n) && (n as number) >= 0;

function parseProgress(value: unknown): Progress | null {
  const { done, total, label = '' } = fields(value);
  return count(done) && count(total) && done <= total && typeof label === 'string' ? { done, total, label } : null;
}

function parseEnd(value: unknown): End | null {
  const { message, tone } = fields(value);
  return typeof message === 'string' && TONES.includes(tone) ? { message, tone: tone as End['tone'] } : null;
}

// The latest valid message from the C# half wins; anything malformed is ignored. Read only: a write would echo back.
const state = signal<Progress | End | null>(null);
const progress = webViewSignal<unknown>('$progress', null);
const end = webViewSignal<unknown>('$progress-end', null);
effect(() => {
  const next = parseProgress(progress.value);
  if (next) state.value = next;
});
effect(() => {
  const next = parseEnd(end.value);
  if (next) state.value = next;
});

/** "Linking doors" at 84 of 182 reads "Linking 84 of 182 doors": the counts go after the first word. */
function words({ done, total, label }: Progress) {
  const [verb, ...rest] = label.split(' ');
  return [verb, `${done} of ${total}`, ...rest].filter(Boolean).join(' ');
}

/** The footer of a running Revit job: how far in words and a bar, with Cancel in place of Close; then the result message.
 *  Pair it with ProgressBridge in Reope.Design.WebView. Renders nothing before the first job. */
export function RevitProgress() {
  const id = useId();
  const current = state.value;
  if (!current) return null;
  if ('message' in current) return <Message tone={current.tone}>{current.message}</Message>;
  return (
    <>
      <div class="progress">
        <span id={id} role="status">{words(current)}</span>
        <progress value={current.done} max={current.total} aria-labelledby={id} />
      </div>
      <div class="end">
        {/* Not webViewCommand: it sends a $cancel on load, which a running host would take as Cancel. */}
        <Button onClick={() => dispatcher.send({ header: '$cancel', method: Method.run, payload: {} })}>Cancel</Button>
      </div>
    </>
  );
}
