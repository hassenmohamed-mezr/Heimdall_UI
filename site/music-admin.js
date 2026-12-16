// Music screen: choose the track visitors hear, listen to it, add, rename and remove tracks. Every change saves at once.
(() => {
  const { t } = i18n;
  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const clock = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  const list = $('#tracks'), notice = $('#notice'), player = new Audio();
  let lib = null, hearing = null;

  function say(text, bad) { notice.textContent = text; notice.classList.toggle('bad', !!bad); }

  async function call(method, url, body) {
    const form = body instanceof FormData;
    const r = await fetch(url, { method, body: body && !form ? JSON.stringify(body) : body, headers: body && !form ? { 'Content-Type': 'application/json' } : {} });
    if (r.status === 401) { location.assign('/login?next=/app/music.html'); throw new Error(t('Sign in again.')); }
    const data = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(typeof data.detail === 'string' ? t(data.detail) : t('The Heimdall service returned {n}.', { n: r.status }));
    return data;
  }
  const attempt = async (work, done) => {
    try { lib = await work(); say(done ? t(...done) : ''); } catch (e) { say(e.message, true); }
    render();
  };

  function render() {
    if (!lib) return;
    $('#enabled').checked = lib.enabled;
    $('#volume').value = lib.volume;
    $('#volume-out').textContent = '⁦' + lib.volume + '%⁩';
    list.innerHTML = lib.tracks.map(m => `
      <li class="admin-card track${m.id === lib.current ? ' chosen' : ''}" data-id="${esc(m.id)}">
        <label class="choose"><input type="radio" name="current" ${m.id === lib.current ? 'checked' : ''} aria-label="${esc(t('Play {name} on the site', { name: m.title }))}"><span>${m.id === lib.current ? 'Plays on the site' : 'Use this one'}</span></label>
        <input class="title" maxlength="60" dir="auto" value="${esc(m.title)}" aria-label="Title">
        <span class="time" translate="no">${m.seconds ? '⁦' + clock(m.seconds) + '⁩' : ''}</span>
        <div class="actions">
          <button type="button" class="btn" data-act="hear">${hearing === m.id ? 'Stop' : 'Listen'}</button>
          <button type="button" class="btn danger" data-act="remove">Remove</button>
        </div>
      </li>`).join('') || '<li class="empty">No tracks yet. Add the first one below.</li>';
    i18n.apply(list);
  }

  function stop() { player.pause(); hearing = null; }
  player.onended = () => { stop(); render(); };

  list.addEventListener('change', e => {
    const id = e.target.closest('li').dataset.id;
    if (e.target.name === 'current') attempt(() => call('POST', '/api/music/settings', { current: id }), ['Saved. Visitors hear it from their next page.']);
    else attempt(() => call('PUT', '/api/music/library/' + id, { title: e.target.value }), ['Title saved.']);
  });
  list.addEventListener('click', e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const m = lib.tracks.find(x => x.id === b.closest('li').dataset.id);
    if (b.dataset.act === 'remove') {
      if (!confirm(t('Remove {name}? The file is deleted from Heimdall.', { name: m.title }))) return;
      if (hearing === m.id) { stop(); player.removeAttribute('src'); player.load(); }
      attempt(() => call('DELETE', '/api/music/library/' + m.id), ['{name} removed.', { name: m.title }]);
      return;
    }
    if (hearing === m.id) stop();
    else {
      hearing = m.id; player.src = m.url; player.volume = lib.volume / 100;      // at the volume visitors hear
      player.play().catch(() => { stop(); say(t('This track could not be played.'), true); render(); });
    }
    render();
  });

  $('#enabled').onchange = e => attempt(() => call('POST', '/api/music/settings', { enabled: e.target.checked }), [e.target.checked ? 'Music is on.' : 'Music is off.']);
  $('#volume').oninput = e => { $('#volume-out').textContent = '⁦' + e.target.value + '%⁩'; player.volume = e.target.value / 100; };
  $('#volume').onchange = e => attempt(() => call('POST', '/api/music/settings', { volume: Number(e.target.value) }), ['Volume saved.']);

  $('#pick').onclick = () => { $('#file').value = ''; $('#file').click(); };
  $('#file').onchange = async () => {
    const f = $('#file').files[0]; if (!f) return;
    if (f.size > 15 * 2**20) { say(t('The file is too large (at most 15 MB).'), true); return; }
    $('#pick').disabled = true;
    say(t('Adding the track…'));
    const url = URL.createObjectURL(f);
    const seconds = await new Promise(done => {
      const a = new Audio();
      a.onloadedmetadata = () => done(Number.isFinite(a.duration) ? a.duration : 0);
      a.onerror = () => done(-1);
      a.src = url;
    });
    URL.revokeObjectURL(url);
    if (seconds < 0) say(t('The music must be an MP3 or OGG file.'), true);
    else {
      const fd = new FormData();
      fd.append('file', f); fd.append('seconds', seconds);
      fd.append('title', f.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').replace(/\s\d{4,}$/, '').slice(0, 60));
      await attempt(() => call('POST', '/api/music/library', fd), [seconds > 200 ? 'Track added. It is longer than three minutes, so pages load it more slowly.' : 'Track added.']);
    }
    $('#pick').disabled = false;
  };

  document.addEventListener('langchange', () => { say(''); render(); });
  call('GET', '/api/music/library').then(d => { lib = d; render(); }).catch(e => say(e.message, true));
})();
