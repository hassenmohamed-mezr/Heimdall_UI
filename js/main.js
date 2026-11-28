import { initializeChat, showMessage, submitClinical } from './chat.js';
import { askForPatient, currentSession, initializeSessions } from './sessions.js';
import { initializeTools } from './tools/index.js';
import mammography from './tools/mammography.js';

initializeSessions({ clearImage: mammography.clearImage });
initializeChat({
  getSelectedImage: mammography.getSelectedImage,
  clearImage: mammography.clearImage,
  showClinicalForm: () => document.getElementById('dlg').showModal()
});
initializeTools({
  onClinicalSubmit: submitClinical,
  hasCurrentSession: () => !!currentSession,
  askForPatient,
  showClinicalForm: () => document.getElementById('dlg').showModal(),
  onMessage: showMessage,
  onImageSelect: () => {}
});
