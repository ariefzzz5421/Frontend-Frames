/* Frontend Frames · Customize panel
   Personalization lives in memory only — nothing is stored, so every
   refresh starts again from the defaults below. (Theme and language
   have their own separate storage and are not touched here.) */
(() => {
  'use strict';

  const DEFAULTS = { name: '', accent: 'blue', density: 'comfort', insights: true, langs: true, motion: true };
  const state = { ...DEFAULTS };

  /* null = leave the --color-accent token from tokens.css in charge */
  const ACCENTS = {
    blue: null,
    crimson: 'oklch(58% 0.2 24)',
    emerald: 'oklch(58% 0.155 158)',
    amber: 'oklch(64% 0.15 72)'
  };
  const SWATCHES = [
    ['blue', 'Blue', 'oklch(43% 0.18 263)'],
    ['crimson', 'Crimson', ACCENTS.crimson],
    ['emerald', 'Emerald', ACCENTS.emerald],
    ['amber', 'Amber', ACCENTS.amber]
  ];

  const root = document.documentElement;
  const openButton = document.getElementById('customize-open');

  /* ————— Sidebar greeting (under the brand block) ————— */
  const brand = document.querySelector('.sidebar .sidebar-brand');
  const greeting = document.createElement('p');
  greeting.className = 'customize-greeting';
  greeting.hidden = true;
  greeting.append('Curated for ');
  const greetingName = document.createElement('span');
  greeting.append(greetingName);
  if (brand) brand.after(greeting);

  /* ————— Panel DOM ————— */
  const scrim = document.createElement('div');
  scrim.className = 'customize-scrim';
  scrim.setAttribute('aria-hidden', 'true');

  const panel = document.createElement('aside');
  panel.className = 'customize-panel';
  panel.id = 'customize-panel';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-modal', 'true');
  panel.setAttribute('aria-labelledby', 'customize-title');
  panel.hidden = true;
  panel.innerHTML = `
    <div class="customize-head">
      <div>
        <p class="micro">Personalize</p>
        <h2 id="customize-title">Customize</h2>
        <p class="customize-hello" id="customize-hello">Make this issue yours.</p>
      </div>
      <button class="prompt-close" type="button" id="customize-close" aria-label="Close customize panel">&times;</button>
    </div>
    <div class="customize-body">
      <div class="customize-field">
        <label class="micro" for="customize-name">Your name</label>
        <input class="customize-input" id="customize-name" type="text" autocomplete="off" maxlength="40" placeholder="e.g. Alex">
      </div>
      <div class="customize-field">
        <p class="micro" id="customize-accent-label">Accent color</p>
        <div class="customize-swatches" role="group" aria-labelledby="customize-accent-label"></div>
      </div>
      <div class="customize-field">
        <p class="micro" id="customize-density-label">Density</p>
        <div class="customize-segment" role="group" aria-labelledby="customize-density-label">
          <button type="button" data-density="comfort" aria-pressed="true">Comfort</button>
          <button type="button" data-density="compact" aria-pressed="false">Compact</button>
        </div>
      </div>
      <div class="customize-field">
        <p class="micro">Display</p>
        <div>
          <div class="customize-toggle">
            <span class="toggle-text"><span class="toggle-name">AI summaries</span><span class="toggle-hint">Insight blocks on every story</span></span>
            <button class="customize-switch" type="button" role="switch" data-toggle="insights" aria-checked="true" aria-label="AI summaries"></button>
          </div>
          <div class="customize-toggle">
            <span class="toggle-text"><span class="toggle-name">Languages</span><span class="toggle-hint">Language showcase in the sidebar</span></span>
            <button class="customize-switch" type="button" role="switch" data-toggle="langs" aria-checked="true" aria-label="Languages"></button>
          </div>
          <div class="customize-toggle">
            <span class="toggle-text"><span class="toggle-name">Motion</span><span class="toggle-hint">Autoplay on the animation studies</span></span>
            <button class="customize-switch" type="button" role="switch" data-toggle="motion" aria-checked="true" aria-label="Motion"></button>
          </div>
        </div>
      </div>
      <p class="customize-note micro">Session only &middot; resets on refresh</p>
    </div>`;
  document.body.append(scrim, panel);

  const hello = panel.querySelector('#customize-hello');
  const nameInput = panel.querySelector('#customize-name');
  const closeButton = panel.querySelector('#customize-close');

  const swatchWrap = panel.querySelector('.customize-swatches');
  const swatchButtons = SWATCHES.map(([key, label, color]) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'customize-swatch';
    button.dataset.accent = key;
    button.style.background = color;
    button.title = label;
    button.setAttribute('aria-label', `${label} accent`);
    button.setAttribute('aria-pressed', String(key === state.accent));
    button.addEventListener('click', () => { state.accent = key; applyAccent(); syncControls(); });
    swatchWrap.append(button);
    return button;
  });

  const densityButtons = [...panel.querySelectorAll('[data-density]')];
  densityButtons.forEach(button => button.addEventListener('click', () => {
    state.density = button.dataset.density;
    applyDensity();
    syncControls();
  }));

  const toggleButtons = [...panel.querySelectorAll('[data-toggle]')];
  toggleButtons.forEach(button => button.addEventListener('click', () => {
    const key = button.dataset.toggle;
    state[key] = !state[key];
    applyToggle(key);
    syncControls();
  }));

  nameInput.addEventListener('input', () => { state.name = nameInput.value; applyName(); });

  /* ————— Apply ————— */
  function applyName() {
    const name = state.name.trim();
    greeting.hidden = !name;
    greetingName.textContent = name;
    hello.textContent = name ? `Hi, ${name} — make it yours.` : 'Make this issue yours.';
  }

  function applyAccent() {
    const value = ACCENTS[state.accent];
    if (value) root.style.setProperty('--color-accent', value);
    else root.style.removeProperty('--color-accent');
  }

  function applyDensity() {
    const compact = state.density === 'compact';
    document.querySelectorAll('.stories, .anim-grid').forEach(grid => grid.classList.toggle('is-compact', compact));
  }

  function applyToggle(key) {
    if (key === 'insights') {
      document.querySelectorAll('.story-insight, .anim-insight').forEach(el => { el.style.display = state.insights ? '' : 'none'; });
    } else if (key === 'langs') {
      document.querySelectorAll('.nav-group').forEach(group => {
        const label = group.querySelector('.nav-label');
        if (label && label.textContent.trim() === 'Languages') group.style.display = state.langs ? '' : 'none';
      });
    } else if (key === 'motion') {
      document.querySelectorAll('.anim-media video').forEach(video => {
        if (state.motion) {
          video.setAttribute('autoplay', '');
          const played = video.play();
          if (played) played.catch(() => {});
        } else {
          video.removeAttribute('autoplay');
          video.pause();
        }
      });
    }
  }

  function syncControls() {
    swatchButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.accent === state.accent)));
    densityButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.density === state.density)));
    toggleButtons.forEach(button => button.setAttribute('aria-checked', String(state[button.dataset.toggle])));
  }

  /* ————— Open / close ————— */
  let closeTimer = 0;
  function openPanel() {
    /* on mobile the button lives inside the drawer — close it first */
    if (document.body.dataset.drawer === 'open') document.getElementById('drawer-backdrop')?.click();
    clearTimeout(closeTimer);
    panel.hidden = false;
    requestAnimationFrame(() => { document.body.dataset.customize = 'open'; });
    openButton?.setAttribute('aria-expanded', 'true');
    closeButton.focus();
  }
  function closePanel() {
    delete document.body.dataset.customize;
    openButton?.setAttribute('aria-expanded', 'false');
    closeTimer = setTimeout(() => { panel.hidden = true; }, 320);
    openButton?.focus();
  }
  openButton?.setAttribute('aria-haspopup', 'dialog');
  openButton?.setAttribute('aria-expanded', 'false');
  openButton?.addEventListener('click', openPanel);
  closeButton.addEventListener('click', closePanel);
  scrim.addEventListener('click', closePanel);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && document.body.dataset.customize === 'open') closePanel();
  });

  /* Defaults are the page's natural state; apply once so the controls
     and the page agree even where markup differs from the defaults. */
  applyName();
  applyAccent();
  applyDensity();
  applyToggle('insights');
  applyToggle('langs');
  applyToggle('motion');
  syncControls();
})();
