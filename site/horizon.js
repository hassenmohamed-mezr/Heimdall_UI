// Home page: the dots on the horizon come and go, like women being seen through the day. Decoration only: no real data.
// Amber stays above the line, "near" just below it, "below" further down. Without this script, or when the visitor
// asked for reduced motion, the dots simply stay where home.html puts them.
(() => {
  const field = document.querySelector('.watch .field');
  if (!field || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const line = document.querySelector('.watch .horizon-line');
  const tag = document.querySelector('.watch .wtag');
  const dots = [...field.querySelectorAll('.dot')];
  const FADE = 1100, MIN_AMBER = 2;
  const rand = (a, b) => a + Math.random() * (b - a);
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const kind = d => d.classList.contains('rise') ? 'above' : d.classList.contains('hollow') ? 'below' : 'near';
  const shown = k => dots.filter(d => d.classList.contains('on') && kind(d) === k).length;

  // The area each kind may use, in pixels of the field.
  function area(k) {
    const w = field.clientWidth, h = field.clientHeight, y = line.offsetTop, under = h - y;
    if (k === 'above') {                              // keep clear of the words, on whichever side the language puts them
      const up = [24, Math.max(26, y - 30)];
      return document.documentElement.dir === 'rtl' ? [28, Math.max(tag.offsetLeft - 36, w * .3), ...up]
        : [Math.min(tag.offsetLeft + tag.offsetWidth + 36, w * .7), w - 28, ...up];
    }
    if (k === 'near') return [16, w - 16, y + 20, y + under * .38];
    return [16, w - 16, y + under * .55, h - 10];
  }

  // A random free place: the candidate farthest from the dots on screen, or the first one with enough room.
  function place(d) {
    const [x0, x1, y0, y1] = area(kind(d));
    const others = dots.filter(o => o !== d && o.at).map(o => o.at);
    let best = null, room = -1;
    for (let i = 0; i < 24 && room < 64; i++) {
      const p = [rand(x0, x1), rand(y0, y1)];
      const near = Math.min(...others.map(o => Math.hypot(o[0] - p[0], o[1] - p[1])), 999);
      if (near > room) { room = near; best = p; }
    }
    d.at = best;
    d.style.setProperty('--x', 100 * best[0] / field.clientWidth + '%');
    d.style.setProperty('--y', 100 * best[1] / field.clientHeight + '%');
  }

  async function live(d, first) {
    await wait(first);
    for (;;) {
      place(d);
      d.offsetWidth;                                  // apply the new place before fading in
      d.classList.add('on');
      await wait(FADE + rand(2200, 6000));
      while (document.hidden || (kind(d) === 'above' && shown('above') <= MIN_AMBER)) await wait(rand(500, 1500));
      d.classList.remove('on');
      await wait(FADE);
      d.at = null;
      await wait(rand(300, 2600));
    }
  }

  // Language changed: the amber dots move to the mirrored spot, so none sits on the words.
  document.addEventListener('langchange', () => dots.forEach(d => {
    if (kind(d) !== 'above' || !d.at) return;
    d.at = [field.clientWidth - d.at[0], d.at[1]];
    d.style.setProperty('--x', 100 * d.at[0] / field.clientWidth + '%');
  }));

  field.classList.add('live');
  let amber = 0;
  dots.forEach(d => live(d, kind(d) === 'above' ? 500 + 700 * amber++ : rand(100, 2600)));
})();
