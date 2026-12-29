import { expect, it } from 'vitest';
import { render, screen } from '@testing-library/preact';
import { Button, PageHeader } from '../src/preact';

it('a page has its title, its text and its buttons', () => {
  render(<PageHeader title="Members" text="Everyone in the org." actions={<Button>Add members</Button>} />);
  expect(screen.getByRole('heading', { level: 1, name: 'Members' })).toBeTruthy();
  expect(screen.getByText('Everyone in the org.')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Add members' })).toBeTruthy();
});

it('a section in a card has a second level title and no empty parts', () => {
  const { container } = render(<PageHeader level={2} title="License keys" />);
  expect(screen.getByRole('heading', { level: 2 })).toBeTruthy();
  expect(container.querySelector('p, .end')).toBeNull();
});
