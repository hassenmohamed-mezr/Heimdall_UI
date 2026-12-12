const $ = id => document.getElementById(id);
let selectedImage = null;

function shrink(file) {
  return new Promise(resolve => {
    const image = new Image();
    const url = URL.createObjectURL(file);
    image.onload = () => {
      const scale = Math.min(1, 520 / Math.max(image.width, image.height));
      const canvas = document.createElement('canvas');
      canvas.width = image.width * scale;
      canvas.height = image.height * scale;
      canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/jpeg', 0.7));
    };
    image.src = url;
  });
}

function clearImage() {
  selectedImage = null;
  $('preview').style.display = 'none';
  $('file').value = '';
}

const escapeHtml = value => String(value ?? '').replace(/[&<>]/g, character => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;'
}[character]));
const BLANK = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';

const mammography = {
  id: 'mammography',

  // result.data = { probability 0..1, decision, threshold, threshold_name, box_normalized [x1,y1,x2,y2] | null (null below the threshold),
  //                 preview (data-URI JPEG from the server), disclaimer }
  render(result) {
    const data = result.data;
    const b = data.box_normalized;
    const url = data.preview || result.image || BLANK;
    const pc = value => (Math.round(value * 10000) / 100) + '%';
    const roi = b
      ? '<div class="roi" title="Model attention region (illustrative)" style="left:' + pc(b[0]) + ';top:' + pc(b[1])
        + ';width:' + pc(b[2] - b[0]) + ';height:' + pc(b[3] - b[1]) + '"></div>'
      : '';
    const above = !!data.decision;
    return '<div class="card img"><h3>Mammography analysis</h3><div class="big">'
      + Number(data.probability).toFixed(3) + '</div><div>Calibrated model score (0–1)</div>'
      + '<div class="mam"><img src="' + url + '" alt="Mammogram">' + roi + '</div>'
      + '<div class="row"><span>Decision threshold (' + escapeHtml(data.threshold_name) + ')</span><span>' + Number(data.threshold).toFixed(4) + '</span></div>'
      + '<div class="row"><span>Result</span><span class="' + (above ? '' : 'ok') + '" style="' + (above ? 'color:var(--gold)' : '') + '">'
      + (above ? 'Above threshold' : 'Below threshold') + '</span></div>'
      + '<div class="row"><span>Highlighted region</span><span>' + (b ? 'Model attention (illustrative)' : 'None (shown only above the threshold)') + '</span></div>'
      + '<div class="row"><span>Tool status</span><span class="ok">Completed</span></div>'
      + '<p class="note">' + escapeHtml(data.disclaimer || 'Research/demo only. The score is a model output, not a diagnosis.')
      + ' It is separate from the clinical risk estimate.</p></div>';
  },

  initialize({ onImageSelect, onMessage, hasCurrentSession, askForPatient }) {
    const requireSession = action => () => {
      if (hasCurrentSession()) action();
      else askForPatient(action);
    };
    $('attach').onclick = $('a-img').onclick = requireSession(() => $('file').click());
    $('file').onchange = async event => {
      const file = event.target.files[0];
      if (!file) return;
      const isDicom = /\.(dcm|dicom)$/i.test(file.name);
      if (!isDicom && !file.type.startsWith('image/')) {
        onMessage('Unsupported file. Upload a mammogram as DICOM (.dcm), PNG or JPG.');
        return;
      }
      // The ORIGINAL file is kept in `file` and is what gets analysed; `url` is only a small preview (none for DICOM).
      const url = isDicom ? BLANK : await shrink(file);
      selectedImage = { url, name: file.name, file, isDicom };
      $('pimg').src = url;
      $('pname').textContent = file.name;
      $('preview').style.display = 'flex';
      onImageSelect(selectedImage);
    };
    $('pclear').onclick = clearImage;
  },

  getSelectedImage() {
    return selectedImage;
  },

  clearImage
};

export default mammography;
