import * as chat from './chat.js';
import * as store from './store.js';
import clinical from './tools/clinical.js';
import mammography from './tools/mammography.js';
import { render } from './view.js';
import * as settings from './settings.js';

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
$('remove').onclick = () => {
  const b = $('remove'), p = store.current();
  if (!p) return;
  if (!b.dataset.sure) {
    b.dataset.sure = '1';
    b.textContent = 'Remove ' + p.name + '? Click again';
    setTimeout(() => { delete b.dataset.sure; b.textContent = 'Remove patient'; }, 3500);
    return;
  }
  delete b.dataset.sure;
  b.textContent = 'Remove patient';
  store.remove(p.id);
};

$('form').onclick = () => $('dlg').showModal();
clinical.initialize({ open: data => chat.send({ clinical: data }) });
mammography.initialize({ send: chat.send, say: chat.say });
chat.initialize();
settings.initialize();
import('./api.js').then(async api => {
  const s = await api.sessionState();
  const btn = document.getElementById('signout');
  if (s.auth && btn) { btn.hidden = false; btn.addEventListener('click', api.signOut); }
});

window.addEventListener('resize', () => { clearTimeout(window.__rz); window.__rz = setTimeout(render, 150); });
render();
