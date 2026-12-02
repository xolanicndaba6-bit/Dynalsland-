const moduleDefaults = {
  music: true,
  charging: true,
  notifications: true,
  timer: true,
};

const moduleLabels = {
  music: 'Music ready',
  charging: 'Charging updates',
  notifications: 'Notifications on',
  timer: 'Timer ready',
};

const moduleStatusLabels = {
  music: 'Now playing',
  charging: 'Battery moments',
  notifications: 'Never miss a thing',
  timer: 'Every second counts',
};

const defaultAccentColor = '#a56cff';

const readStoredBool = (key, fallback) => {
  const stored = localStorage.getItem(key);
  return stored === null ? fallback : stored === 'true';
};

const getEnabledModules = () => Object.keys(moduleDefaults).filter((name) =>
  readStoredBool(`dynalsland-module-${name}`, moduleDefaults[name]),
);

function renderIsland() {
  const islandTitle = document.querySelector('#island-title');
  const islandState = document.querySelector('#island-state');
  if (!islandTitle || !islandState) return;

  const enabledModules = getEnabledModules();
  islandTitle.textContent = 'Dynalsland';
  islandState.textContent = enabledModules.length
    ? moduleLabels[enabledModules[0]]
    : 'Your island is taking a break';
}

function setupHome() {
  const enableButton = document.querySelector('#enable-app');
  const enableStatus = document.querySelector('#enable-status');
  if (enableButton && enableStatus) {
    const renderEnabledState = () => {
      const enabled = readStoredBool('dynalsland-enabled', false);
      enableButton.setAttribute('aria-pressed', String(enabled));
      enableButton.classList.toggle('is-enabled', enabled);
      enableButton.querySelector('span:nth-child(2)').textContent = enabled
        ? 'Preview is running'
        : 'Start live preview';
      enableStatus.textContent = enabled
        ? 'The island preview is active in this app'
        : 'Preview the island in this app';
    };

    enableButton.addEventListener('click', () => {
      const enabled = !readStoredBool('dynalsland-enabled', false);
      localStorage.setItem('dynalsland-enabled', String(enabled));
      renderEnabledState();
    });
    renderEnabledState();
  }

  document.querySelectorAll('[data-module-status]').forEach((status) => {
    const module = status.getAttribute('data-module-status');
    if (!module || !(module in moduleStatusLabels)) return;
    const enabled = readStoredBool(`dynalsland-module-${module}`, moduleDefaults[module]);
    status.textContent = enabled ? moduleStatusLabels[module] : 'Turned off';
    status.classList.toggle('is-muted', !enabled);
  });
}

function setupModules() {
  document.querySelectorAll('[data-module]').forEach((toggle) => {
    const module = toggle.getAttribute('data-module');
    if (!module || !(module in moduleDefaults)) return;

    toggle.checked = readStoredBool(`dynalsland-module-${module}`, moduleDefaults[module]);
    toggle.addEventListener('change', () => {
      localStorage.setItem(`dynalsland-module-${module}`, String(toggle.checked));
      renderIsland();
    });
  });
}

function setupCustomization() {
  const settings = [
    { id: 'island-size', key: 'dynalsland-island-size', output: 'island-size-value', variable: '--island-size', suffix: ' px' },
    { id: 'island-position', key: 'dynalsland-island-position', output: 'island-position-value', variable: '--island-offset', suffix: ' px' },
    { id: 'island-radius', key: 'dynalsland-island-radius', output: 'island-radius-value', variable: '--island-radius', suffix: ' px' },
  ];

  settings.forEach(({ id, key, output, variable, suffix }) => {
    const slider = document.getElementById(id);
    const value = document.getElementById(output);
    if (!(slider instanceof HTMLInputElement) || !value) return;

    const storedValue = localStorage.getItem(key);
    const stored = storedValue === null ? Number.NaN : Number(storedValue);
    if (Number.isFinite(stored) && stored >= Number(slider.min) && stored <= Number(slider.max)) {
      slider.value = String(stored);
    }

    const update = () => {
      const nextValue = Number(slider.value);
      document.documentElement.style.setProperty(variable, `${nextValue}${suffix.trim()}`);
      value.textContent = `${nextValue}${suffix}`;
      localStorage.setItem(key, String(nextValue));
    };

    slider.addEventListener('input', update);
    update();
  });

  const accentKey = 'dynalsland-accent-color';
  const picker = document.querySelector('#accent-color-picker');
  const output = document.querySelector('#accent-color-value');
  const swatches = document.querySelectorAll('[data-accent-color]');
  if (!(picker instanceof HTMLInputElement) || !output || swatches.length === 0) return;

  const storedAccent = localStorage.getItem(accentKey);
  const initialAccent = storedAccent && /^#[\da-f]{6}$/i.test(storedAccent)
    ? storedAccent
    : defaultAccentColor;

  const applyAccent = (color) => {
    document.documentElement.style.setProperty('--island-accent', color);
    picker.value = color;
    output.textContent = color.toUpperCase();
    swatches.forEach((swatch) => {
      const selected = swatch.getAttribute('data-accent-color')?.toLowerCase() === color.toLowerCase();
      swatch.classList.toggle('is-selected', selected);
      swatch.setAttribute('aria-pressed', String(selected));
    });
    localStorage.setItem(accentKey, color);
  };

  swatches.forEach((swatch) => {
    swatch.addEventListener('click', () => {
      const color = swatch.getAttribute('data-accent-color');
      if (color && /^#[\da-f]{6}$/i.test(color)) applyAccent(color);
    });
  });
  picker.addEventListener('input', () => applyAccent(picker.value));
  applyAccent(initialAccent);
}

function setupUnlockAnimations() {
  const visual = document.querySelector('#unlock-visual');
  const status = document.querySelector('#unlock-status');
  if (!visual || !status) return;

  document.querySelectorAll('[data-unlock]').forEach((button) => {
    button.addEventListener('click', () => {
      const mode = button.getAttribute('data-unlock');
      if (mode !== 'face' && mode !== 'fingerprint') return;

      document.querySelectorAll('[data-unlock]').forEach((item) => {
        item.disabled = true;
      });
      visual.classList.remove('scanning', 'rippling');
      void visual.offsetWidth;
      visual.classList.add(mode === 'face' ? 'scanning' : 'rippling');
      status.textContent = mode === 'face'
        ? 'Scanning animation in progress…'
        : 'Fingerprint ripple in progress…';

      window.setTimeout(() => {
        visual.classList.remove('scanning', 'rippling');
        status.textContent = 'Demo animation complete — no device unlock was performed.';
        document.querySelectorAll('[data-unlock]').forEach((item) => {
          item.disabled = false;
        });
      }, 2200);
    });
  });
}

renderIsland();
setupHome();
setupModules();
setupCustomization();
setupUnlockAnimations();
