// The demo day: nine made-up patients with recorded results, for showing the screen without preparing anything.
import { loadDemo, removeDemo } from './api.js';
import * as store from './store.js';

const { t } = window.i18n;
const $ = id => document.getElementById(id);

function message(text, bad = false) {
  $('dmsg').textContent = text;
  $('dmsg').className = 'note' + (bad ? ' bad' : '');
}

async function load(button) {
  const label = button.textContent;
  button.disabled = true;
  button.textContent = t('Loading…');
  try {
    const { patients } = await loadDemo();
    store.loadDemo(patients);
    message(t('{n} demo patients are on today’s horizon.', { n: patients.length }));
    if ($('sdlg').open) $('sdlg').close();
  } catch {
    message(t('The demo day could not be loaded. Check that Heimdall is running.'), true);
    if (!$('sdlg').open) $('settings').click();
  } finally {
    button.disabled = false;
    button.textContent = label;
  }
}

export function initialize() {
  document.addEventListener('langchange', () => message(''));
  $('demo-start').onclick = e => load(e.currentTarget);
  $('demo-load').onclick = e => load(e.currentTarget);
  $('demo-clear').onclick = async () => {
    try {
      await removeDemo();
      store.removeDemo();
      message(t('The demo patients were removed.'));
    } catch {
      message(t('They were not removed: the Heimdall service did not answer.'), true);
    }
  };
}
