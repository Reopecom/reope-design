import type { ComponentChildren } from 'preact';
import { useEffect, useId, useRef, useState } from 'preact/hooks';
import { Button } from './Button';
import { Dialog } from './Dialog';

export type Step = { title: string; text: ComponentChildren };

export type OnboardingProps = {
  open: boolean;
  variant: 'panel' | 'modal';
  steps: [Step, ...Step[]];
  finishLabel: string;
  onFinish(): void;
  onSkip(): void;
};

/** A short step-by-step introduction. It only displays: the app decides when it is the first run and stores the
 *  dismissal (onFinish or onSkip). A panel sits in the page and takes no focus; a modal uses Dialog, where Escape skips.
 *  Each open starts at step 1, because the steps unmount while closed. In a panel, Next is not the main button:
 *  the pane keeps its own. */
export function Onboarding(props: OnboardingProps) {
  return props.open ? <Steps {...props} /> : null;
}

function Steps({ variant, steps, finishLabel, onFinish, onSkip }: OnboardingProps) {
  const [at, setAt] = useState(0);
  const moved = useRef(false);
  const title = useRef<HTMLHeadingElement>(null);
  const id = useId();
  // Focus follows the step only after the reader moved, so the panel never takes focus when it first shows.
  useEffect(() => { if (moved.current) title.current?.focus(); }, [at]);
  const go = (to: number) => { moved.current = true; setAt(to); };
  const step = steps[at];
  const last = at === steps.length - 1;
  const progress = steps.length > 1 && <p class="step-count">Step {at + 1} of {steps.length}</p>;
  const skip = <Button variant="subtle" onClick={onSkip}>Skip</Button>;
  const moves = (
    <span class="end">
      {at > 0 && <Button onClick={() => go(at - 1)}>Back</Button>}
      <Button variant={variant === 'modal' ? 'primary' : 'secondary'} autofocus={variant === 'modal'} onClick={() => (last ? onFinish() : go(at + 1))}>{last ? finishLabel : 'Next'}</Button>
    </span>
  );
  if (variant === 'modal')
    return (
      <Dialog open title={step.title} titleRef={title} onClose={onSkip} actions={<div class="onboarding-actions">{skip}{moves}</div>}>
        <div class="onboarding">{progress}<div>{step.text}</div></div>
      </Dialog>
    );
  return (
    <section class="group onboarding" aria-labelledby={`${id}-title`}>
      <header>{progress}<span class="end">{skip}</span></header>
      <h2 id={`${id}-title`} ref={title} tabIndex={-1}>{step.title}</h2>
      <div>{step.text}</div>
      <div class="onboarding-actions">{moves}</div>
    </section>
  );
}
