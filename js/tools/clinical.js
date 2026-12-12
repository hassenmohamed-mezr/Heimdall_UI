const $ = id => document.getElementById(id);
const escapeHtml = value => String(value ?? '').replace(/[&<>]/g, character => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;'
}[character]));

// Form values -> the exact field names/types the clinical risk tool (SUPMT.predict_patient) expects.
const yesNo = value => (value === 'yes' ? true : value === 'no' ? false : null);
const text = value => (value === '' || value == null ? null : value);
const number = value => (value === '' || value == null ? null : Number(value));

export function toPatient(form) {
  const postmenopausal = yesNo(form.is_postmenopausal);
  const gaveBirth = yesNo(form.has_given_birth);
  return {
    age: number(form.age),
    bmi: number(form.bmi),
    has_given_birth: gaveBirth,
    age_at_first_birth: gaveBirth === true ? number(form.age_at_first_birth) : null,
    is_postmenopausal: postmenopausal,
    menopause_type: postmenopausal === true ? text(form.menopause_type) : null,
    currently_on_hrt: postmenopausal === true ? yesNo(form.currently_on_hrt) : null,
    first_degree_relatives_with_breast_cancer: text(form.first_degree_relatives_with_breast_cancer),
    breast_density: text(form.breast_density),
    prior_breast_procedure: yesNo(form.prior_breast_procedure),
    last_mammogram_result: text(form.last_mammogram_result)
  };
}

const MODEL_NAMES = {
  logistic_regression: 'Logistic Regression',
  gradient_boosting: 'Gradient Boosting',
  mlp: 'MLP',
  random_forest: 'Random Forest'
};
const show = value => (value === null || value === undefined ? 'Unknown' : value === true ? 'Yes' : value === false ? 'No' : value);
const pct = value => (Number(value) * 100).toFixed(2) + '%';

const clinical = {
  id: 'clinical_risk',

  // result.data = { risk_1y: <percent, weighted average>, models: {name: probability 0..1}, weighted_average: 0..1, inputs: {...patient} }
  render(result) {
    const data = result.data;
    const inputs = data.inputs || {};
    const models = Object.entries(data.models || {})
      .map(([key, value]) => '<div class="row"><span>' + escapeHtml(MODEL_NAMES[key] || key) + '</span><span>' + pct(value) + '</span></div>')
      .join('');
    return '<div class="card"><h3>Clinical analysis</h3><div class="big">'
      + Number(data.risk_1y).toFixed(2) + '%</div><div>Estimated one-year risk (average of Logistic Regression and Gradient Boosting)</div>'
      + models
      + '<div class="row"><span>Age</span><span>' + escapeHtml(show(inputs.age)) + '</span></div>'
      + '<div class="row"><span>Breast density</span><span>' + escapeHtml(show(inputs.breast_density)) + '</span></div>'
      + '<div class="row"><span>Relatives with breast cancer</span><span>' + escapeHtml(show(inputs.first_degree_relatives_with_breast_cancer)) + '</span></div>'
      + '<div class="row"><span>Previous breast procedure</span><span>' + escapeHtml(show(inputs.prior_breast_procedure)) + '</span></div>'
      + '<div class="row"><span>Tool status</span><span class="ok">Completed</span></div>'
      + '<p class="note">Model-generated estimate, not a clinical diagnosis.</p></div>';
  },

  initialize({ onClinicalSubmit, hasCurrentSession, askForPatient, showClinicalForm }) {
    $('form').onclick = $('a-clin').onclick = () => {
      if (hasCurrentSession()) showClinicalForm();
      else askForPatient(showClinicalForm);
    };
    $('cancel').onclick = () => $('dlg').close();

    // Conditional fields: only valid when the answer makes them applicable (the tool rejects them otherwise).
    const form = $('cform');
    const sync = () => {
      const birth = form.elements.has_given_birth.value === 'yes';
      const post = form.elements.is_postmenopausal.value === 'yes';
      $('l-first').hidden = !birth;
      $('l-mtype').hidden = !post;
      $('l-hrt').hidden = !post;
    };
    form.elements.has_given_birth.addEventListener('change', sync);
    form.elements.is_postmenopausal.addEventListener('change', sync);
    sync();

    form.addEventListener('submit', () => {
      onClinicalSubmit(toPatient(Object.fromEntries(new FormData(form))));
    });
  }
};

export default clinical;
