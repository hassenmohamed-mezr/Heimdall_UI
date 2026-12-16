// Draws the horizon and the selected patient from the store. Text only goes in through textContent.
import * as store from './store.js';
import { clinicalRatio, horizonX, horizonY, level, mammoRatio, pct, trackPos, verdict } from './level.js';
import { factorLine } from './tools/clinical.js';

const { t } = window.i18n;
const $ = id => document.getElementById(id);
const when = at => (at ? new Date(at).toLocaleTimeString(window.i18n.locale, { hour: '2-digit', minute: '2-digit' }) : '');
const LABEL = { alert: 'above the line', watch: 'near the line', quiet: 'below the line', none: 'no signals yet' };

function summary(list) {
  const above = list.filter(p => level(p) === 'alert').length;
  if (!list.length) return t('No patients yet today.');
  if (window.i18n.lang === 'ar') {                                // Arabic counts change the noun: 1, 2, 3-10, 11 and more
    const n = list.length, seen = n === 1 ? 'مريضة واحدة' : n === 2 ? 'مريضتان' : n <= 10 ? n + ' مريضات' : n + ' مريضة';
    const up = n === 1 ? (above ? 'وهي فوق الخط' : 'وليست فوق الخط') : above === 0 ? 'ولا واحدة فوق الخط'
      : (above === 1 ? 'واحدة' : above === 2 ? 'اثنتان' : above) + ' فوق الخط';
    return 'اليوم: ' + seen + '، ' + up + '.';
  }
  const women = list.length === 1 ? '1 woman' : list.length + ' women';
  return 'Today: ' + women + ' seen, ' + (above === 0 ? 'none' : above) + ' above the line.';
}

function dots(list, sel) {
  const box = $('dots');
  box.replaceChildren();
  const order = [...list].sort((a, b) => a.updated - b.updated);
  const narrow = box.parentElement.clientWidth < 640;              // phone: spread by order, not by clock time
  const gap = Math.max(2.6, 3200 / Math.max(box.parentElement.clientWidth, 1));
  // Wide screens place dots by the time of the visit; when visits bunch up (an evening clinic, or many in a few
  // minutes) and would overflow the right edge, spread them by order instead so no dot hides another.
  let xs = order.map(p => horizonX(p.updated));
  for (let i = 1; i < xs.length; i++) xs[i] = Math.max(xs[i], xs[i - 1] + gap);
  const spread = narrow || (xs.length && xs[xs.length - 1] > 97);
  if (spread) xs = order.map((p, i) => 6 + (order.length > 1 ? (i * 88) / (order.length - 1) : 44));
  $('horizon').classList.toggle('by-order', spread);
  order.forEach((p, i) => {
    const x = xs[i];
    const lv = level(p);
    const b = document.createElement('button');
    b.className = 'dot ' + lv + (sel && sel.id === p.id ? ' on' : '');
    b.style.insetInlineStart = Math.min(x, 97) + '%';          // the day runs in the reading direction
    b.style.top = horizonY(p) + '%';
    b.setAttribute('aria-label', p.name + ', ' + t(LABEL[lv]));
    b.setAttribute('aria-pressed', String(!!sel && sel.id === p.id));
    b.title = p.name;
    b.appendChild(document.createElement('i'));
    b.onclick = () => store.select(p.id);
    box.appendChild(b);
  });
  $('horizon-empty').hidden = list.length > 0;
}

function earlier(list) {
  const sel = $('earlier');
  $('earlier-wrap').hidden = !list.length;
  sel.replaceChildren(new Option(t('Earlier patients ({n})', { n: list.length }), ''));
  list.forEach(p => sel.add(new Option(p.name + (window.i18n.lang === 'ar' ? '، ' : ', ') + new Date(p.updated).toLocaleDateString(window.i18n.locale), p.id)));
}

function track(prefix, ratio, above) {
  const sig = $(prefix), mark = $(prefix + '-mark');
  const pos = trackPos(ratio);
  sig.classList.toggle('has', pos !== null);
  sig.classList.toggle('above', !!above);
  if (pos !== null) mark.style.insetInlineStart = pos + '%';
}

function clinical(p) {
  const c = p.clinical, r = clinicalRatio(c);
  $('clin-when').textContent = c ? when(c.at) : '';
  $('clin-value').textContent = c ? pct(c.risk) : t('No data');
  $('clin-value').classList.toggle('empty', !c);
  const tick = $('clin-tick');
  tick.style.insetInlineStart = '50%';
  tick.hidden = !!c && r === null;
  if (!c) {
    $('clin-note').textContent = t('Enter clinical data to estimate her one-year risk.');
    track('clin', null);
    return;
  }
  const f = factorLine(c.inputs);
  $('clin-note').textContent = (r === null
    ? t('No age reference available.')
    : t((r > 1 ? 'Above' : 'Not above') + ' the reference for age {n} ({ref}, the estimate at her age when nothing else is known).', { n: c.inputs.age, ref: pct(c.reference) }))
    + (f ? ' ' + t('Given: {list}.', { list: f }) : '');
  track('clin', r, r > 1);
}

function mammo(p) {
  const m = p.mammo, r = mammoRatio(m);
  $('mam-when').textContent = m ? when(m.at) : '';
  $('mam-value').textContent = m ? m.probability.toFixed(3) : t('No image');
  $('mam-value').classList.toggle('empty', !m);
  $('mam-value').classList.toggle('alert', !!m && m.decision);
  $('mam').classList.toggle('alert', !!m && m.decision);
  $('mam-note').textContent = m
    ? t((m.decision ? 'Above' : 'Below') + ' the alert threshold ({t}).', { t: m.threshold.toFixed(4) })
      + (m.threshold_name === 'high_sensitivity' ? ' ' + t('More sensitive setting.') : m.threshold_name === 'high_specificity' ? ' ' + t('More specific setting.') : '')
    : t('Upload a mammogram (DICOM, PNG or JPG) to add the second signal.');
  track('mam', r, m && m.decision);

  const img = store.image(p.id), el = $('film-img'), roi = $('roi');
  $('film').hidden = !m && !img;
  $('frame').hidden = !(img && img.url);
  if (img && img.url) el.src = img.url; else el.removeAttribute('src');
  el.alt = m ? t(img && img.box ? 'Mammogram with the region the model looked at marked' : 'Mammogram') : '';
  roi.hidden = !(img && img.box);
  if (img && img.box) {
    const [x1, y1, x2, y2] = img.box;
    Object.assign(roi.style, { left: x1 * 100 + '%', top: y1 * 100 + '%', width: (x2 - x1) * 100 + '%', height: (y2 - y1) * 100 + '%' });
  }
  $('film-cap').textContent = !m ? ''
    : t(!img ? 'Image not kept after reload. Upload it again to view it.'
    : img.box ? 'Where the model looked. Shown only because the score is above the threshold.'
    : 'No region marked: the score is below the threshold.');
}

function thread(p) {
  const box = $('thread');
  box.replaceChildren(...p.messages.map(m => {
    const el = document.createElement('p');
    el.className = 'msg ' + m.role;
    el.dir = 'auto';
    const text = m.key ? t(m.key, m.vars) : (window.i18n.lang === 'ar' && m.ar) || m.text;      // m.ar: the demo day comes in both
    el.textContent = /[\u0600-\u06FF]/.test(text) ? text.replace(/\d[\d.,]*%/g, '\u2066$&\u2069') : text;   // keep "0.67%" in one piece
    return el;
  }));
  box.scrollTop = box.scrollHeight;
}

export function render() {
  const list = store.today(), sel = store.current();
  $('summary').textContent = summary(list);
  dots(list, sel);
  earlier(store.earlier());
  $('nopatient').hidden = !!sel;
  $('patient').hidden = !sel;
  if (!sel) return;
  $('pname').textContent = sel.name;
  const age = sel.clinical && sel.clinical.inputs && sel.clinical.inputs.age;
  $('pmeta').textContent = (age ? t('Age {n}, ', { n: age }) : '') + (store.isDemo(sel) ? t('demo patient') : '\u2066' + sel.phone + '\u2069');
  const v = verdict(sel);
  $('verdict').textContent = t(v.title);
  $('verdict').className = 'verdict ' + v.tone;
  $('why').textContent = v.why.map(s => t(s)).join(' ');
  clinical(sel);
  mammo(sel);
  thread(sel);
}
