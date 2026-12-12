// Sends one request (a question, the clinical form or an image) for the selected patient and applies the results.
import { sendMessage } from './api.js';
import * as store from './store.js';
import tools from './tools/index.js';

const $ = id => document.getElementById(id);
const BUSY_IDS = ['send', 'form', 'attach'];
let busy = false;

function setBusy(on, text) {
  busy = on;
  BUSY_IDS.forEach(id => { $(id).disabled = on; });
  const status = $('thread-status');
  if (status) status.remove();
  if (on) {
    const el = document.createElement('p');
    el.id = 'thread-status';
    el.className = 'msg status';
    el.textContent = text;
    $('thread').hidden = false;
    $('thread').appendChild(el);
    $('thread').scrollTop = $('thread').scrollHeight;
  }
}

export async function send({ message = '', clinical = null, image = null }) {
  const p = store.current();
  if (!p || busy) return;
  if (message) store.say(p, 'user', message);
  if (clinical) store.say(p, 'user', 'Clinical data entered (age ' + clinical.age + ').');
  if (image) store.say(p, 'user', 'Mammogram uploaded: ' + image.name);
  setBusy(true, image ? 'Analysing the mammogram…' : clinical ? 'Estimating the risk…' : 'Himdal is thinking…');
  let res;
  try {
    res = await sendMessage({ sessionId: p.id, message, clinical, image: image && image.file });
  } catch (e) {
    setBusy(false);
    const ar = /[؀-ۿ]/.test(message);
    store.say(p, 'err', ar ? 'تعذّر الاتصال بخدمة هايمدال. تأكد أنها تعمل ثم حاول مرة أخرى.' : 'The Himdal service could not be reached. Check that it is running, then try again.');
    return;
  }
  setBusy(false);
  for (const r of Array.isArray(res.results) ? res.results : []) {
    const tool = tools[r.tool];
    if (tool && r.status === 'completed') tool.apply(p, r.data || {}, image);
    else if (!tool) store.say(p, 'status', 'A result from "' + r.tool + '" cannot be shown by this version of the interface.');
  }
  if (res.text) store.say(p, 'ai', res.text);
  if (res.error) store.say(p, 'status', res.language === 'ar'
    ? 'تعذّر إنشاء الشرح. النتائج المتاحة معروضة.' : 'The explanation could not be generated. The available results are shown.');
}

export function say(text) {
  const p = store.current();
  if (p) store.say(p, 'err', text);
}

export function initialize() {
  const input = $('input');
  const submit = () => {
    const text = input.value.trim();
    if (!text) return;
    input.value = '';
    input.style.height = '';
    send({ message: text });
  };
  $('ask').addEventListener('submit', e => { e.preventDefault(); submit(); });
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit(); }
  });
  input.addEventListener('input', () => {
    input.style.height = 'auto';
    input.style.height = input.scrollHeight + 'px';
  });
}
