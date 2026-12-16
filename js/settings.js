// Settings: the Groq keys. The backend keeps the keys; this screen only ever sees their last four characters.
import { addKey, listKeys, removeKey } from './api.js';

const { t } = window.i18n;
const $ = id => document.getElementById(id);
let timer = null;

const STATE = {
  ready: () => t('Ready'),
  resting: k => (k.resting_seconds >= 120 ? t('Resting, ready again in {n} min', { n: Math.round(k.resting_seconds / 60) }) : t('Resting, ready again in {n} s', { n: k.resting_seconds })),
  rejected: () => t('Rejected by Groq')
};

function message(text, isError = true) {
  const m = $('kmsg');
  m.textContent = text || '';
  m.className = 'note' + (isError && text ? ' bad' : '');
}

let last = null;

function render(data) {
  last = data;
  const list = $('keys');
  const items = data.keys.map(k => {
    const li = document.createElement('li');
    li.className = 'key ' + k.state + (data.current === k.id ? ' current' : '');
    const name = document.createElement('span');
    name.className = 'key-name';
    name.textContent = '\u2066•••• ' + k.ending + '\u2069' + (k.source === '.env' ? '  ' + t('(from .env)') : '');
    const st = document.createElement('span');
    st.className = 'key-state';
    st.textContent = data.current === k.id && k.state === 'ready' ? t('In use') : STATE[k.state](k);
    li.append(name, st);
    if (k.source === 'settings') {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'link';
      b.textContent = t('Remove');
      b.setAttribute('aria-label', t('Remove the key ending {x}', { x: k.ending }));
      b.onclick = async () => {
        try { render(await removeKey(k.id)); message(''); } catch (e) { message(e.message); }
      };
      li.append(b);
    }
    return li;
  });
  list.replaceChildren(...items);
  $('keys-empty').hidden = data.keys.length > 0;
  $('kcount').textContent = t('{n} of {max} keys added here', { n: data.count, max: data.max });
  const full = data.count >= data.max;
  $('kinput').disabled = full;
  $('kadd').disabled = full;
  $('kinput').placeholder = full ? t('The list is full. Remove a key first.') : 'gsk_…';
}

async function refresh() {
  try { render(await listKeys()); }
  catch (e) { message(e.message); }
}

export function initialize() {
  document.addEventListener('langchange', () => { message(''); if (last) render(last); });
  $('settings').onclick = () => {
    message('');
    $('kform').reset();
    $('sdlg').showModal();
    refresh();
    clearInterval(timer);
    timer = setInterval(refresh, 5000);                // resting keys count down while the screen is open
  };
  $('sdlg').addEventListener('close', () => clearInterval(timer));
  $('sclose').onclick = () => $('sdlg').close();
  $('kform').addEventListener('submit', async e => {
    e.preventDefault();
    const value = $('kinput').value.trim();
    if (!value) return;
    $('kadd').disabled = true;
    message(t('Checking the key with Groq…'), false);
    try {
      const data = await addKey(value);
      $('kinput').value = '';
      render(data);
      message(t(data.checked ? 'Key added.' : 'Key added. Groq could not be reached to check it; it will be checked on first use.'), false);
    } catch (err) {
      message(err.message);
    } finally {
      $('kadd').disabled = false;
    }
  });
}
