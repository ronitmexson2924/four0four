/**
 * Page themes. Each theme is a palette (html[data-theme], colours in style.css)
 * inside a family (html[data-family]) that sets the page's structure:
 *   drawcord: light uppercase type, stitched seams and the gold-style cord
 *   studio:   bold sentence-case type, ink outlines and offset shadows
 * The choice is kept on this device. index.html and themes.html apply a saved
 * theme before first paint with the same ids (keep FAMILY_OF in sync there).
 */
export const THEMES = [
  {
    id: 'studio',
    family: 'studio',
    group: 'studio',
    name: 'SkillMantle',
    note: 'Matches skillmantle.com: cream, ink outlines, bold type, and a space black MacBook. The default.'
  },
  {
    id: 'lilac',
    family: 'studio',
    group: 'studio',
    name: 'Lilac',
    note: 'The look from the video: a lilac laptop, pastel cards and a navy button.'
  },
  {
    id: 'silk',
    family: 'drawcord',
    group: 'drawcord',
    name: 'Black Silk',
    note: 'Matte black with a gold cord.'
  },
  {
    id: 'linen',
    family: 'drawcord',
    group: 'drawcord',
    name: 'Linen',
    note: 'Warm, light cloth with a bronze cord.'
  },
  {
    id: 'indigo',
    family: 'drawcord',
    group: 'drawcord',
    name: 'Indigo',
    note: 'Night blue with a steel cord and a silver laptop.'
  },
  {
    id: 'espresso',
    family: 'drawcord',
    group: 'drawcord',
    name: 'Espresso',
    note: 'Dark roast brown with a copper cord.'
  }
];

const STORAGE_KEY = 'sm-theme-v2'; // v2: the SkillMantle look became the default
const DEFAULT = 'studio';
const byId = (id) => THEMES.find((t) => t.id === id);

export function currentTheme() {
  return byId(document.documentElement.dataset.theme) ? document.documentElement.dataset.theme : DEFAULT;
}

export function applyTheme(id) {
  const theme = byId(id) || byId(DEFAULT);
  const root = document.documentElement;
  root.dataset.theme = theme.id;
  root.dataset.family = theme.family;
  try {
    localStorage.setItem(STORAGE_KEY, theme.id);
  } catch {
    // storage unavailable (private mode): the theme still applies for this visit
  }
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = getComputedStyle(root).getPropertyValue('--silk').trim();
  window.dispatchEvent(new CustomEvent('themechange', { detail: { theme: theme.id, family: theme.family } }));
}
