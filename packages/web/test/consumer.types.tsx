// Type test, checked by tsc (test/types.test.mjs), never run: what a consumer of @reopecom/design/preact writes.
import { Button, Checkbox, Confirm, Dialog, Select } from '../src/preact';

export const consumer = (
  <form id="filters">
    <Button type="submit" form="filters" disabled>Show</Button>
    <Button type="reset" variant="subtle">Clear</Button>
    {/* @ts-expect-error a button type is submit, reset or button */}
    <Button type="go">Go</Button>
    <Select label="Org" value="" disabled onChange={(e) => e.currentTarget.value}><option value="">Any org</option></Select>
    <Checkbox label="Unmapped only" checked disabled />
    <Dialog open title="Org saved" onClose={() => {}}>Saved.</Dialog>
    <Confirm open title="Remove the domain?" action="Remove domain" onConfirm={() => {}} onCancel={() => {}}>
      <p>Members who sign in with <b>example.com</b> lose access.</p>
    </Confirm>
  </form>
);
