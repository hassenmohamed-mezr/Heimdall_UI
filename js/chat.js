import { sendMessage } from './api.js';
import { addMessage, askForPatient, currentSession } from './sessions.js';
import tools from './tools/index.js';

const $ = id => document.getElementById(id);
let selectedImageGetter = () => null;
let clearSelectedImage = () => {};
let onShowClinicalForm = () => {};

const escapeHtml = value => String(value).replace(/[&<>]/g, character => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;'
}[character]));
const messageText = value => '<div class="message-text" dir="auto">' + escapeHtml(value) + '</div>';

function appendMessage(role, html, record = true) {
  $('empty').hidden = true;
  if (record) addMessage(role, html);
  const message = document.createElement('div');
  message.className = 'msg ' + role;
  message.innerHTML = '<div class="bubble">' + html + '</div>';
  $('chat').appendChild(message);
  $('chat').scrollTop = $('chat').scrollHeight;
  return message;
}

function showTyping() {
  return appendMessage('ai', '<span class="dots"><span></span><span></span><span></span></span>', false);
}

async function requestResponse(message, clinical, image) {
  const typing = showTyping();
  await new Promise(resolve => setTimeout(resolve, 1100));
  let response;
  try {
    response = await sendMessage({
      sessionId: currentSession.id,
      message,
      clinical,
      image: image && image.file
    });
  } catch {
    const failure = /[\u0600-\u06FF]/.test(message)
      ? 'تعذّر الاتصال بالخدمة. حاول مرة أخرى.'
      : 'The service could not be reached. Please try again.';
    const errorHtml = messageText(failure);
    if (typing.isConnected) {
      typing.querySelector('.bubble').innerHTML = errorHtml;
      addMessage('ai', errorHtml);
    } else {
      appendMessage('ai', errorHtml);
    }
    $('chat').scrollTop = $('chat').scrollHeight;
    return;
  }

  const bubble = typing.querySelector('.bubble');
  const results = Array.isArray(response.results) ? response.results : [];
  const parts = [];
  if (response.text) parts.push(messageText(response.text));
  if (response.error) {
    const notice = response.language === 'ar'
      ? 'تعذّر إنشاء الشرح. النتائج المتاحة معروضة أدناه.'
      : 'The explanation could not be generated. Available results are shown below.';
    parts.push('<p class="note" role="status">' + notice + '</p>');
  }
  if (parts.length) {
    const html = parts.join('');
    bubble.innerHTML = html;
    addMessage('ai', html);
    if (response.text && /risk|clinical|history|density|family/i.test(message)) {
      setTimeout(onShowClinicalForm, 1300);
    }
  } else {
    typing.remove();
  }
  for (const result of results) {
    const renderer = tools[result.tool];
    if (!renderer) throw new Error(`No renderer registered for tool "${result.tool}".`);
    if (image && !image.isDicom) result.image = image.url;
    const html = renderer.render(result);
    appendMessage('ai', html);
  }
  $('chat').scrollTop = $('chat').scrollHeight;
}

function send() {
  const input = $('input');
  const text = input.value.trim();
  const image = selectedImageGetter();
  if (!text && !image) return;
  if (!currentSession) {
    askForPatient(send);
    return;
  }
  let html = '';
  if (image && !image.isDicom) html += '<img src="' + image.url + '" alt="" style="width:120px;border-radius:8px;display:block;margin-bottom:6px">';
  else if (image) html += '<div class="note" dir="auto">📎 ' + escapeHtml(image.name) + '</div>';
  if (text) html += messageText(text);
  appendMessage('user', html);
  input.value = '';
  input.style.height = 'auto';
  if (image) {
    clearSelectedImage();
  }
  requestResponse(text, null, image);
}

export function submitClinical(clinical) {
  appendMessage('user', messageText('Clinical data submitted'));
  requestResponse('', clinical, null);
}

export function showMessage(text) {
  appendMessage('ai', messageText(text));
}

export function initializeChat({ getSelectedImage, clearImage, showClinicalForm }) {
  selectedImageGetter = getSelectedImage;
  clearSelectedImage = clearImage;
  onShowClinicalForm = showClinicalForm;
  $('send').onclick = send;
  $('input').addEventListener('keydown', event => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      send();
    }
  });
  $('input').addEventListener('input', () => {
    $('input').style.height = 'auto';
    $('input').style.height = $('input').scrollHeight + 'px';
  });
}
