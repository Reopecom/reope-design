// The preview pages: each component in both themes, in every state, with sample data. A page calls
// ReopePreviews.show('<Name>'); ?density=compact switches density. The ToolMaker mockup is in toolmaker.tsx.
import { render, type ComponentChildren } from 'preact';
import { useState } from 'preact/hooks';
import { Button, Checkbox, Confirm, Dialog, EmptyState, Field, FilterBar, FirstRunBanner, HelpDrawer, Icon, Info, Load, Menu, Message, Onboarding, PageHeader, SaveBar, Segmented, Select, SideNav, Switch, Table, Tabs, Tag, type Sort, type Step, Undo } from '../src/preact';
import icons from '../src/icons.json';

export { toolmaker } from './toolmaker';

type Door = { mark: string; level: string; wall: string; door: string };
const doors: Door[] = [
  { mark: 'D-104', level: 'Level 01', wall: 'EI 60', door: 'None' },
  { mark: 'D-117', level: 'Level 01', wall: 'EI 60', door: 'EI 30' },
  { mark: 'D-203', level: 'Level 02, plant room mezzanine', wall: 'EI 90', door: 'None' },
];
const columns = [
  { header: 'Mark', cell: (d: Door) => d.mark },
  { header: 'Level', cell: (d: Door) => d.level, clip: true },
  { header: 'Wall', cell: (d: Door) => d.wall, num: true },
  { header: 'Door', cell: (d: Door) => d.door, num: true },
];
const steps: [Step, ...Step[]] = [
  { title: 'Describe a check', text: 'Say what to check in your model, in plain words.' },
  { title: 'Read the result', text: 'The tool reads the model and changes nothing until you press the main button.' },
  { title: 'Fix with one button', text: 'The main button names what it changes. Undo in Revit takes it back.' },
];

const State = ({ name, children }: { name: string; children: ComponentChildren }) => (
  <section class="stack"><h3>{name}</h3><div class="actions">{children}</div></section>
);

function DialogStates() {
  const [open, setOpen] = useState<'' | 'dialog' | 'confirm'>('');
  return (
    <>
      <State name="Closed: the buttons that open them">
        <Button onClick={() => setOpen('dialog')}>Export sheets…</Button>
        <Button onClick={() => setOpen('confirm')}>Delete setup…</Button>
      </State>
      <Dialog open={open === 'dialog'} title="Export 42 sheets" onClose={() => setOpen('')}
        actions={<><Button variant="primary" onClick={() => setOpen('')}>Export 42 sheets</Button><Button onClick={() => setOpen('')}>Cancel</Button></>}>
        <p>The sheets go to C:\Projects\Sample\Sheets as PDF files, one per sheet.</p>
      </Dialog>
      <Confirm open={open === 'confirm'} title="Delete the setup “Room numbers to doors”?" text="It is removed from this computer, and the 2 tasks that use it stop running. You can't undo this."
        action="Delete setup" onConfirm={() => setOpen('')} onCancel={() => setOpen('')} />
    </>
  );
}

function ConfirmStates() {
  const [open, setOpen] = useState(false);
  const [adding, setAdding] = useState(false);
  return (
    <>
    <State name="Closed: the button that opens it">
      <Button onClick={() => setOpen(true)}>Delete setup…</Button>
      <Confirm open={open} title="Delete the setup “Room numbers to doors”?" text="It is removed from this computer, and the 2 tasks that use it stop running. You can't undo this."
        action="Delete setup" onConfirm={() => setOpen(false)} onCancel={() => setOpen(false)} />
    </State>
    <State name="An action that adds: tone primary">
      <Button onClick={() => setAdding(true)}>Add everyone…</Button>
      <Confirm open={adding} tone="primary" title="Add every member to Structural?" text="Adds 42 members. They get its apps when they next start Revit."
        action="Add everyone" onConfirm={() => setAdding(false)} onCancel={() => setAdding(false)} />
    </State>
    </>
  );
}

function UndoStates() {
  const [members, setMembers] = useState(['Ada', 'Bo', 'Cleo']);
  const [gone, setGone] = useState('Dag');
  return (
    <State name="Remove a member to see it name them">
      {members.map((m) => <Tag key={m} removeLabel={`Remove ${m}`} onRemove={() => { setMembers(members.filter((o) => o !== m)); setGone(m); }}>{m}</Tag>)}
      {gone && <Undo key={gone} onUndo={() => { setMembers([...members, gone].sort()); setGone(''); }} onClose={() => setGone('')}>Removed {gone} from Structural.</Undo>}
    </State>
  );
}

function OnboardingStates() {
  const [panel, setPanel] = useState(true);
  const [modal, setModal] = useState(false);
  return (
    <>
      <section class="stack"><h3>Panel, three steps</h3>
        <Onboarding open={panel} variant="panel" steps={steps} finishLabel="Start building" onFinish={() => setPanel(false)} onSkip={() => setPanel(false)} />
        {!panel && <Button onClick={() => setPanel(true)}>Show the intro again</Button>}
      </section>
      <section class="stack"><h3>Panel, one step</h3>
        <Onboarding open variant="panel" steps={[{ title: 'What this tool does', text: 'It checks that doors in fire rated walls have a rating, and changes nothing until you set one.' }]}
          finishLabel="Got it" onFinish={() => {}} onSkip={() => {}} />
      </section>
      <State name="Modal">
        <Button onClick={() => setModal(true)}>Show the intro</Button>
        <Onboarding open={modal} variant="modal" steps={steps} finishLabel="Start building" onFinish={() => setModal(false)} onSkip={() => setModal(false)} />
      </State>
    </>
  );
}

// The same text for the first-run banner and the help drawer, as an app gives both.
const intro = {
  does: 'Checks that doors in fire rated walls have a rating.',
  changes: 'Reads the model and changes nothing until you press Set ratings. Undo in Revit takes the ratings back.',
};
const docsUrl = 'https://docs.example.com/door-ratings#set-ratings';

function FirstRunBannerStates() {
  const [open, setOpen] = useState(true);
  return (
    <>
      <section class="stack"><h3>First run, above the tool's content</h3>
        <FirstRunBanner open={open} {...intro} onDismiss={() => setOpen(false)} />
        {open ? <p>214 doors in fire rated walls.</p> : <Button onClick={() => setOpen(true)}>Show the banner again</Button>}
      </section>
      <section class="stack"><h3>Second run and later: no banner</h3>
        <FirstRunBanner open={false} {...intro} onDismiss={() => {}} />
        <p>214 doors in fire rated walls.</p>
      </section>
    </>
  );
}

/** A small tool: title bar with Help, and the drawer over the content below it, so Help stays in reach. */
function HelpTool({ initiallyOpen = false }: { initiallyOpen?: boolean }) {
  const [help, setHelp] = useState(initiallyOpen);
  return (
    <div class="tool">
      <div class="bar"><h1>Door ratings</h1><span class="end"><Button variant="subtle" icon="circle-help" aria-label="Help" aria-expanded={help} onClick={() => setHelp(true)} /></span></div>
      <div class="tool-body">
        <div class="stack">
          <Field label="Prefix"><input value="D-" /></Field>
          <p>214 doors in fire rated walls. 15 need a rating.</p>
        </div>
        <HelpDrawer open={help} {...intro} docsUrl={docsUrl} onOpen={() => setHelp(true)} onClose={() => setHelp(false)} />
      </div>
    </div>
  );
}

function HelpDrawerStates() {
  const [dialog, setDialog] = useState(false);
  return (
    <>
      <section class="stack"><h3>Closed: Help or F1 opens it</h3><HelpTool /></section>
      <section class="stack"><h3>Open</h3><HelpTool initiallyOpen /></section>
      <State name="In a dialog: Escape closes the drawer, not the dialog">
        <Button onClick={() => setDialog(true)}>Open the tool in a dialog…</Button>
        <Dialog open={dialog} title="Door ratings" onClose={() => setDialog(false)} actions={<Button onClick={() => setDialog(false)}>Close</Button>}>
          <HelpTool />
        </Dialog>
      </State>
    </>
  );
}

/** Under 760 px the list folds into one button. */
function SideNavPage() {
  const [page, setPage] = useState('#usage');
  return (
    <SideNav label="Admin" title={<h2>Northlight Architects</h2>} current={page} onNavigate={setPage} groups={[
      { items: [{ label: 'Members', href: '#members', icon: 'users' }, { label: 'Apps', href: '#apps', icon: 'layout-grid' }, { label: 'Usage', href: '#usage', icon: 'chart-column' }] },
      { label: 'ToolMaker', items: [{ label: 'Billing', href: '#billing', icon: 'scroll-text', end: <Icon name="shield" /> }, { label: 'Usage', href: '#toolmaker', icon: 'sparkles' }] },
    ]} />
  );
}

/** Try again loads for a second and then works; the last one was shown before the failure. */
function LoadStates() {
  const [first, setFirst] = useState<{ levels: string[] | null; error: string | null }>({ levels: null, error: 'The server did not answer. Check your connection.' });
  const retry = () => { setFirst({ levels: null, error: null }); setTimeout(() => setFirst({ levels: ['Level 01', 'Level 02'], error: null }), 1000); };
  const list = (levels: string[]) => <ul>{levels.map((l) => <li key={l}>{l}</li>)}</ul>;
  return (
    <>
      <section class="group"><header><h2>Loading</h2></header><Load what="the levels" value={null} onRetry={() => {}}>{list}</Load></section>
      <section class="group"><header><h2>Failed</h2></header><Load what="the levels" value={first.levels} error={first.error} onRetry={retry}>{list}</Load></section>
      <section class="group"><header><h2>Failed after it was shown</h2></header><Load what="the levels" value={['Level 01']} error="The server did not answer. Check your connection." onRetry={() => {}}>{list}</Load></section>
      <section class="group"><header><h2>Empty</h2></header><Load what="the levels" value={[]} onRetry={() => {}} empty={<EmptyState title="No levels yet" text="Add a level in Revit, then load again." />}>{list}</Load></section>
      <section class="group"><header><h2>Busy</h2></header><Load what="the levels" value={['Level 01']} busy onRetry={() => {}}>{list}</Load></section>
    </>
  );
}

function Levels({ width }: { width?: number }) {
  const [levels, setLevels] = useState([{ name: 'Level 01', height: '0', use: 'Offices' }, { name: 'Level 02', height: '3600', use: 'Offices' }, { name: 'Roof', height: '7200', use: 'Plant' }]);
  const [name, setName] = useState(''), [height, setHeight] = useState(''), [use, setUse] = useState('');
  const taken = levels.some((l) => l.name === name.trim());
  return (
    <section class="group" style={width ? { width } : undefined}><header><h2>Levels, with an add row</h2></header>
      <Table rows={levels} rowId={(l) => l.name} empty="No levels yet."
        add={{
          label: 'Add level', disabled: !name.trim() || taken, note: taken && `${name.trim()} is there already.`,
          onAdd: () => { setLevels([...levels, { name: name.trim(), height: height || '0', use }]); setName(''); setHeight(''); setUse(''); },
        }}
        columns={[
          { header: 'Level', cell: (l) => l.name, add: (form) => <input form={form} aria-label="Level" placeholder="e.g. Level 03" value={name} onInput={(e) => setName(e.currentTarget.value)} /> },
          { header: 'Height (mm)', cell: (l) => l.height, width: 104, narrow: 'below', add: (form) => <input form={form} aria-label="Height (mm)" inputMode="numeric" value={height} onInput={(e) => setHeight(e.currentTarget.value)} /> },
          { header: 'Use', cell: (l) => l.use, width: 160, narrow: 'hide', add: (form) => <input form={form} aria-label="Use" value={use} onInput={(e) => setUse(e.currentTarget.value)} /> },
          { header: 'Actions', hideHeader: true, width: 48, cell: (l) => <Button icon="x" aria-label={`Remove ${l.name}`} onClick={() => setLevels(levels.filter((x) => x !== l))} /> },
        ]} />
    </section>
  );
}

type Run = { id: string; at: string; status: 'danger' | 'success' | 'warning'; result: string; tool: string; project: string; seconds: number; message: string };
const runs: Run[] = [
  { id: 'r3', at: '2026-12-29 14:05', status: 'danger', result: 'Failed', tool: 'Door ratings', project: 'Harbour House', seconds: 12, message: 'The model was closed before the run ended. Nothing was changed.' },
  { id: 'r2', at: '2026-12-29 11:40', status: 'warning', result: '2 skipped', tool: 'Room sync', project: 'Harbour House', seconds: 48, message: '124 rooms were updated. 2 rooms have no number and were skipped.' },
  { id: 'r1', at: '2026-12-28 16:22', status: 'success', result: 'Done', tool: 'Sheet export with a long name', project: 'North Quay, block B', seconds: 7, message: '18 sheets were exported.' },
];

/** The table fits itself: as its room shrinks, Seconds and Project go, and then the message moves under its row. */
function Runs({ width }: { width?: number }) {
  const [open, setOpen] = useState<string | null>(width ? null : 'r2');
  return (
    <section class="group" style={width ? { width } : undefined}><header><h2>Runs, newest first</h2></header>
      <Table rows={runs} rowId={(r) => r.id} onOpen={(r) => setOpen(open === r.id ? null : r.id)}
        detail={(r) => open === r.id && <><p>{r.message}</p><p class="muted">{r.project}, {r.seconds} seconds.</p></>}
        columns={[
          { header: 'Started', cell: (r) => r.at, width: 136 },
          { header: 'Result', cell: (r) => <Tag status={r.status}>{r.result}</Tag>, width: 104 },
          { header: 'Tool', cell: (r) => r.tool, clip: true, width: 160 },
          { header: 'Project', cell: (r) => r.project, clip: true, width: 160, narrow: 'hide' },
          { header: 'Seconds', cell: (r) => r.seconds, num: true, width: 80, narrow: 'hide' },
          { header: 'Message', cell: (r) => r.message, clip: true, narrow: 'below' },
        ]} />
    </section>
  );
}

/** Sorting is the app's: the table shows the sort and asks for a new one. Here Mark and Level sort, Wall and Door do not. */
function SortableTable() {
  const [sort, setSort] = useState<Sort>({ key: 'Level', dir: 'asc' });
  const by = (d: Door) => (sort.key === 'Mark' ? d.mark : d.level);
  const rows = [...doors].sort((a, b) => by(a).localeCompare(by(b)) * (sort.dir === 'asc' ? 1 : -1));
  const sortable = columns.map((c) => ({ ...c, sortable: c.header === 'Mark' || c.header === 'Level' }));
  return (
    <section class="group"><header><h2>Doors, sorted by {sort.key.toLowerCase()}</h2></header>
      <div class="flush scroll-x"><Table rows={rows} columns={sortable} rowId={(d) => d.mark} sort={sort}
        onSort={(key) => setSort((s) => ({ key, dir: s.key === key && s.dir === 'asc' ? 'desc' : 'asc' }))} /></div>
    </section>
  );
}

const periods = [
  { value: '24h', label: 'Last 24 hours' },
  { value: '7d', label: 'Last 7 days' },
  { value: '30d', label: 'Last 30 days' },
  { value: 'all', label: 'All time' },
];

/** Two fields in a panel, one filter on the period row with Group by under it, and one field without a panel. */
function FilterBarStates() {
  const [org, setOrg] = useState('');
  const [period, setPeriod] = useState<string | null>('7d');
  const [one, setOne] = useState<string | null>('7d');
  const [group, setGroup] = useState(new Set(['Org']));
  const flip = (g: string) => setGroup((s) => { const n = new Set(s); n.has(g) ? n.delete(g) : n.add(g); return n; });
  return (
    <section class="stack">
      <FilterBar onApply={() => {}} onClear={() => { setOrg(''); setPeriod('7d'); }} applyLabel="Show"
        period={{ options: periods, value: period, onChange: setPeriod }}
        dates={
          <div class="pair">
            <Field label="From"><input type="date" value="2026-12-11" onInput={() => setPeriod(null)} /></Field>
            <Field label="To"><input type="date" value="2026-12-18" onInput={() => setPeriod(null)} /></Field>
          </div>
        }
        actions={<Button icon="download">Export JSON</Button>}>
        <Select label="Org" value={org} onChange={(e) => setOrg(e.currentTarget.value)}><option value="">Any org</option><option value="nordic">Nordic Build</option></Select>
        <Select label="App"><option value="">Any app</option><option>Door ratings</option></Select>
      </FilterBar>
      <h3>One filter, which applies at once</h3>
      <FilterBar onApply={() => {}} onClear={() => setOne('7d')} period={{ options: periods, value: one, onChange: setOne }}
        actions={<Select label="Org"><option value="">Any org</option><option>Nordic Build</option></Select>} />
      <div class="groupby" role="group" aria-label="Group by">
        <span aria-hidden="true">Group by</span>
        {['Org', 'App', 'Event', 'Day'].map((g) => <Checkbox key={g} label={g} checked={group.has(g)} onChange={() => flip(g)} />)}
      </div>
      <h3>One field that needs Apply</h3>
      <FilterBar applyLabel="Show" onApply={() => {}} onClear={() => {}}><Field label="Run id"><input type="search" /></Field></FilterBar>
    </section>
  );
}

/** An account menu with a Theme group: radio items, one on, and a plain action under them. */
function ThemeMenu() {
  const [theme, setTheme] = useState<'System' | 'Light' | 'Dark'>('System');
  return (
    <State name="Radio items under a group label">
      <span>Signed in as Kim</span>
      <Menu label="Account" icon="users" items={[
        { kind: 'group', label: 'Theme' },
        ...(['System', 'Light', 'Dark'] as const).map((t) => ({ kind: 'radio' as const, label: t, checked: theme === t, onSelect: () => setTheme(t) })),
        { kind: 'group', label: 'Account' },
        { label: 'Sign out', onSelect: () => {} },
      ]} />
    </State>
  );
}

type App = { id: string; name: string; type: string; runs: number };
const apps: App[] = [
  { id: 'door-ratings', name: 'Door ratings', type: 'ToolMaker', runs: 214 },
  { id: 'room-numbers', name: 'Room numbers to doors', type: 'Revit add-in', runs: 1820 },
  { id: 'sheet-export', name: 'Sheet export', type: 'Revit add-in', runs: 96 },
];

/** Master-detail: the list stays beside the detail. The app keeps the open item in the URL (?app=); here it is state.
 *  A narrow split shows the detail as the page, with Back instead of Close. */
function MasterDetail() {
  const [open, setOpen] = useState<string | undefined>('door-ratings');
  const app = apps.find((a) => a.id === open);
  return (
    <div class="split">
      <section class="group"><header><h2>Apps</h2></header>
        <div class="flush"><table><thead><tr><th>App</th><th>Type</th><th class="num">Runs</th></tr></thead><tbody>
          {apps.map((a) => (
            <tr key={a.id} aria-current={a.id === open ? 'true' : undefined}>
              <td><a href={`?app=${a.id}`} onClick={(e) => { e.preventDefault(); setOpen(a.id); }}>{a.name}</a></td><td class="dim">{a.type}</td><td class="num">{a.runs}</td>
            </tr>
          ))}
        </tbody></table></div>
      </section>
      {app ? (
        <section class="group detail" aria-labelledby={`app-${app.id}`}>
          <header>
            <a class="back" href="?" onClick={(e) => { e.preventDefault(); setOpen(undefined); }}>Back to apps</a>
            <h2 id={`app-${app.id}`}>{app.name}</h2>
            <span class="end"><Button variant="subtle" icon="x" class="close" aria-label="Close" onClick={() => setOpen(undefined)} /></span>
          </header>
          <div class="stack">
            <Field label="Name"><input value={app.name} /></Field>
            <Switch label="Self managed" checked onChange={() => {}} />
            <p class="dim">{app.runs} runs in the last 30 days.</p>
          </div>
        </section>
      ) : <EmptyState title="No app open" text="Pick an app in the list to see and change it." />}
    </div>
  );
}

function SegmentedStates() {
  const [period, setPeriod] = useState<string | null>('7d');
  return (
    <>
      <section class="stack"><h3>One chosen</h3><Segmented label="Period" options={periods} value={period} onChange={setPeriod} /></section>
      <section class="stack"><h3>None chosen: people set their own dates</h3><Segmented label="Period" options={periods} value={null} onChange={() => {}} /></section>
      <section class="stack"><h3>Disabled while it loads</h3><Segmented label="Period" options={periods} value="30d" disabled onChange={() => {}} /></section>
    </>
  );
}

/** The same mark on a card in a list, as on a teams page. */
function CardList() {
  const [open, setOpen] = useState('design');
  return (
    <section class="stack"><h3>Cards in a list</h3>
      <ul class="stack">
        {[['design', 'Design', 4], ['site', 'Site', 11], ['bim', 'BIM coordination', 7]].map(([id, name, members]) => (
          <li key={id} class="group" aria-current={id === open ? 'true' : undefined}>
            <a href={`?team=${id}`} onClick={(e) => { e.preventDefault(); setOpen(id as string); }}>{name}</a> <span class="dim">{members} members</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function SwitchStates() {
  const [own, setOwn] = useState(true);
  return (
    <section class="group stack">
      <Switch label="Self managed" checked={own} onChange={setOwn} />
      <Switch label="Send a weekly report" checked={false} onChange={() => {}} />
      <Switch label="Disabled, on" checked disabled onChange={() => {}} />
      <Switch label="Disabled, off" checked={false} disabled onChange={() => {}} />
      <Field label="Domain"><input value="example.com" /></Field>
    </section>
  );
}

const previews: Record<string, () => ComponentChildren> = {
  Button: () => (
    <>
      <State name="Variants"><Button variant="primary">Set all 15 ratings</Button><Button>Run again</Button><Button variant="subtle">Export the list</Button><Button variant="danger">Delete setup</Button></State>
      <State name="With an icon, and icon only"><Button icon="download">Export CSV</Button><Button variant="subtle" icon="settings" aria-label="Settings" /><Button variant="subtle" icon="circle-help" aria-label="Help" /></State>
      <State name="Busy and disabled"><Button variant="primary" busy>Setting 15 ratings…</Button><Button variant="primary" disabled>Set all 15 ratings</Button><Button disabled>Run again</Button></State>
    </>
  ),
  Field: () => (
    <>
      <Field label="Setup name"><input value="Room numbers to doors" /></Field>
      <Field label="Within" hint="How far a door can be from a room and still match."><input value="10" inputMode="numeric" class="num" /></Field>
      <Field label="Within" error="Enter a distance from 1 to 1000 mm."><input value="0" inputMode="numeric" class="num" /></Field>
      <Field label="Disabled"><input value="Read only while it runs" disabled /></Field>
    </>
  ),
  Select: () => (
    <>
      <Select label="Copy from"><option>Rooms</option><option>Spaces</option><option>Areas</option></Select>
      <Select label="Copy to" error="Pick what to copy to."><option>Choose…</option><option>Doors</option></Select>
      <Select label="Disabled" disabled><option>Nearest element</option></Select>
    </>
  ),
  Checkbox: () => (
    <div>
      <Checkbox label="Skip elements that already have a value" checked />
      <Checkbox label="Skip in-place families" />
      <Checkbox label="Clear values with no match" hint="Empties the value on doors with no room. Undo in Revit takes it back." />
      <Checkbox label="Disabled" disabled />
    </div>
  ),
  Icon: () => (
    <State name="Every icon in reope.css, by name">
      {icons.map((n) => <span key={n} class="tag" style={{ gap: 'var(--reope-space-1-5)' }}><Icon name={n} />{n}</span>)}
    </State>
  ),
  Dialog: () => <DialogStates />,
  Confirm: () => <ConfirmStates />,
  SaveBar: () => (
    <>
      <State name="Changes to save"><SaveBar count={3} onSave={() => {}} onDiscard={() => {}} /></State>
      <State name="Not ready to save"><SaveBar count={1} blocked="Every document needs a description" onSave={() => {}} onDiscard={() => {}} /></State>
      <State name="Saving"><SaveBar busy action="Save setup" onSave={() => {}} onDiscard={() => {}} /></State>
    </>
  ),
  Undo: () => <UndoStates />,
  Menu: () => (
    <>
      <State name="Closed; open it with its button or the keyboard">
        <span>Room numbers to doors</span>
        <Menu label="More actions for Room numbers to doors" items={[{ label: 'Rename setup', onSelect: () => {} }, { label: 'Duplicate setup', onSelect: () => {} }, { label: 'Delete setup…', onSelect: () => {}, danger: true }]} />
      </State>
      <ThemeMenu />
    </>
  ),
  Table: () => (
    <>
      <section class="group"><header><h2>Doors, read only</h2></header><div class="flush scroll-x"><Table rows={doors} columns={columns} rowId={(d) => d.mark} /></div></section>
      <section class="group"><header><h2>Doors, selectable</h2></header><Table rows={doors} columns={columns} rowId={(d) => d.mark} selectable /></section>
      <SortableTable />
      <Runs />
      <Runs width={360} />
      <Levels />
      <Levels width={320} />
    </>
  ),
  Tabs: () => (
    <Tabs label="Setup" tabs={[
      { id: 'elements', label: 'Elements', panel: <p>Copy from rooms to doors, matched by the nearest element.</p> },
      { id: 'parameters', label: 'Parameters', panel: <p>4 parameters: Number, Name, Department and Fire compartment.</p> },
      { id: 'tasks', label: 'Tasks', panel: <EmptyState title="No tasks yet" text="Add this setup as a task to run several setups in one go." action={<Button>Add as task</Button>} /> },
    ]} />
  ),
  Message: () => (
    <>
      <Message tone="info">Reads 214 doors. Nothing changes until you set ratings.</Message>
      <Message tone="warning">15 doors need a rating. <a href="#">Show all in model</a></Message>
      <Message tone="success">Linked 176 of 182 doors. 6 have no room within 10 mm and were left as they were. Undo in Revit takes back the whole run.</Message>
      <Message tone="danger">Not run, and nothing changed. Fix Within, then run again.</Message>
    </>
  ),
  EmptyState: () => (
    <section class="group"><EmptyState title="No tasks yet" text="Add this setup as a task to run several setups in one go." action={<Button>Add as task</Button>} /></section>
  ),
  Load: () => <LoadStates />,
  PageHeader: () => (
    <div class="stack">
      <PageHeader title="Members" text="People who can open the tools of this org." actions={<Button icon="plus">Add members</Button>} />
      <PageHeader title="Usage" />
      <section class="group stack">
        <PageHeader level={2} title="License keys" text="A mapped key decides a line before its id does." actions={<Button>Scan now</Button>} />
        <p>3 keys are mapped.</p>
        <h3>A section in the stack</h3>
        <p>Its title sits close over its content.</p>
      </section>
    </div>
  ),
  SideNav: () => <SideNavPage />,
  Switch: () => <SwitchStates />,
  Segmented: () => <SegmentedStates />,
  MasterDetail: () => <><MasterDetail /><CardList /></>,
  FilterBar: () => <FilterBarStates />,
  Info: () => (
    <>
      <section class="group">
        <header><h2>Permissions</h2><Info about="Permissions">What this member may do. Permissions from teams and plans can't be changed here.</Info></header>
        <State name="Beside a word"><span>Edit company context</span><Info about="Edit company context">Change what every ToolMaker session knows about the company.</Info></State>
      </section>
    </>
  ),
  Tag: () => (
    <>
      <State name="Status: icon, words and the status colour"><Tag status="danger">Error</Tag><Tag status="warning">Warning</Tag><Tag status="info">Info</Tag><Tag status="success">Signed</Tag></State>
      <State name="Plain and neutral: words only"><Tag>Admin</Tag><Tag status="neutral">Debug</Tag></State>
      <State name="Removable"><Tag onRemove={() => {}} removeLabel="Remove reope.com">reope.com</Tag><Tag onRemove={() => {}} removeLabel="Remove reope.se">reope.se</Tag></State>
    </>
  ),
  Onboarding: () => <OnboardingStates />,
  FirstRunBanner: () => <FirstRunBannerStates />,
  HelpDrawer: () => <HelpDrawerStates />,
};

/** Draws one component's states twice, light and dark, side by side. */
export function show(name: string) {
  const query = new URLSearchParams(location.search);
  document.documentElement.dataset.density = query.get('density') ?? 'comfortable';
  const states = previews[name];
  const root = document.body.appendChild(document.createElement('div'));
  render(
    <main class="preview">
      <h1>{name} <span class="muted">(sample data)</span></h1>
      <div class="themes">
        {(['light', 'dark'] as const).map((t) => (
          <div data-theme={t} class="stack" key={t}><h2>{t === 'light' ? 'Light' : 'Dark'}</h2>{states()}</div>
        ))}
      </div>
    </main>,
    root,
  );
}
