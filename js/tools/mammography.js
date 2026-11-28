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

const mammography = {
  id: 'mammography',

  render(result) {
    const data = result.data;
    const roi = data.roi;
    const url = result.image;
    return '<div class="card img"><h3>Mammography analysis</h3><div class="big">'
      + Number(data.score).toFixed(2) + '</div><div>Prediction score for suspicious findings</div>'
      + '<div class="mam"><img src="' + url + '" alt="Uploaded mammography"><div class="roi" title="Suspicious region (ROI)" style="left:'
      + (roi.x * 100) + '%;top:' + (roi.y * 100) + '%;width:' + (roi.w * 100)
      + '%;height:' + (roi.h * 100) + '%"></div></div>'
      + '<div class="row"><span>Highlighted region</span><span>1 ROI</span></div>'
      + '<div class="row"><span>Tool status</span><span class="ok">Completed</span></div>'
      + '<p class="note">The score is the model’s confidence in an image-based finding. It is separate from the clinical risk estimate. Demo values until the model is connected.</p></div>';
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
      if (!file.type.startsWith('image/')) {
        onMessage('That file isn’t an image. Upload a mammography image (JPG or PNG).');
        return;
      }
      const url = await shrink(file);
      selectedImage = { url, name: file.name };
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
