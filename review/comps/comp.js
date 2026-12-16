// Review only: reads ?t=light|dark&density=compact and draws icons from the CDN.
const query = new URLSearchParams(location.search);
document.documentElement.dataset.theme = query.get('t') || 'light';
document.documentElement.dataset.density = query.get('density') || 'comfortable';
addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('[data-i]').forEach((e) => {
    e.className = 'i';
    e.setAttribute('aria-hidden', 'true');
    e.style.setProperty('--src', `url(https://cdn.jsdelivr.net/npm/lucide-static@1.91.0/icons/${e.dataset.i}.svg)`);
  });
  // The tooltip names the key too: "Send (Enter)", "Run (Enter)".
  const key = (e) => [e.getAttribute('aria-keyshortcuts')?.replace('Control', 'Ctrl').replace('Escape', 'Esc'), e.accessKey && `Alt+${e.accessKey.toUpperCase()}`].filter(Boolean).join(', ');
  document.querySelectorAll('button[aria-label]:not(.day), button[aria-keyshortcuts], button[accesskey]').forEach((e) => {
    const name = e.getAttribute('aria-label') || e.textContent.trim();
    e.title = key(e) ? `${name} (${key(e)})` : name;
  });
  document.querySelectorAll('a[href="#"]').forEach((e) => e.addEventListener('click', (ev) => ev.preventDefault()));
});
