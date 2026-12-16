// Team editor: list, edit, reorder and remove members; crop each photo to 4:5 (640x800 JPEG) in the browser.
(() => {
  const { t } = i18n;
  const $ = s => document.querySelector(s);
  const roster = $('#roster'), notice = $('#notice');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const pending = new Map();                       // member id (or "new") -> cropped photo Blob
  let team = { slots: 7, members: [] };

  function say(text, bad) { notice.textContent = text; notice.classList.toggle('bad', !!bad); }

  async function call(method, url, body) {
    const r = await fetch(url, { method, body, headers: body && !(body instanceof FormData) ? { 'Content-Type': 'application/json' } : {} });
    if (r.status === 401) { location.assign('/login?next=/app/team.html'); throw new Error(t('Sign in again.')); }
    const data = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(data.detail ? t(data.detail) : t('The Heimdall service returned {n}.', { n: r.status }));
    return data;
  }

  function render() {
    roster.innerHTML = team.members.map((m, i) => `
      <li class="admin-card member-form" data-id="${esc(m.id)}">
        <button type="button" class="photo-pick" data-pick="${esc(m.id)}" aria-label="${esc(t('Change the photo of {name}', m))}">
          <img src="${esc(m.photo)}${m.photo ? '?v=' + Date.now() : ''}" alt="" ${m.photo ? '' : 'hidden'}><span>${m.photo ? 'Change photo' : 'Choose photo'}</span>
        </button>
        <div class="fields">
          <label>Name<input name="name" dir="auto" maxlength="60" required value="${esc(m.name)}"></label>
          <label><span>Position <span class="opt">(optional)</span></span><input name="role" dir="auto" maxlength="60" value="${esc(m.role)}" placeholder="Leave empty for none"></label>
        </div>
        <div class="actions">
          <button class="btn solid" data-act="save">Save</button>
          <button class="btn icon" data-act="up" ${i === 0 ? 'disabled' : ''} aria-label="${esc(t('Move {name} up', m))}">↑</button>
          <button class="btn icon" data-act="down" ${i === team.members.length - 1 ? 'disabled' : ''} aria-label="${esc(t('Move {name} down', m))}">↓</button>
          <button class="btn danger" data-act="remove">Remove</button>
        </div>
      </li>`).join('') || '<li class="empty">No members yet. Add the first one below.</li>';
    $('#slots').value = team.slots;
    i18n.apply(roster);
  }

  async function load() {
    try { team = await call('GET', '/api/team'); render(); } catch (e) { say(e.message, true); }
  }

  roster.addEventListener('click', async e => {
    const btn = e.target.closest('button[data-act]'); if (!btn) return;
    const li = btn.closest('li'), id = li.dataset.id;
    const name = li.querySelector('[name=name]').value, role = li.querySelector('[name=role]').value;
    try {
      if (btn.dataset.act === 'save') {
        const fd = new FormData(); fd.append('name', name); fd.append('role', role);
        if (pending.has(id)) fd.append('photo', pending.get(id), 'photo.jpg');
        team = await call('PUT', `/api/team/${id}`, fd); pending.delete(id); say(t('Saved {name}.', { name }));
      } else if (btn.dataset.act === 'remove') {
        if (!confirm(t('Remove {name} from the Contributors page? This deletes the photo too.', { name }))) return;
        team = await call('DELETE', `/api/team/${id}`); say(t('{name} removed.', { name }));
      } else {
        const ids = team.members.map(m => m.id), i = ids.indexOf(id), j = btn.dataset.act === 'up' ? i - 1 : i + 1;
        [ids[i], ids[j]] = [ids[j], ids[i]];
        team = await call('POST', '/api/team/order', JSON.stringify({ ids })); say(t('Order saved.'));
      }
      render();
    } catch (err) { say(err.message, true); }
  });

  $('#add-form').addEventListener('submit', async e => {
    e.preventDefault();
    const f = e.target, fd = new FormData(); fd.append('name', f.name.value); fd.append('role', f.role.value);
    if (pending.has('new')) fd.append('photo', pending.get('new'), 'photo.jpg');
    try {
      team = await call('POST', '/api/team', fd); pending.delete('new'); f.reset();
      const pick = f.querySelector('.photo-pick'); pick.querySelector('img').hidden = true; pick.querySelector('span').textContent = t('Choose photo');
      render(); say(t('Member added.'));
    } catch (err) { say(err.message, true); }
  });

  $('#slots-form').addEventListener('submit', async e => {
    e.preventDefault();
    try { team = await call('POST', '/api/team/slots', JSON.stringify({ slots: Number($('#slots').value) })); render(); say(t('Places saved.')); }
    catch (err) { say(err.message, true); }
  });

  // ---------------------------------------------------------------- cropper
  const file = $('#file'), dlg = $('#cropper'), cv = $('#crop-canvas'), ctx = cv.getContext('2d'), zoom = $('#crop-zoom');
  let target = null, img = null, base = 1, ox = 0, oy = 0, drag = null;

  document.addEventListener('click', e => {
    const pick = e.target.closest('.photo-pick'); if (!pick) return;
    target = pick; file.value = ''; file.click();
  });

  file.addEventListener('change', () => {
    const f = file.files[0]; if (!f) return;
    if (f.size > 15 * 2**20) { say(t('That photo is larger than 15 MB. Choose a smaller one.'), true); return; }
    const url = URL.createObjectURL(f), im = new Image();
    im.onload = () => {
      img = im; base = Math.max(cv.width / im.width, cv.height / im.height);
      zoom.value = 1; ox = (cv.width - im.width * base) / 2; oy = (cv.height - im.height * base) / 2;
      draw(); dlg.showModal();
    };
    im.onerror = () => say(t('That file could not be read as an image.'), true);
    im.src = url;
  });

  function clamp() {
    const s = base * zoom.value, w = img.width * s, h = img.height * s;
    ox = Math.min(0, Math.max(cv.width - w, ox)); oy = Math.min(0, Math.max(cv.height - h, oy));
  }
  function draw() {
    clamp(); const s = base * zoom.value;
    ctx.fillStyle = '#E8ECEE'; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.drawImage(img, ox, oy, img.width * s, img.height * s);
  }
  zoom.addEventListener('input', () => {
    const prev = cv._s || base, s = base * zoom.value, cx = cv.width / 2, cy = cv.height / 2;
    ox = cx - (cx - ox) * s / prev; oy = cy - (cy - oy) * s / prev; cv._s = s; draw();
  });
  cv.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, ox, oy }; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => {
    if (!drag) return; const k = cv.width / cv.getBoundingClientRect().width;
    ox = drag.ox + (e.clientX - drag.x) * k; oy = drag.oy + (e.clientY - drag.y) * k; draw();
  });
  cv.addEventListener('pointerup', () => { drag = null; });

  dlg.addEventListener('close', () => {
    cv._s = null;
    if (dlg.returnValue !== 'ok' || !img || !target) return;
    const out = document.createElement('canvas'); out.width = 640; out.height = 800;
    const k = out.width / cv.width, s = base * zoom.value * k;
    const o = out.getContext('2d'); o.fillStyle = '#E8ECEE'; o.fillRect(0, 0, 640, 800);
    o.drawImage(img, ox * k, oy * k, img.width * s, img.height * s);
    out.toBlob(b => {
      pending.set(target.dataset.pick, b);
      const pv = target.querySelector('img'); pv.src = URL.createObjectURL(b); pv.hidden = false;
      target.querySelector('span').textContent = t('Change photo');
      say(t(target.dataset.pick === 'new' ? 'Photo ready. Press Add member.' : 'Photo ready. Press Save.'));
    }, 'image/jpeg', 0.9);
  });

  load();
})();
