import { THEMES, currentTheme, applyTheme } from './theme.js';

// The theme page: a radio card per theme. Picking one applies it at once (the
// page itself is the preview) and saves it for the site.
const form = document.getElementById('themeForm');
const label = document.getElementById('themeCurrent');
const radios = Array.from(form.querySelectorAll('input[name="theme"]'));

const show = () => {
  const now = currentTheme();
  radios.forEach((r) => { r.checked = r.value === now; });
  label.textContent = THEMES.find((t) => t.id === now).name;
};

radios.forEach((r) => r.addEventListener('change', () => {
  applyTheme(r.value);
  show();
}));

show();
