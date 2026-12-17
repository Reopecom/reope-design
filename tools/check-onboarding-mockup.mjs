// Clicks through packages/web/previews/onboarding-toolmaker.html in a headless browser with real mouse and key
// events: Next, Back, Skip, finish, Help, Escape in the modal, both themes, the page controls, and overflow at 320 px.
// Run `npm run build` first. Usage: node tools/check-onboarding-mockup.mjs [screenshotDir]
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { launch } from './cdp.mjs';

const page = pathToFileURL(fileURLToPath(new URL('../packages/web/previews/onboarding-toolmaker.html', import.meta.url))).href;
const shots = process.argv[2];
const browser = await launch();
const step = (p) => p.eval(`document.querySelector('.step-count')?.textContent ?? null`);
const focused = (p) => p.eval(`(document.activeElement?.tagName ?? '') + ' ' + (document.activeElement?.textContent?.trim() ?? '')`);
const click = async (p, text) => {
  const sel = await p.eval(`(() => { const b = [...document.querySelectorAll('button')].find((e) => (e.getAttribute('aria-label') ?? e.textContent.trim()) === ${JSON.stringify(text)}); if (!b) return null; b.dataset.hit = '1'; return 'button[data-hit="1"]'; })()`);
  assert.ok(sel, `a button named ${text}`);
  await p.click(sel);
  await p.eval(`document.querySelector('[data-hit]')?.removeAttribute('data-hit')`);
};
const overflow = (p) => p.eval(`[...document.querySelectorAll('body *')].filter((e) => !e.closest('.scroll-x, td.clip') && e.clientWidth > 0
  && e.scrollWidth > e.clientWidth + 1 && ((s) => s.overflowX !== 'visible' || parseFloat(s.borderRightWidth) > 0 || s.backgroundColor !== 'rgba(0, 0, 0, 0)'
  || /^(BUTTON|INPUT|SELECT|TEXTAREA|TD|TH)$/.test(e.tagName))(getComputedStyle(e))).map((e) => e.tagName + '.' + e.className)`);
const log = (s) => console.log(`ok  ${s}`);

try {
  for (const theme of ['light', 'dark']) {
    const ground = theme === 'light' ? 'rgb(244, 244, 242)' : 'rgb(16, 15, 14)';
    // Panel: inline, takes no focus at first, Next/Back move focus to the title, finish and Skip close, Help reopens at step 1.
    let p = await browser.open(`${page}?pane&t=${theme}&variant=panel`, { width: 360, height: 640 });
    assert.equal(await p.eval('getComputedStyle(document.body).backgroundColor'), ground);
    assert.equal(await step(p), 'Step 1 of 4');
    assert.equal(await p.eval(`!!document.querySelector('dialog[open]')`), false);
    assert.equal(await p.eval('document.activeElement === document.body'), true, 'the panel takes no focus');
    assert.equal(await p.eval(`[...document.querySelectorAll('button')].some((b) => b.textContent === 'Back')`), false);
    await click(p, 'Next');
    assert.equal(await step(p), 'Step 2 of 4');
    assert.equal(await focused(p), 'H2 Read the result');
    await click(p, 'Back');
    assert.equal(await step(p), 'Step 1 of 4');
    assert.equal(await focused(p), 'H2 Describe the tool you need');
    for (let i = 0; i < 3; i++) await click(p, 'Next');
    assert.equal(await step(p), 'Step 4 of 4');
    await click(p, 'Start building');
    assert.equal(await p.eval(`!!document.querySelector('.onboarding')`), false, 'finish closes it');
    await click(p, 'Help');
    assert.equal(await step(p), 'Step 1 of 4', 'Help shows it again from step 1');
    await click(p, 'Next');
    await click(p, 'Skip');
    assert.equal(await p.eval(`!!document.querySelector('.onboarding')`), false, 'Skip closes it');
    log(`${theme}: panel Next, Back, finish, Help, Skip`);
    await p.close();

    // Modal: a native modal dialog, focus inside, Escape skips, Help reopens at step 1, finish closes.
    p = await browser.open(`${page}?pane&t=${theme}&variant=modal`, { width: 360, height: 640 });
    assert.equal(await p.eval(`document.querySelector('dialog[open]')?.matches(':modal')`), true);
    assert.equal(await focused(p), 'BUTTON Next', 'focus starts on the main button');
    await click(p, 'Next');
    assert.equal(await step(p), 'Step 2 of 4');
    assert.equal(await focused(p), 'H2 Read the result');
    await p.key('Escape');
    assert.equal(await p.eval(`!!document.querySelector('dialog[open]')`), false, 'Escape closes it');
    await click(p, 'Help');
    assert.equal(await step(p), 'Step 1 of 4');
    for (let i = 0; i < 3; i++) await click(p, 'Next');
    await click(p, 'Start building');
    assert.equal(await p.eval(`!!document.querySelector('dialog[open]')`), false);
    assert.equal(await focused(p), 'BUTTON ', 'focus goes back to Help');
    assert.equal(await p.eval(`document.activeElement.getAttribute('aria-label')`), 'Help');
    log(`${theme}: modal Next, Escape, Help, finish, focus back`);
    await p.close();

    for (const variant of ['panel', 'modal']) {
      p = await browser.open(`${page}?pane&t=${theme}&variant=${variant}`, { width: 320, height: 640 });
      assert.deepEqual(await overflow(p), [], `${theme} ${variant} at 320 px`);
      await p.close();
    }
    log(`${theme}: nothing overflows at 320 px, panel and modal`);
  }

  // The page around the pane: theme, panel or modal, replay and width reach the pane.
  const p = await browser.open(page, { width: 900, height: 820 });
  const frame = async () => {
    const { frameTree } = await p.send('Page.getFrameTree');
    const { executionContextId } = await p.send('Page.createIsolatedWorld', { frameId: frameTree.childFrames[0].frame.id });
    return async (expression) => (await p.send('Runtime.evaluate', { expression, contextId: executionContextId, returnByValue: true, awaitPromise: true })).result.value;
  };
  const clickInFrame = async (text) => {
    const inner = await frame();
    const r = await inner(`(() => { const b = [...document.querySelectorAll('button')].find((e) => e.textContent.trim() === ${JSON.stringify(text)}); const r = b.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()`);
    const o = await p.eval(`(() => { const r = document.querySelector('iframe').getBoundingClientRect(); return { x: r.x + 1, y: r.y + 1 }; })()`);
    for (const type of ['mousePressed', 'mouseReleased']) await p.send('Input.dispatchMouseEvent', { type, x: o.x + r.x, y: o.y + r.y, button: 'left', clickCount: 1 });
    await p.settle();
  };
  await new Promise((r) => setTimeout(r, 500));
  let inner = await frame();
  assert.equal(await inner(`document.querySelector('.step-count').textContent`), 'Step 1 of 4');
  if (shots) await p.screenshot(join(shots, 'mockup-panel-light.png'));
  await p.click('input[name="theme"][value="dark"]');
  inner = await frame();
  assert.equal(await inner('document.documentElement.dataset.theme'), 'dark');
  assert.equal(await p.eval('document.documentElement.dataset.theme'), 'dark');
  await clickInFrame('Next');
  inner = await frame();
  assert.equal(await inner(`document.querySelector('.step-count').textContent`), 'Step 2 of 4');
  if (shots) await p.screenshot(join(shots, 'mockup-panel-dark.png'));
  await p.click('input[name="theme"][value="light"]');
  await p.click('input[name="variant"][value="modal"]');
  inner = await frame();
  assert.equal(await inner(`!!document.querySelector('dialog[open]')`), true, 'modal from the controls');
  assert.equal(await inner(`document.querySelector('.step-count').textContent`), 'Step 2 of 4', 'the step carries over');
  await p.click('button.primary');
  await new Promise((r) => setTimeout(r, 300));
  inner = await frame();
  assert.equal(await inner(`document.querySelector('.step-count').textContent`), 'Step 1 of 4', 'Replay starts at step 1');
  if (shots) await p.screenshot(join(shots, 'mockup-modal-light.png'));
  await p.click('input[name="theme"][value="dark"]');
  if (shots) await p.screenshot(join(shots, 'mockup-modal-dark.png'));
  await p.click('input[name="width"][value="narrow"]');
  assert.equal(await p.eval(`document.querySelector('iframe').offsetWidth`), 320);
  if (shots) await p.screenshot(join(shots, 'mockup-modal-dark-320.png'));
  log('page controls: theme, panel to modal, Replay, 320 px');
  await p.close();
} finally {
  await browser.close();
}
