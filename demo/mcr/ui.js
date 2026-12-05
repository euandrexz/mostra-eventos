const paths = {
  crown: '<path d="m3 6 4.5 4L12 4l4.5 6L21 6l-2 12H5L3 6Z"/><path d="M5 21h14"/>',
  food: '<path d="M4 10h16M3 14h18M5 18h14M5 10a7 7 0 0 1 14 0M5 18v1a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-1"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
  chart: '<path d="M3 3v18h18M8 16v-4m5 4V8m5 8V5"/>',
  bag: '<path d="M4 8h16l1 13H3L4 8Z"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  kitchen: '<path d="M5 15a4 4 0 0 1 0-8 7 7 0 0 1 14 0 4 4 0 0 1 0 8v5H5v-5Z"/><path d="M5 17h14"/>',
  truck: '<path d="M2 5h13v12H2zM15 9h4l3 4v4h-7"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  tag: '<path d="M3 4h8l10 10-7 7L3 10V4Z"/><circle cx="7.5" cy="8" r="1"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'
};

export const icon = (name) => `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`;
export const escape = (value) => String(value).replace(/[&<>"']/g, (character) => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]
));
export const money = (cents) => new Intl.NumberFormat('pt-BR', {
  style: 'currency', currency: 'BRL'
}).format(cents / 100);
export const button = (label, action, className = 'secondary') =>
  `<button type="button" class="${className}" data-action="${action}">${label}</button>`;
export const option = (label, value = label) => `<option value="${escape(value)}">${escape(label)}</option>`;
export const badge = (label, tone = '') => `<span class="badge ${tone}">${label}</span>`;
export const metric = (label, value, detail) => `<div class="metric"><dt>${label}</dt><dd>${value}<span>${detail}</span></dd></div>`;
export const empty = (message) => `<p class="empty">${message}</p>`;
export const sum = (values) => values.reduce((total, value) => total + value, 0);

// shortcut: stores fictional state on this browser origin. A multi-device demo would use a shared backend.
export function mount({ key, name, product, symbol, roles, initial, view, act }) {
  const app = document.querySelector('#app');
  const feedback = document.querySelector('#feedback');
  const storageKey = `mcr-demo/${key}/1`;
  let state;
  let timer;
  let role = roles[0][0];

  function read() {
    try {
      const saved = localStorage.getItem(storageKey);
      return saved ? JSON.parse(saved) : structuredClone(initial);
    } catch {
      return state ?? structuredClone(initial);
    }
  }

  function announce(message) {
    window.clearTimeout(timer);
    feedback.textContent = message;
    feedback.classList.add('shown');
    timer = window.setTimeout(() => feedback.classList.remove('shown'), 3800);
  }

  function navigate(focus = true) {
    role = roles.find(([id]) => '#' + id === location.hash)?.[0] ?? roles[0][0];
    paint();
    if (focus) {
      window.scrollTo(0, 0);
      document.querySelector('#content').focus({ preventScroll: true });
    }
  }

  function paint() {
    app.innerHTML = `
      <div class="shell">
        <header class="rail">
          <a class="brand" href="#${roles[0][0]}">
            <span class="mark">${icon(symbol)}</span><span><strong>${name}</strong><small>${product}</small></span>
          </a>
          <nav aria-label="Ambientes da demonstração">
            ${roles.map(([id, label, glyph]) => `<a href="#${id}" ${role === id ? 'aria-current="page"' : ''}>${icon(glyph)}<span>${label}</span></a>`).join('')}
          </nav>
          <div class="rail-foot">
            <a href="../../demos/">Todas as demos ${icon('arrow')}</a>
            ${button('Reiniciar simulação', 'reset', 'quiet')}
            <span>MCR SYSTEMS</span>
          </div>
        </header>
        <div class="work">
          <div class="top"><span>${roles.find(([id]) => id === role)[1]}</span><span class="demo-label">Demonstração interativa</span></div>
          <main id="content" tabindex="-1">${view(role, state)}</main>
          <footer class="foot"><span>Dados fictícios · Simulação neste navegador</span><a href="../../demos/">Central MCR Systems</a></footer>
        </div>
      </div>`;
  }

  function run(action, fields, source) {
    const next = structuredClone(read());
    if (action === 'reset') {
      try { localStorage.removeItem(storageKey); } catch { /* Session-only storage. */ }
      state = structuredClone(initial);
      paint();
      app.querySelector('[data-action="reset"]').focus();
      announce('Simulação reiniciada.');
      return;
    }
    const result = act(action, fields, next, role);
    if (!result) return;
    if (result.error) {
      const error = source.querySelector('.form-error');
      if (error) error.textContent = result.error;
      announce(result.error);
      return;
    }
    state = next;
    try { localStorage.setItem(storageKey, JSON.stringify(state)); } catch { /* Session-only storage. */ }
    const fromCart = Boolean(source.closest('.shopping'));
    paint();
    const region = fromCart ? app.querySelector('.shopping') : app;
    const replacement = [...(region ?? app).querySelectorAll('[data-action]')]
      .find((control) => control.dataset.action === action);
    const target = result.focus ? document.getElementById(result.focus) : replacement;
    (target ?? document.querySelector('#content')).focus({ preventScroll: !result.focus });
    announce(result.message);
  }

  app.addEventListener('click', (event) => {
    const control = event.target.closest('button[data-action]');
    if (control) run(control.dataset.action, null, control);
  });
  app.addEventListener('submit', (event) => {
    const form = event.target;
    if (!form.dataset.action) return;
    event.preventDefault();
    run(form.dataset.action, new FormData(form), form);
  });
  window.addEventListener('hashchange', () => {
    if (!location.hash || roles.some(([id]) => location.hash === '#' + id)) navigate();
  });
  window.addEventListener('storage', (event) => {
    if (event.key === storageKey || event.key === null) {
      state = event.newValue ? read() : structuredClone(initial);
      // Keep unfinished forms intact while the other tab updates.
      if (!document.activeElement?.closest('form')) paint();
    }
  });
  state = read();
  navigate(false);
}
