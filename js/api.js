// Set USE_MOCK = true to work on the interface without the backend (demo values).
const USE_MOCK = false;
const API_BASE_URL = '';
const { t } = window.i18n;

// When the site has a login and the session ended (12 hours, or a restart), go back to the sign-in page.
function signInAgainIf401(response) {
  if (response.status === 401) location.assign('/login?next=' + encodeURIComponent(location.pathname));
}

function mockResponse({ message, clinical, image }) {
  const wait = ms => new Promise(r => setTimeout(r, ms));
  if (clinical) {
    const models = { logistic_regression: 0.0068, gradient_boosting: 0.0076 };
    const avg = (models.logistic_regression + models.gradient_boosting) / 2;
    return wait(500).then(() => ({ text: 'Demo: one-year risk ' + (avg * 100).toFixed(2) + '%, above the age reference of 0.50%.',
      results: [{ tool: 'clinical_risk', status: 'completed', data: { weighted_average: avg, age_reference: 0.005, models, inputs: clinical } }] }));
  }
  if (image) {
    return wait(900).then(() => ({ text: 'Demo: mammogram score 0.031, above the balanced threshold 0.0144.',
      results: [{ tool: 'mammography', status: 'completed', data: { probability: 0.031, decision: true, threshold: 0.0144,
        threshold_name: 'balanced', box_normalized: [0.48, 0.30, 0.70, 0.56] } }] }));
  }
  return wait(400).then(() => ({ text: 'Demo reply to: ' + message, results: [] }));
}

export async function sendMessage({ sessionId, message, clinical, image, language }) {
  if (USE_MOCK) return mockResponse({ message, clinical, image });
  const body = new FormData();
  body.append('sessionId', sessionId || '');
  body.append('message', message || '');
  if (language) body.append('language', language);
  if (clinical) body.append('clinical', JSON.stringify(clinical));
  if (image) body.append('image', image, image.name);       // the original file (DICOM / PNG / JPG)
  const response = await fetch(`${API_BASE_URL}/api/chat`, { method: 'POST', body });
  signInAgainIf401(response);
  if (!response.ok) throw new Error(t('The Heimdall service returned {n}.', { n: response.status }));
  return response.json();
}

// ------------------------------------------------------------------ patients kept by the service, and the demo day
async function call(method, path) {
  const response = await fetch(`${API_BASE_URL}${path}`, { method });
  signInAgainIf401(response);
  if (!response.ok) throw new Error(t('The Heimdall service returned {n}.', { n: response.status }));
  return response.json();
}
export const forgetPatient = async id => (USE_MOCK ? { ok: true } : call('DELETE', '/api/patients/' + encodeURIComponent(id)));
export const loadDemo = async () => (USE_MOCK ? { patients: [] } : call('POST', '/api/demo'));
export const removeDemo = async () => (USE_MOCK ? { ok: true } : call('DELETE', '/api/demo'));

// ------------------------------------------------------------------ Groq keys (settings)
const mockKeys = { keys: [], max: 10, count: 0, current: null };

async function keysCall(method, path, body) {
  if (USE_MOCK) {
    if (method === 'POST') {
      if (!/^gsk_[A-Za-z0-9]{20,}$/.test(body.key)) throw new Error(t('This does not look like a Groq key (it starts with gsk_).'));
      mockKeys.keys.push({ id: String(Date.now()), ending: body.key.slice(-4), source: 'settings', state: 'ready', resting_seconds: 0 });
    }
    if (method === 'DELETE') mockKeys.keys = mockKeys.keys.filter(k => !path.endsWith('/' + k.id));
    mockKeys.count = mockKeys.keys.length;
    mockKeys.current = mockKeys.keys[0] ? mockKeys.keys[0].id : null;
    return { ...mockKeys, checked: true };
  }
  const response = await fetch(`${API_BASE_URL}/api/settings/keys${path}`, {
    method, headers: body ? { 'Content-Type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined
  });
  signInAgainIf401(response);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.detail ? t(data.detail) : t('The Heimdall service returned {n}.', { n: response.status }));
  return data;
}

export const listKeys = () => keysCall('GET', '');
export const addKey = key => keysCall('POST', '', { key });
export const removeKey = id => keysCall('DELETE', '/' + encodeURIComponent(id));

// ------------------------------------------------------------------ sign out (shown only when the site has a login)
export async function sessionState() {
  if (USE_MOCK) return { auth: false, signedIn: true };
  try { return await (await fetch(`${API_BASE_URL}/api/session`)).json(); } catch { return { auth: false, signedIn: true }; }
}
export async function signOut() {
  await fetch(`${API_BASE_URL}/api/logout`, { method: 'POST' }).catch(() => {});
  location.assign('/');
}
