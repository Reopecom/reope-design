import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/preact';
import { FirstRunBanner } from '../src/preact';

const text = { does: 'Checks that doors in fire rated walls have a rating.', changes: 'Changes nothing until you press Set ratings.' };

describe('FirstRunBanner', () => {
  it('banner_got_it_raises_dismiss', () => {
    const onDismiss = vi.fn();
    render(<FirstRunBanner open {...text} onDismiss={onDismiss} />);
    const banner = screen.getByRole('region', { name: 'About this tool' });
    expect(banner.textContent).toContain(text.does);
    expect(banner.textContent).toContain(text.changes);
    fireEvent.click(screen.getByRole('button', { name: 'Got it' }));
    expect(onDismiss).toHaveBeenCalledOnce();
  });

  it('banner_hidden_when_not_first_run', () => {
    render(<FirstRunBanner open={false} {...text} onDismiss={() => {}} />);
    expect(screen.queryByRole('region', { name: 'About this tool' })).toBeNull();
    expect(screen.queryByText(text.does)).toBeNull();
  });

  it('does not take focus or block the tool', () => {
    render(<button>Run</button>);
    screen.getByRole('button', { name: 'Run' }).focus();
    render(<FirstRunBanner open {...text} onDismiss={() => {}} />);
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Run' }));
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
