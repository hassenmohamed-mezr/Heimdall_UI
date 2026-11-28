const $ = id => document.getElementById(id);
const escapeHtml = value => String(value).replace(/[&<>]/g, character => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;'
}[character]));

const clinical = {
  id: 'clinical_risk',

  render(result) {
    const data = result.data;
    const inputs = data.inputs;
    return '<div class="card"><h3>Clinical analysis</h3><div class="big">'
      + escapeHtml(data.risk_1y) + '%</div><div>Estimated one-year risk</div>'
      + '<div class="row"><span>Age group</span><span>' + escapeHtml(inputs.age) + '</span></div>'
      + '<div class="row"><span>Breast density</span><span>BI-RADS ' + escapeHtml(inputs.density) + '</span></div>'
      + '<div class="row"><span>Family history</span><span>' + (inputs.family === '1' ? 'Yes' : 'No') + '</span></div>'
      + '<div class="row"><span>Previous biopsy</span><span>' + (inputs.biopsy === '1' ? 'Yes' : 'No') + '</span></div>'
      + '<div class="row"><span>Tool status</span><span class="ok">Completed</span></div>'
      + '<p class="note">Model-generated estimate, not a clinical diagnosis. Demo values until the model is connected.</p></div>';
  },

  initialize({ onClinicalSubmit, hasCurrentSession, askForPatient, showClinicalForm }) {
    $('form').onclick = $('a-clin').onclick = () => {
      if (hasCurrentSession()) showClinicalForm();
      else askForPatient(showClinicalForm);
    };
    $('cancel').onclick = () => $('dlg').close();
    $('cform').addEventListener('submit', () => {
      onClinicalSubmit(Object.fromEntries(new FormData($('cform'))));
    });
  }
};

export default clinical;
