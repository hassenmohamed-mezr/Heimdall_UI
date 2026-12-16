import { update } from '../store.js';

// Form values -> the exact field names/types the clinical risk tool expects.
const { t } = window.i18n;
const yesNo = v => (v === 'yes' ? true : v === 'no' ? false : null);
const text = v => (v === '' || v == null ? null : v);
const number = v => (v === '' || v == null ? null : Number(v));

export function toPatient(form) {
  const post = yesNo(form.is_postmenopausal);
  const birth = yesNo(form.has_given_birth);
  return {
    age: number(form.age),
    bmi: number(form.bmi),
    has_given_birth: birth,
    age_at_first_birth: birth === true ? number(form.age_at_first_birth) : null,
    is_postmenopausal: post,
    menopause_type: post === true ? text(form.menopause_type) : null,
    currently_on_hrt: post === true ? yesNo(form.currently_on_hrt) : null,
    first_degree_relatives_with_breast_cancer: text(form.first_degree_relatives_with_breast_cancer),
    breast_density: text(form.breast_density),
    prior_breast_procedure: yesNo(form.prior_breast_procedure),
    last_mammogram_result: text(form.last_mammogram_result)
  };
}

const DENSITY = { 'almost entirely fat': 'A', 'scattered fibroglandular': 'B', 'heterogeneously dense': 'C', 'extremely dense': 'D' };

// One short line of the factors that were given, for the signal note.
export function factorLine(inputs = {}) {
  const out = [];
  if (inputs.breast_density) out.push(t('density {x}', { x: DENSITY[inputs.breast_density] }));
  const rel = inputs.first_degree_relatives_with_breast_cancer;
  if (rel === '1') out.push(t('one first-degree relative'));
  if (rel === '2+') out.push(t('two or more first-degree relatives'));
  if (inputs.prior_breast_procedure === true) out.push(t('prior breast procedure'));
  if (inputs.currently_on_hrt === true) out.push(t('on HRT'));
  if (inputs.last_mammogram_result === 'false positive') out.push(t('previous false positive'));
  return out.join(window.i18n.lang === 'ar' ? '، ' : ', ');
}

export default {
  id: 'clinical_risk',

  // data = { weighted_average 0..1, age_reference 0..1 | null, models, inputs }
  apply(patient, data) {
    update(patient, { clinical: {
      risk: Number(data.weighted_average),
      reference: data.age_reference == null ? null : Number(data.age_reference),
      inputs: data.inputs || {},
      at: Date.now()
    } });
  },

  initialize({ open }) {
    const form = document.getElementById('cform');
    document.getElementById('cancel').onclick = () => document.getElementById('dlg').close();
    const sync = () => {
      const birth = form.elements.has_given_birth.value === 'yes';
      const post = form.elements.is_postmenopausal.value === 'yes';
      document.getElementById('l-first').hidden = !birth;
      document.getElementById('l-mtype').hidden = !post;
      document.getElementById('l-hrt').hidden = !post;
    };
    form.elements.has_given_birth.addEventListener('change', sync);
    form.elements.is_postmenopausal.addEventListener('change', sync);
    sync();
    form.addEventListener('submit', () => open(toPatient(Object.fromEntries(new FormData(form)))));
  }
};
