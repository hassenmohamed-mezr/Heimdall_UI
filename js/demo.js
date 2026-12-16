// The demo day: nine made-up patients with recorded results, for showing the screen without preparing anything.
import { loadDemo, removeDemo } from './api.js';
import * as store from './store.js';

const $ = id => document.getElementById(id);

function message(text, bad = false) {
  $('dmsg').textContent = text;
  $('dmsg').className = 'note' + (bad ? ' bad' : '');
}

async function load(button) {
  const label = button.textContent;
  button.disabled = true;
  button.textContent = 'Loading…';
  try {
    const { patients } = await loadDemo();
    store.loadDemo(patients);
    message(patients.length + ' demo patients are on today’s horizon.');
    if ($('sdlg').open) $('sdlg').close();
  } catch {
    message('The demo day could not be loaded. Check that Heimdall is running.', true);
    if (!$('sdlg').open) $('settings').click();
  } finally {
    button.disabled = false;
    button.textContent = label;
  }
}

export function initialize() {
  $('demo-start').onclick = e => load(e.currentTarget);
  $('demo-load').onclick = e => load(e.currentTarget);
  $('demo-clear').onclick = async () => {
    try {
      await removeDemo();
      store.removeDemo();
      message('The demo patients were removed.');
    } catch {
      message('They were not removed: the Heimdall service did not answer.', true);
    }
  };
}
