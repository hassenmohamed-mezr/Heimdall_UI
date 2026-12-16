// Sends one request (a question, the clinical form or an image) for the selected patient and applies the results.
import { sendMessage } from './api.js';
import * as store from './store.js';
import tools from './tools/index.js';

const { t } = window.i18n;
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

// A typed question is answered in its own language. A form or an image has no words, so its report follows the
// interface; with the English interface it stays Arabic when the doctor's last question to her was in Arabic.
function replyLanguage(p) {
  if (window.i18n.lang === 'ar') return 'ar';
  const asked = p.messages.filter(m => m.role === 'user' && !m.key).pop();
  return asked && /[\u0600-\u06FF]/.test(asked.text) ? 'ar' : 'en';
}

export async function send({ message = '', clinical = null, image = null }) {
  const p = store.current();
  if (!p || busy) return;
  if (message) store.say(p, 'user', message);
  if (clinical) store.note(p, 'user', 'Clinical data entered (age {n}).', { n: clinical.age });
  if (image) store.note(p, 'user', 'Mammogram uploaded: {file}', { file: image.name });
  setBusy(true, t(image ? 'Analysing the mammogram…' : clinical ? 'Estimating the risk…' : 'Heimdall is thinking…'));
  let res;
  try {
    res = await sendMessage({ sessionId: p.id, message, clinical, image: image && image.file, language: replyLanguage(p) });
  } catch (e) {
    setBusy(false);
    store.note(p, 'err', 'The Heimdall service could not be reached. Check that it is running, then try again.');
    return;
  }
  setBusy(false);
  for (const r of Array.isArray(res.results) ? res.results : []) {
    const tool = tools[r.tool];
    if (tool && r.status === 'completed') tool.apply(p, r.data || {}, image);
    else if (!tool) store.note(p, 'status', 'A result from "{tool}" cannot be shown by this version of the interface.', { tool: r.tool });
  }
  if (res.text) store.say(p, res.error && !(res.results || []).length ? 'err' : 'ai', res.text);   // with results the text is a full report
}

const NEW_PATIENT_RE = /\b(new|another|other|different)\s+(patient|woman|case|lady)\b|مريض[هة]\s+(جديد[هة]|تاني[هة]|ثاني[هة]|اخر[يى]|أخرى|اخرى)|حال[هة]\s+(جديد[هة]|تاني[هة])|ست\s+(تاني[هة]|جديد[هة])/i;

const norm = t => String(t).toLowerCase().replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه');

// Another patient on this computer named in the question (by full name, or by phone number).
function otherPatientIn(text) {
  const cur = store.current();
  const t = norm(text), digits = text.replace(/\D/g, '');
  return store.all().find(p => p.id !== cur.id && (
    (p.name.trim().length > 2 && t.includes(norm(p.name.trim()))) ||
    (digits.length >= 7 && p.id.replace(/\D/g, '').length >= 7 && digits.includes(p.id.replace(/\D/g, '')))
  )) || null;
}

export function say(text) {
  const p = store.current();
  if (p) store.note(p, 'err', text);
}

export function initialize() {
  const input = $('input');
  const submit = () => {
    const text = input.value.trim();
    if (!text) return;
    if (NEW_PATIENT_RE.test(text)) {     // details of another woman belong in her own record, not this conversation
      const p = store.current();
      store.say(p, 'user', text);
      store.say(p, 'status', /[\u0600-\u06FF]/.test(text)
        ? 'هذه المحادثة خاصة بملف ' + p.name + '. لمريضة جديدة اضغط "إضافة مريضة" (Add patient) ثم أدخل بياناتها هناك.'
        : 'This conversation is about ' + p.name + '. For a new patient, use Add patient and enter her details there.');
      input.value = '';
      return;
    }
    const other = otherPatientIn(text);
    if (other) {                         // checked here, on this computer: patient names are never sent to the language service
      const p = store.current();
      store.say(p, 'user', text);
      store.say(p, 'status', /[\u0600-\u06FF]/.test(text.replace(other.name, ''))
        ? 'هذا السؤال عن ' + other.name + '. الملف المفتوح هنا هو ملف ' + p.name + ' فقط؛ افتح ملف ' + other.name + ' للسؤال عنها.'
        : 'This question is about ' + other.name + '. Only ' + p.name + "'s record is open here; open " + other.name + "'s record to ask about her.");
      input.value = '';
      return;
    }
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
