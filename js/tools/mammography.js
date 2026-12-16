import { setImage, update } from '../store.js';

const shrink = file => new Promise(resolve => {      // small preview for PNG/JPG (DICOM: the server sends one)
  const img = new Image();
  const url = URL.createObjectURL(file);
  img.onload = () => {
    const s = Math.min(1, 900 / Math.max(img.width, img.height));
    const c = document.createElement('canvas');
    c.width = img.width * s; c.height = img.height * s;
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    URL.revokeObjectURL(url);
    resolve(c.toDataURL('image/jpeg', 0.8));
  };
  img.onerror = () => { URL.revokeObjectURL(url); resolve(null); };
  img.src = url;
});

export default {
  id: 'mammography',

  // data = { probability, decision, threshold, threshold_name, box_normalized | null, preview (data URI) }
  apply(patient, data, image) {
    update(patient, { film: null, mammo: {
      probability: Number(data.probability), threshold: Number(data.threshold),
      threshold_name: data.threshold_name || 'balanced', decision: !!data.decision, at: Date.now()
    } });
    setImage(patient.id, { url: data.preview || (image && image.preview) || null,
      box: data.decision && Array.isArray(data.box_normalized) ? data.box_normalized : null });
  },

  initialize({ send, say }) {
    const input = document.getElementById('file');
    document.getElementById('attach').onclick = () => input.click();
    input.onchange = async () => {
      const file = input.files[0];
      input.value = '';
      if (!file) return;
      const isDicom = /\.(dcm|dicom)$/i.test(file.name);
      if (!isDicom && !file.type.startsWith('image/')) {
        say('Unsupported file. Upload a mammogram as DICOM (.dcm), PNG or JPG.');
        return;
      }
      send({ image: { file, name: file.name, preview: isDicom ? null : await shrink(file) } });
    };
  }
};
