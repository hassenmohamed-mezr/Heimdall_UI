// Welcome music on the public pages (home, contributors, sign in). Never inside the app: doctors work there.
//  - Browsers allow no sound before the visitor's first click, tap or key, so the music starts with that, fading in.
//  - The button mutes it; the choice is remembered in this browser. Moving between pages continues the same track.
//  - Each round fades out at its end and fades in again. A hidden tab is silent.
(() => {
  const IN = 3, OUT = 4, QUICK = .6;                             // seconds
  const PREF = 'heimdall.sound', PLACE = 'heimdall.sound.at';
  const read = (s, k) => { try { return s.getItem(k); } catch { return null; } };
  const write = (s, k, v) => { try { s.setItem(k, v); } catch { /* private mode: works for this page */ } };
  const { t } = i18n;
  const GESTURES = ['click', 'touchend', 'keydown'];

  let track, level, audio, ctx, gain, button, ending = false, muted = read(localStorage, PREF) === 'off';
  let playing = false, busy = false;

  fetch('/api/music').then(r => (r.ok ? r.json() : Promise.reject())).then(m => {
    if (!m.track) return;
    track = m.track; level = m.volume;
    addButton();
    document.addEventListener('langchange', show);
    document.addEventListener('visibilitychange', () => (document.hidden ? pause() : !muted && audio && start()));
    addEventListener('pagehide', remember);
    if (muted || (navigator.connection && navigator.connection.saveData)) return;   // saving data: only on request
    GESTURES.forEach(g => document.addEventListener(g, firstTouch, { passive: true }));
    if (read(sessionStorage, PLACE)) start();                    // came from another page of the site: usually allowed at once
  }).catch(() => {});

  function firstTouch(e) {
    if (button.contains(e.target)) return;                       // the button decides for itself
    if (muted) return;
    if (!read(sessionStorage, PLACE)) write(sessionStorage, PLACE, JSON.stringify({ id: track.id, time: 0 }));   // that click may open another page
    start();
  }

  function build() {
    audio = new Audio();
    audio.preload = 'auto';
    audio.src = track.url;
    const at = JSON.parse(read(sessionStorage, PLACE) || 'null');
    if (at && at.id === track.id) audio.addEventListener('loadedmetadata', () => { if (at.time < audio.duration - OUT - 1) audio.currentTime = at.time; }, { once: true });
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) {                                                    // a gain node also works on iPhones, which ignore audio.volume
      ctx = new Ctx();
      gain = ctx.createGain();
      gain.gain.value = 0;
      ctx.createMediaElementSource(audio).connect(gain).connect(ctx.destination);
    } else audio.volume = level;
    audio.addEventListener('timeupdate', () => {
      const left = audio.duration - audio.currentTime;
      if (playing && !ending && left < OUT) { ending = true; fade(0, Math.max(left - .1, .1)); }
    });
    audio.addEventListener('ended', () => { ending = false; audio.currentTime = 0; if (playing) audio.play().then(() => fade(level, IN)).catch(() => {}); });
  }

  function fade(to, seconds) {
    if (!gain) return;
    const now = ctx.currentTime, g = gain.gain, from = g.value;
    g.cancelScheduledValues(now);
    g.setValueAtTime(from, now);
    g.linearRampToValueAtTime(to, now + seconds);
  }

  async function start() {
    if (playing || busy || document.hidden) return;
    busy = true;
    try {
      if (!audio) build();
      if (ctx && ctx.state !== 'running') await Promise.race([ctx.resume(), new Promise(r => setTimeout(r, 400))]);
      if (ctx && ctx.state !== 'running') return;                 // not allowed yet: the next click tries again
      await audio.play();
      if (muted) { audio.pause(); return; }
      playing = true; ending = false;
      fade(level, IN);
      GESTURES.forEach(g => document.removeEventListener(g, firstTouch));
    } catch { /* not allowed yet, or the file is missing */ } finally { busy = false; show(); }
  }

  function pause() {
    if (!playing) return;
    playing = false;
    remember();
    fade(0, QUICK);
    setTimeout(() => { if (!playing) audio.pause(); }, gain ? QUICK * 1000 + 50 : 0);
    show();
  }

  function remember() { if (audio && audio.currentTime) write(sessionStorage, PLACE, JSON.stringify({ id: track.id, time: audio.currentTime })); }

  function addButton() {
    button = document.createElement('button');
    button.type = 'button';
    button.className = 'sound';
    button.setAttribute('translate', 'no');
    button.innerHTML = `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M4 9.5v5h3.2L12 18.5v-13L7.2 9.5z"/><g class="waves"><path d="M15.2 9.2a4 4 0 0 1 0 5.6"/><path d="M17.8 6.8a7.4 7.4 0 0 1 0 10.4"/></g><path class="off" d="M16 9.5l5 5M21 9.5l-5 5"/></svg><span></span>`;
    button.onclick = () => {
      if (playing) { muted = true; write(localStorage, PREF, 'off'); pause(); }
      else { muted = false; write(localStorage, PREF, 'on'); start(); }
      show();
    };
    document.body.append(button);
    show();
  }

  function show() {
    const label = t(playing ? 'Turn the music off' : 'Play music');
    button.classList.toggle('on', playing);
    button.classList.toggle('muted', muted);
    button.setAttribute('aria-label', label);
    button.title = playing ? label + ' · ' + track.title : label;
    button.lastChild.textContent = playing || muted ? '' : t('Play music');   // words only while the music waits for the first click
  }
})();
