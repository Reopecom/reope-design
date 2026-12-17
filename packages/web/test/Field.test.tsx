import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/preact';
import { Checkbox, Field, Select } from '../src/preact';

describe('Field, Select, Checkbox', () => {
  it('Field_links_error', () => {
    render(<Field label="Within" hint="How far a door can be from a room." error="Enter a distance from 1 to 1000 mm."><input value="0" /></Field>);
    const input = screen.getByLabelText('Within');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    const ids = input.getAttribute('aria-describedby')!.split(' ');
    const texts = ids.map((id) => document.getElementById(id)!.textContent);
    expect(texts).toEqual(['How far a door can be from a room.', 'Enter a distance from 1 to 1000 mm.']);
  });

  it('a valid field is not marked invalid', () => {
    render(<Field label="Name"><input /></Field>);
    const input = screen.getByLabelText('Name');
    expect(input.hasAttribute('aria-invalid')).toBe(false);
    expect(input.hasAttribute('aria-describedby')).toBe(false);
  });

  it('Select is a native select with a label', () => {
    render(<Select label="Copy from" error="Pick a category."><option>Rooms</option><option>Spaces</option></Select>);
    const select = screen.getByLabelText('Copy from') as HTMLSelectElement;
    expect(select.tagName).toBe('SELECT');
    expect(select.options).toHaveLength(2);
    expect(select.getAttribute('aria-invalid')).toBe('true');
  });

  it('Checkbox is a native check box with its label and hint', () => {
    render(<Checkbox label="Clear values with no match" hint="Undo in Revit takes it back." checked />);
    const box = screen.getByRole('checkbox', { name: 'Clear values with no match' });
    expect(box).toHaveProperty('checked', true);
    expect(document.getElementById(box.getAttribute('aria-describedby')!)!.textContent).toBe('Undo in Revit takes it back.');
  });
});
