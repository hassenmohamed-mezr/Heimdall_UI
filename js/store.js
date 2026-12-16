// Patients, kept in this browser's localStorage only. Images are never stored (they would fill the ~5 MB quota);
// the last analysed image of each patient is kept in memory until the page is reloaded (demo patients keep a link to theirs).
const KEY = 'himdal.sessions';
let patients = [];
let currentId = null;
const images = new Map();               // patient id -> { url, box }   (memory only)
const listeners = new Set();

const textOf = html => {                // messages saved by the old interface were HTML; keep their text only
  const doc = new DOMParser().parseFromString(String(html), 'text/html');
  return (doc.body.textContent || '').trim();
};

function migrate(p) {
  return {
    id: p.id, name: p.name, phone: p.phone,
    created: p.created || p.updated || Date.now(), updated: p.updated || Date.now(),
    clinical: p.clinical || null, mammo: p.mammo || null, film: p.film || null,
    messages: (p.messages || []).map(m => ('text' in m ? m : { role: m.role, text: textOf(m.html) }))
      .filter(m => m.text)
  };
}

export function load() {
  try {
    patients = JSON.parse(localStorage.getItem(KEY) || '[]').map(migrate);
  } catch {
    patients = [];
  }
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(patients));
    document.getElementById('storewarn').hidden = true;
  } catch {
    document.getElementById('storewarn').hidden = false;
  }
}

function changed() {
  save();
  listeners.forEach(fn => fn());
}

export const onChange = fn => listeners.add(fn);
export const all = () => patients;
export const current = () => patients.find(p => p.id === currentId) || null;
export const image = id => images.get(id) || (patients.find(p => p.id === id) || {}).film || null;

const sameDay = (a, b) => new Date(a).toDateString() === new Date(b).toDateString();
export const today = () => patients.filter(p => sameDay(p.updated, Date.now()));
export const earlier = () => patients.filter(p => !sameDay(p.updated, Date.now())).sort((a, b) => b.updated - a.updated);

export function select(id) {
  currentId = id;
  listeners.forEach(fn => fn());
}

export function addOrOpen(name, phone) {
  const id = phone.replace(/[^\d+]/g, '');
  let p = patients.find(x => x.id === id);
  if (!p) {
    p = { id, name: name.trim(), phone: phone.trim(), created: Date.now(), updated: Date.now(), clinical: null, mammo: null, messages: [] };
    patients.push(p);
  } else {
    p.updated = Date.now();                     // opening her again puts her on today's line
  }
  currentId = id;
  changed();
  return p;
}

export function remove(id) {
  patients = patients.filter(p => p.id !== id);
  images.delete(id);
  if (currentId === id) currentId = null;
  changed();
}

// The demo day: fresh copies of the nine patients, spread from the morning (at most eight hours back) until now.
export const isDemo = p => /^demo-\d+$/.test(p.id);
export function loadDemo(list) {
  const now = Date.now(), midnight = new Date(now).setHours(0, 1, 0, 0);
  const start = Math.min(now, Math.max(midnight, now - 8 * 3600e3));
  removeDemo(false);
  list.forEach((p, i) => {
    const at = Math.round(start + (now - start) * (i + 1) / list.length);
    patients.push({ ...p, phone: 'demo patient', created: at, updated: at,
      clinical: p.clinical && { ...p.clinical, at }, mammo: p.mammo && { ...p.mammo, at } });
  });
  changed();
}
export function removeDemo(notify = true) {
  patients.filter(isDemo).forEach(p => images.delete(p.id));
  if (currentId && /^demo-\d+$/.test(currentId)) currentId = null;
  patients = patients.filter(p => !isDemo(p));
  if (notify) changed();
}

export function update(p, patch) {
  Object.assign(p, patch, { updated: Date.now() });
  changed();
}

export function say(p, role, text) {
  p.messages.push({ role, text: String(text) });
  p.updated = Date.now();
  changed();
}

// A line written by the interface itself: kept as its English key and values, so it follows the chosen language.
export function note(p, role, key, vars) {
  p.messages.push({ role, text: window.i18n.t(key, vars), key, vars });
  p.updated = Date.now();
  changed();
}

export function setImage(id, value) {
  images.set(id, value);
  listeners.forEach(fn => fn());
}
