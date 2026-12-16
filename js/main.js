import * as chat from './chat.js';
import * as store from './store.js';
import clinical from './tools/clinical.js';
import mammography from './tools/mammography.js';
import { forgetPatient } from './api.js';
import * as demo from './demo.js';
import { render } from './view.js';
import * as settings from './settings.js';

const { t } = window.i18n;
const $ = id => document.getElementById(id);

store.load();
store.onChange(render);

// add / open a patient
$('add').onclick = () => { $('pform').reset(); $('pdlg').showModal(); };
$('pcancel').onclick = () => $('pdlg').close();
$('pform').addEventListener('submit', () => {
  const f = Object.fromEntries(new FormData($('pform')));
  store.addOrOpen(f.name, f.phone);
});
$('earlier').onchange = e => { if (e.target.value) store.select(e.target.value); e.target.value = ''; };

// remove (asks once by changing its own label)
$('remove').onclick = async () => {
  const b = $('remove'), p = store.current();
  if (!p) return;
  if (!b.dataset.sure) {
    b.dataset.sure = '1';
    b.textContent = t('Remove {name}? Click again', { name: p.name });
    setTimeout(() => { delete b.dataset.sure; b.textContent = t('Remove patient'); }, 3500);
    return;
  }
  delete b.dataset.sure;
  b.textContent = t('Removing…');
  b.disabled = true;
  try {
    await forgetPatient(p.id);                 // the saved results first: she must not stay behind on the service
    store.remove(p.id);
  } catch {
    store.note(p, 'err', 'She was not removed: the Heimdall service did not answer. Check that it is running, then try again.');
  } finally {
    b.disabled = false;
    b.textContent = t('Remove patient');
  }
};

$('form').onclick = () => $('dlg').showModal();
clinical.initialize({ open: data => chat.send({ clinical: data }) });
mammography.initialize({ send: chat.send, say: chat.say });
chat.initialize();
settings.initialize();
demo.initialize();
import('./api.js').then(async api => {
  const s = await api.sessionState();
  const btn = document.getElementById('signout');
  if (s.auth && btn) { btn.hidden = false; btn.addEventListener('click', api.signOut); }
});

document.addEventListener('langchange', render);
window.addEventListener('resize', () => { clearTimeout(window.__rz); window.__rz = setTimeout(render, 150); });
render();
