// Mockup: the Onboarding component in a ToolMaker docked pane, with sample data. onboarding-toolmaker.html shows the
// controls and the pane in an iframe, so the pane is a real narrow viewport, as in Revit. The controls talk to the
// pane with postMessage, which works between pages opened from disk.
import { render } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import { Button, Message, Onboarding, Table, type Step } from '../src/preact';

type Theme = 'light' | 'dark';
type Variant = 'panel' | 'modal';
type Command = { theme?: Theme; variant?: Variant; replay?: true };

const steps: [Step, ...Step[]] = [
  { title: 'Describe the tool you need', text: 'Write what to check or change in your model, in plain words. ToolMaker builds the tool and runs it read only first.' },
  { title: 'Read the result', text: 'The result card counts what the tool found. Nothing in the model changes until you press the main button.' },
  { title: 'Fix with one button', text: 'The main button says what it changes, such as “Set all 15 ratings”. Undo in Revit takes every change back.' },
  { title: 'Keep the tools you use', text: 'Save to ribbon puts a tool in the Revit ribbon. My tools lists every tool you saved.' },
];

type Door = { mark: string; level: string; wall: string; door: string };
const doors: Door[] = [
  { mark: 'D-104', level: 'Level 01', wall: 'EI 60', door: 'None' },
  { mark: 'D-117', level: 'Level 01', wall: 'EI 60', door: 'EI 30' },
  { mark: 'D-203', level: 'Level 02, plant room mezzanine', wall: 'EI 90', door: 'None' },
];

function Pane({ start }: { start: { theme: Theme; variant: Variant } }) {
  const [variant, setVariant] = useState(start.variant);
  const [open, setOpen] = useState(true);
  // A new run remounts the intro, so Replay starts at step 1 even while it is open.
  const [run, setRun] = useState(0);
  const replay = () => { setRun((r) => r + 1); setOpen(true); };
  useEffect(() => {
    const on = ({ data }: MessageEvent<Command>) => {
      if (data.theme) document.documentElement.dataset.theme = data.theme;
      if (data.variant) setVariant(data.variant);
      if (data.replay) replay();
    };
    addEventListener('message', on);
    return () => removeEventListener('message', on);
  }, []);
  // ToolMaker decides when it is the first run and stores Skip or Start building; this mockup shows it on every load.
  const dismiss = () => setOpen(false);
  return (
    <>
      <header class="bar">
        <span class="logo" role="img" aria-label="Reope" /><h1>ToolMaker</h1>
        <div class="end">
          <Button variant="subtle" icon="plus" aria-label="New tool" />
          <Button variant="subtle" icon="history" aria-label="History" />
          <Button variant="subtle" icon="layout-grid" aria-label="My tools" />
          <Button variant="subtle" icon="circle-help" aria-label="Help" onClick={replay} />
        </div>
      </header>
      <main class="stack">
        <Onboarding key={run} open={open} variant={variant} steps={steps} finishLabel="Start building" onFinish={dismiss} onSkip={dismiss} />
        <p class="said">Check that doors in fire rated walls have a fire rating, and let me fix the ones that don’t.</p>
        <p>The tool compares each door with the wall it sits in. It changes nothing until you set ratings, and Undo in Revit takes them back.</p>
        <section class="group">
          <header><h2>Door fire ratings</h2></header>
          <div class="stack">
            <dl class="figures"><div><dt>Doors checked</dt><dd>214</dd></div><div><dt>No rating</dt><dd>12</dd></div><div><dt>Too low</dt><dd>3</dd></div></dl>
            <Message tone="warning">15 doors need a rating.</Message>
            <div class="actions"><Button variant="primary">Set all 15 ratings from the walls</Button><Button>Run again</Button><Button>Save to ribbon</Button></div>
            <Table rows={doors} rowId={(d) => d.mark} selectable columns={[
              { header: 'Mark', cell: (d) => d.mark },
              { header: 'Level', cell: (d) => d.level, clip: true },
              { header: 'Wall', cell: (d) => d.wall, num: true },
              { header: 'Door', cell: (d) => d.door, num: true },
            ]} />
          </div>
        </section>
      </main>
      <footer>
        <div class="composer">
          <textarea rows={2} aria-label="Message" placeholder="Change this tool or describe a new one. Enter sends, Shift+Enter adds a line." />
          <Button icon="send-horizontal" aria-label="Send" aria-keyshortcuts="Enter" />
        </div>
      </footer>
    </>
  );
}

function Controls({ frame }: { frame: HTMLIFrameElement }) {
  const [theme, setTheme] = useState<Theme>('light');
  const [variant, setVariant] = useState<Variant>('panel');
  const [narrow, setNarrow] = useState(false);
  const send = (c: Command) => frame.contentWindow?.postMessage(c, '*');
  useEffect(() => { document.documentElement.dataset.theme = theme; send({ theme }); }, [theme]);
  useEffect(() => send({ variant }), [variant]);
  useEffect(() => { frame.classList.toggle('narrow', narrow); }, [narrow]);
  const radio = <T extends string>(name: string, value: T, now: T, set: (v: T) => void, label: string) => (
    <label class="check"><input type="radio" name={name} value={value} checked={now === value} onChange={() => set(value)} />{label}</label>
  );
  return (
    <div class="actions controls">
      <fieldset><legend>Theme</legend>{radio('theme', 'light', theme, setTheme, 'Light')}{radio('theme', 'dark', theme, setTheme, 'Dark')}</fieldset>
      <fieldset><legend>Intro shown as</legend>{radio('variant', 'panel', variant, setVariant, 'Panel')}{radio('variant', 'modal', variant, setVariant, 'Modal')}</fieldset>
      <fieldset><legend>Pane width</legend>{radio('width', 'wide', narrow ? 'narrow' : 'wide', () => setNarrow(false), '360 px')}{radio('width', 'narrow', narrow ? 'narrow' : 'wide', () => setNarrow(true), '320 px')}</fieldset>
      <Button variant="primary" onClick={() => send({ replay: true })}>Replay the intro</Button>
    </div>
  );
}

/** onboarding-toolmaker.html: with ?pane it is the pane; otherwise the controls around an iframe of the pane. */
export function toolmaker() {
  const query = new URLSearchParams(location.search);
  const theme = (query.get('t') === 'dark' ? 'dark' : 'light') as Theme;
  const variant = (query.get('variant') === 'modal' ? 'modal' : 'panel') as Variant;
  document.documentElement.dataset.theme = theme;
  document.documentElement.dataset.density = query.get('density') ?? 'comfortable';
  if (query.has('pane')) {
    document.body.replaceChildren();
    document.body.className = 'window';
    render(<Pane start={{ theme, variant }} />, document.body);
    return;
  }
  const frame = document.querySelector<HTMLIFrameElement>('iframe')!;
  frame.src = `${location.pathname.split('/').pop()}?pane&t=${theme}&variant=${variant}&density=${document.documentElement.dataset.density}`;
  render(<Controls frame={frame} />, document.getElementById('controls')!);
}
