const USE_MOCK = false;
const API_BASE_URL = 'http://127.0.0.1:8000';

function mockResponse({ message, clinical, image }) {
  if (clinical) {
    const models = { logistic_regression: 0.011, gradient_boosting: 0.013, mlp: 0.012, random_forest: 0.014 };
    const average = Object.values(models).reduce((a, b) => a + b, 0) / 4;
    return {
      text: '',
      results: [{
        tool: 'clinical_risk',
        status: 'completed',
        data: { risk_1y: average * 100, weighted_average: average, models, inputs: clinical }
      }]
    };
  }

  if (image) {
    return {
      text: '',
      results: [{
        tool: 'mammography',
        status: 'completed',
        data: {
          probability: 0.031, decision: true, threshold: 0.0144, threshold_name: 'balanced',
          box_normalized: [0.48, 0.30, 0.70, 0.56],
          disclaimer: 'Demo values. Research/demo only; not a diagnosis.'
        }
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
  if (image) body.append('image', image, image.name);   // the original File (DICOM / PNG / JPG), not a resized copy

  const response = await fetch(`${API_BASE_URL}/api/chat`, { method: 'POST', body });
  if (!response.ok) throw new Error(`The HIMDAL service returned ${response.status}.`);
  return response.json();
}
