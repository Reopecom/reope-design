import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/preact';
import { Button, EmptyState, Message } from '../src/preact';

describe('Message and EmptyState', () => {
  it('a danger message is an alert with an icon, the others are status', () => {
    render(<Message tone="danger">Not run, and nothing changed. Fix Within, then run again.</Message>);
    const m = screen.getByRole('alert');
    expect(m.className).toBe('message danger');
    expect(m.querySelector('.i[data-i="circle-alert"]')).not.toBeNull();
  });

  it.each([['warning', 'triangle-alert'], ['success', 'circle-check'], ['info', 'info']] as const)('%s is a status with its icon', (tone, icon) => {
    render(<Message tone={tone}>Linked 176 of 182 doors.</Message>);
    const m = screen.getByRole('status');
    expect(m.className).toBe(`message ${tone}`);
    expect(m.querySelector(`.i[data-i="${icon}"]`)).not.toBeNull();
  });

  it('an empty state says what to do next', () => {
    render(<EmptyState title="No tasks yet" text="Add this setup as a task to run several setups in one go." action={<Button>Add as task</Button>} />);
    expect(screen.getByRole('heading', { name: 'No tasks yet' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Add as task' }).closest('.empty')).not.toBeNull();
  });
});
