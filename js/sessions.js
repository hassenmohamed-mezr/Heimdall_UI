const KEY = 'himdal.sessions';
const $ = id => document.getElementById(id);
const escapeHtml = value => String(value).replace(/[&<>]/g, character => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;'
}[character]));

export let currentSession = null;
let sessions = [];
let pendingAction = null;
let clearImageOnOpen = () => {};

export function loadSessions() {
  try {
    sessions = JSON.parse(localStorage.getItem(KEY) || '[]');
  } catch (error) {
    sessions = [];
  }
  return sessions;
}

// Images are never stored: a mammogram preview is 100+ KB of base64 and would fill the ~5 MB browser storage
// after a few analyses. Stored messages keep the result card; the picture is replaced by a short note.
const IMAGE_NOTE = '<span class="note stored-img">Image not stored. Upload it again to view.</span>';
const stripImages = html => String(html).replace(/<img\b[^>]*\bsrc="data:[^"]*"[^>]*>/g, IMAGE_NOTE);

export function saveSessions() {
  try {
    localStorage.setItem(KEY, JSON.stringify(sessions));
    return true;
  } catch (error) {
    const warn = document.getElementById('storewarn');
    if (warn) warn.hidden = false;                   // tell the user instead of losing sessions silently
    return false;
  }
}

function renderList() {
  const list = $('list');
  if (!sessions.length) {
    list.innerHTML = '<p class="none">No sessions yet. Start one with a patient’s name and phone number.</p>';
    return;
  }
  list.innerHTML = '';
  [...sessions].sort((a, b) => b.updated - a.updated).forEach(session => {
    const item = document.createElement('div');
    item.className = 'it' + (session === currentSession ? ' on' : '');
    item.innerHTML = '<button class="pick"><b>' + escapeHtml(session.name)
      + '</b><small>' + escapeHtml(session.phone) + ' · '
      + new Date(session.updated).toLocaleDateString()
      + '</small></button><button class="del" aria-label="Delete session">×</button>';
    item.firstChild.onclick = () => openSession(session);
    const deleteButton = item.lastChild;
    deleteButton.onclick = () => {
      if (!deleteButton.dataset.sure) {
        deleteButton.dataset.sure = 1;
        deleteButton.textContent = 'Delete?';
        setTimeout(() => {
          deleteButton.dataset.sure = '';
          deleteButton.textContent = '×';
        }, 3000);
        return;
      }
      sessions = sessions.filter(value => value !== session);
      saveSessions();
      if (session === currentSession) closeCurrentSession();
      renderList();
    };
    list.appendChild(item);
  });
}

function openSession(session) {
  currentSession = session;
  $('chat').querySelectorAll('.msg').forEach(message => message.remove());
  $('empty').hidden = !!session.messages.length;
  session.messages.forEach(message => appendStoredMessage(message));
  $('who').textContent = session.name + ' · ' + session.phone;
  if (!pendingAction) clearImageOnOpen();
  renderList();
  $('side').classList.remove('open');
}

function appendStoredMessage(message) {
  const element = document.createElement('div');
  element.className = 'msg ' + message.role;
  element.innerHTML = '<div class="bubble">' + message.html + '</div>';
  $('chat').appendChild(element);
  $('chat').scrollTop = $('chat').scrollHeight;
}

export function closeCurrentSession() {
  currentSession = null;
  $('chat').querySelectorAll('.msg').forEach(message => message.remove());
  $('empty').hidden = false;
  $('who').textContent = 'No patient selected';
}

export function addMessage(role, html, session = currentSession) {
  if (!session) return;
  session.messages.push({ role, html: stripImages(html) });
  session.updated = Date.now();
  saveSessions();
  renderList();
}

export function askForPatient(action) {
  pendingAction = action || null;
  $('pform').reset();
  $('pdlg').showModal();
}

export function initializeSessions({ clearImage }) {
  loadSessions();
  clearImageOnOpen = clearImage;
  $('pform').addEventListener('submit', () => {
    const form = Object.fromEntries(new FormData($('pform')));
    const id = form.phone.replace(/[^\d+]/g, '');
    let session = sessions.find(value => value.id === id);
    if (!session) {
      session = {
        id,
        name: form.name.trim(),
        phone: form.phone.trim(),
        updated: Date.now(),
        messages: []
      };
      sessions.push(session);
      saveSessions();
    }
    const action = pendingAction;
    openSession(session);
    pendingAction = null;
    if (action) setTimeout(action, 0);
  });
  $('newS').onclick = () => askForPatient(null);
  $('pcancel').onclick = () => {
    pendingAction = null;
    $('pdlg').close();
  };
  $('menu').onclick = () => $('side').classList.toggle('open');
  renderList();
}
