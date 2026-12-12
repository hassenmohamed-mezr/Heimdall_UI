// Settings: the Groq keys. The backend keeps the keys; this screen only ever sees their last four characters.
import { addKey, listKeys, removeKey } from './api.js';

const $ = id => document.getElementById(id);
let timer = null;

const STATE = {
  ready: () => 'Ready',
  resting: k => 'Resting, ready again in ' + (k.resting_seconds >= 120 ? Math.round(k.resting_seconds / 60) + ' min' : k.resting_seconds + ' s'),
  rejected: () => 'Rejected by Groq'
};

function message(text, isError = true) {
  const m = $('kmsg');
  m.textContent = text || '';
  m.className = 'note' + (isError && text ? ' bad' : '');
}

function render(data) {
  const list = $('keys');
  const items = data.keys.map(k => {
    const li = document.createElement('li');
    li.className = 'key ' + k.state + (data.current === k.id ? ' current' : '');
    const name = document.createElement('span');
    name.className = 'key-name';
    name.textContent = '•••• ' + k.ending + (k.source === '.env' ? '  (from .env)' : '');
    const st = document.createElement('span');
    st.className = 'key-state';
    st.textContent = data.current === k.id && k.state === 'ready' ? 'In use' : STATE[k.state](k);
    li.append(name, st);
    if (k.source === 'settings') {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'link';
      b.textContent = 'Remove';
      b.setAttribute('aria-label', 'Remove the key ending ' + k.ending);
      b.onclick = async () => {
        try { render(await removeKey(k.id)); message(''); } catch (e) { message(e.message); }
      };
      li.append(b);
    }
    return li;
  });
  list.replaceChildren(...items);
  $('keys-empty').hidden = data.keys.length > 0;
  $('kcount').textContent = data.count + ' of ' + data.max + ' keys added here';
  const full = data.count >= data.max;
  $('kinput').disabled = full;
  $('kadd').disabled = full;
  $('kinput').placeholder = full ? 'The list is full. Remove a key first.' : 'gsk_…';
}

async function refresh() {
  try { render(await listKeys()); }
  catch (e) { message(e.message); }
}

export function initialize() {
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
    message('Checking the key with Groq…', false);
    try {
      const data = await addKey(value);
      $('kinput').value = '';
      render(data);
      message(data.checked ? 'Key added.' : 'Key added. Groq could not be reached to check it; it will be checked on first use.', false);
    } catch (err) {
      message(err.message);
    } finally {
      $('kadd').disabled = false;
    }
  });
}
