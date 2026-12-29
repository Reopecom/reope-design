import { expect, it } from 'vitest';
import { render } from '@testing-library/preact';
import { Button, Checkbox, Confirm, Dialog, EmptyState, Field, FilterBar, FirstRunBanner, HelpDrawer, Info, Load, Menu, Message, Onboarding, PageHeader, SaveBar, Segmented, Select, SideNav, Switch, Table, Tabs, Tag, Undo } from '../src/preact';

it('no_component_sets_style', () => {
  const { container } = render(
    <div>
      <Button variant="primary" icon="plus" busy>Add</Button>
      <Field label="Name" hint="Hint" error="Error"><input /></Field>
      <Select label="Level"><option>Level 01</option></Select>
      <Checkbox label="Skip" hint="Hint" />
      <Switch label="On" checked onChange={() => {}} />
      <Segmented label="Period" options={[{ value: 'all', label: 'All time' }]} value="all" onChange={() => {}} />
      <Dialog open title="Export" onClose={() => {}} actions={<Button>Close</Button>}>Body</Dialog>
      <Confirm open title="Delete?" text="Gone." action="Delete setup" onConfirm={() => {}} onCancel={() => {}} />
      <Menu label="More" items={[{ label: 'Rename', onSelect: () => {} }]} />
      <Table rows={[{ id: 'a' }]} columns={[{ header: 'Id', cell: (r: { id: string }) => r.id }]} rowId={(r) => r.id} selectable />
      <Tabs label="Tabs" tabs={[{ id: 'a', label: 'A', panel: 'A' }]} />
      <Message tone="info">Info</Message>
      <FilterBar onApply={() => {}} onClear={() => {}} actions={<Button>Export</Button>} groupBy={<Checkbox label="App" />}><Select label="Org"><option value="">Any</option></Select></FilterBar>
      <Info about="Permissions">Text</Info>
      <Tag status="danger" onRemove={() => {}} removeLabel="Remove">Error</Tag>
      <Load what="the levels" value={null} error="No answer." onRetry={() => {}}>{() => null}</Load>
      <PageHeader title="Members" text="Text" actions={<Button>Add</Button>} />
      <SideNav label="Admin" groups={[{ label: 'Legacy', items: [{ label: 'Clients', href: '/a', icon: 'plug' }, { label: 'Mapping', href: '/b' }] }]} current="/a" />
      <SaveBar count={2} blocked="Add a name" onSave={() => {}} onDiscard={() => {}} />
      <Undo onUndo={() => {}} onClose={() => {}}>Removed Ada.</Undo>
      <EmptyState title="Empty" text="Nothing yet." />
      <Onboarding open variant="panel" steps={[{ title: 'One', text: 'Text' }, { title: 'Two', text: 'Text' }]} finishLabel="Done" onFinish={() => {}} onSkip={() => {}} />
      <FirstRunBanner open does="Does" changes="Changes" onDismiss={() => {}} />
      <HelpDrawer open does="Does" changes="Changes" docsUrl="https://docs.example.com" onOpen={() => {}} onClose={() => {}} />
    </div>,
  );
  expect(document.body.querySelectorAll('[style]')).toHaveLength(0);
  expect(container.innerHTML.length).toBeGreaterThan(500);
});
