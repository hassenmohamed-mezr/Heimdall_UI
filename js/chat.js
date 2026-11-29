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
  try {
    await new Promise(resolve => setTimeout(resolve, 1100));
    const response = await sendMessage({
      sessionId: currentSession.id,
      message,
      clinical,
      image: image && image.file
    });
    const bubble = typing.querySelector('.bubble');
    if (response.text) {
      bubble.innerHTML = escapeHtml(response.text);
      addMessage('ai', bubble.innerHTML);
      if (/risk|clinical|history|density|family/i.test(message)) {
        setTimeout(onShowClinicalForm, 1300);
      }
    } else {
      typing.remove();
    }
    for (const result of response.results) {
      const renderer = tools[result.tool];
      if (!renderer) throw new Error(`No renderer registered for tool "${result.tool}".`);
      if (image && !image.isDicom) result.image = image.url;
      const html = renderer.render(result);
      appendMessage('ai', html);
    }
  } catch (error) {
    const errorHtml = escapeHtml(error.message);
    if (typing.isConnected) {
      typing.querySelector('.bubble').innerHTML = errorHtml;
      addMessage('ai', errorHtml);
    } else {
      appendMessage('ai', errorHtml);
    }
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
  else if (image) html += '<div class="note">📎 ' + escapeHtml(image.name) + '</div>';
  if (text) html += escapeHtml(text);
  appendMessage('user', html);
  input.value = '';
  input.style.height = 'auto';
  if (image) {
    clearSelectedImage();
  }
  requestResponse(text, null, image);
}

export function submitClinical(clinical) {
  appendMessage('user', 'Clinical data submitted');
  requestResponse('', clinical, null);
}

export function showMessage(text) {
  appendMessage('ai', escapeHtml(text));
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
