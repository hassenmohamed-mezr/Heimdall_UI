const USE_MOCK = true;
const API_BASE_URL = '';

function mockResponse({ message, clinical, image }) {
  if (clinical) {
    let risk = 0.4 + Number(clinical.density) * 0.25
      + Number(clinical.family) * 0.5
      + Number(clinical.biopsy) * 0.3
      + (clinical.age === '70+' ? 0.3 : 0.1);
    risk = Math.min(risk, 9.9).toFixed(1);
    return {
      text: '',
      results: [{
        tool: 'clinical_risk',
        status: 'completed',
        data: { risk_1y: risk, inputs: clinical }
      }]
    };
  }

  if (image) {
    return {
      text: '',
      results: [{
        tool: 'mammography',
        status: 'completed',
        data: { score: 0.72, roi: { x: 0.48, y: 0.30, w: 0.22, h: 0.26 } }
      }]
    };
  }

  if (/risk|clinical|history|density|family/i.test(message)) {
    return { text: 'I need a few clinical details to estimate the one-year risk. Use the form to enter them.', results: [] };
  }
  if (/mammo|image|scan|roi/i.test(message)) {
    return { text: 'Upload a single mammography image with the attach button and I’ll analyze it.', results: [] };
  }
  return {
    text: 'I can estimate one-year risk from clinical data, or analyze a mammography image. Which one do you want to start with?',
    results: []
  };
}

export async function sendMessage({ sessionId, message, clinical, image }) {
  if (USE_MOCK) {
    return mockResponse({ sessionId, message, clinical, image });
  }

  const body = new FormData();
  body.append('sessionId', sessionId || '');
  body.append('message', message || '');
  if (clinical) body.append('clinical', JSON.stringify(clinical));
  if (image) {
    const response = await fetch(image);
    if (!response.ok) throw new Error('Unable to prepare the mammography image.');
    body.append('image', await response.blob(), 'mammography.jpg');
  }

  const response = await fetch(`${API_BASE_URL}/api/chat`, { method: 'POST', body });
  if (!response.ok) throw new Error(`The HIMDAL service returned ${response.status}.`);
  return response.json();
}
