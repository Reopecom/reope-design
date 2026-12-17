import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/preact';
import { Onboarding } from '../src/preact';

const steps: Parameters<typeof Onboarding>[0]['steps'] = [
  { title: 'Describe a check', text: 'Say what to check in plain words.' },
  { title: 'Read the result', text: 'The tool reads your model and changes nothing.' },
  { title: 'Fix with one button', text: 'Undo in Revit takes every change back.' },
];
const setup = (variant: 'panel' | 'modal', more: Partial<Parameters<typeof Onboarding>[0]> = {}) => {
  const onFinish = vi.fn(), onSkip = vi.fn();
  const props = { open: true, variant, steps, finishLabel: 'Start building', onFinish, onSkip, ...more };
  const view = render(<Onboarding {...props} />);
  return { onFinish, onSkip, props, view };
};
const next = () => fireEvent.click(screen.getByRole('button', { name: 'Next' }));

describe.each(['panel', 'modal'] as const)('Onboarding as a %s', (variant) => {
  it('shows step 1 of 3 with no Back', () => {
    setup(variant);
    expect(screen.getByText('Step 1 of 3')).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Describe a check' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Back' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Skip' })).toBeTruthy();
  });

  it('Next and Back move one step, and focus goes to the new title', () => {
    setup(variant);
    next();
    expect(screen.getByText('Step 2 of 3')).toBeTruthy();
    expect(document.activeElement).toBe(screen.getByRole('heading', { name: 'Read the result' }));
    fireEvent.click(screen.getByRole('button', { name: 'Back' }));
    expect(screen.getByText('Step 1 of 3')).toBeTruthy();
    expect(document.activeElement).toBe(screen.getByRole('heading', { name: 'Describe a check' }));
  });

  it('the last step finishes with the finish label', () => {
    const { onFinish, onSkip } = setup(variant);
    next();
    next();
    expect(screen.queryByRole('button', { name: 'Next' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Start building' }));
    expect(onFinish).toHaveBeenCalledOnce();
    expect(onSkip).not.toHaveBeenCalled();
  });

  it('Skip works on any step', () => {
    const { onFinish, onSkip } = setup(variant);
    next();
    fireEvent.click(screen.getByRole('button', { name: 'Skip' }));
    expect(onSkip).toHaveBeenCalledOnce();
    expect(onFinish).not.toHaveBeenCalled();
  });

  it('reopening starts at step 1', () => {
    const { props, view } = setup(variant);
    next();
    view.rerender(<Onboarding {...props} open={false} />);
    expect(screen.queryByText(/Step \d of 3/)).toBeNull();
    view.rerender(<Onboarding {...props} open />);
    expect(screen.getByText('Step 1 of 3')).toBeTruthy();
  });

  it('a single step shows no progress and no Back', () => {
    setup(variant, { steps: [{ title: 'What this tool does', text: 'It checks door fire ratings.' }], finishLabel: 'Got it' });
    expect(screen.queryByText(/Step \d/)).toBeNull();
    expect(screen.queryByRole('button', { name: 'Back' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Got it' })).toBeTruthy();
  });
});

describe('Onboarding variants', () => {
  it('the panel is an inline region that does not take focus on first show', () => {
    render(<button>Before</button>);
    screen.getByRole('button', { name: 'Before' }).focus();
    setup('panel');
    expect(screen.getByRole('region', { name: 'Describe a check' })).toBeTruthy();
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Before' }));
  });

  it('the modal is a dialog; Escape skips and focus goes back', async () => {
    render(<button>Show intro</button>);
    const opener = screen.getByRole('button', { name: 'Show intro' });
    opener.focus();
    const { onSkip, props, view } = setup('modal');
    const dialog = screen.getByRole('dialog', { name: 'Describe a check' });
    expect(dialog.tagName).toBe('DIALOG');
    expect(dialog.contains(document.activeElement)).toBe(true);
    fireEvent.keyDown(document.activeElement!, { key: 'Escape' });
    await waitFor(() => expect(onSkip).toHaveBeenCalledOnce());
    view.rerender(<Onboarding {...props} open={false} />);
    expect(document.activeElement).toBe(opener);
  });
});
