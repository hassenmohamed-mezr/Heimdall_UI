// Where a patient stands. Pure functions of the stored signals; no DOM.
//   alert : the mammogram score is at/above its decision threshold (the model's own decision)
//   watch : clinical risk is above the age reference (same model, same age, every other factor unknown)
//   quiet : at least one signal, none above its reference
//   none  : no signal yet
export const HORIZON = 46;            // % from the top of the horizon strip (matches --horizon in the CSS)

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

export const clinicalRatio = c => (c && c.reference ? c.risk / c.reference : null);
export const mammoRatio = m => (m ? m.probability / m.threshold : null);

export function level(p) {
  if (p.mammo && p.mammo.decision) return 'alert';
  const r = clinicalRatio(p.clinical);
  if (r !== null && r > 1) return 'watch';
  return p.mammo || p.clinical ? 'quiet' : 'none';
}

// Position on a track whose midpoint (50%) is the reference / threshold.
export function trackPos(ratio) {
  if (ratio === null) return null;
  return ratio <= 1 ? clamp(50 * ratio, 3, 50) : clamp(50 + 47 * (1 - 1 / ratio), 50, 97);
}

// Height on the horizon strip, in % from the top.
export function horizonY(p) {
  const lv = level(p);
  const m = mammoRatio(p.mammo), c = clinicalRatio(p.clinical);
  if (lv === 'alert') return clamp(HORIZON - 8 - 26 * (1 - 1 / m), 10, HORIZON - 8);
  if (lv === 'watch') return clamp(HORIZON + 6 + 10 / c, HORIZON + 6, HORIZON + 14);
  if (lv === 'none') return 90;
  const r = Math.max(m ?? 0, c ?? 0);
  return clamp(HORIZON + 16 + 30 * (1 - r), HORIZON + 16, 86);
}

// Horizontal position from the time of the last change: 08:00 at the start of the strip, 20:00 at its end (left to right, or right to left in Arabic).
export function horizonX(time) {
  const d = new Date(time);
  const h = d.getHours() + d.getMinutes() / 60;
  return clamp(4 + ((h - 8) / 12) * 92, 3, 97);
}

const pct = (v, nd = 2) => (v * 100).toFixed(nd) + '%';

// title and why are the English sentences; the view shows them in the chosen language.
export function verdict(p) {
  const lv = level(p);
  const c = p.clinical, m = p.mammo;
  const clinAbove = clinicalRatio(c) > 1;
  if (lv === 'alert') {
    return { tone: 'alert', title: 'Above the line. Needs your review.',
      why: ['The mammogram score is above the alert threshold.',
        clinAbove ? 'Her clinical risk is also above the reference for her age.' : c ? 'Her clinical risk is not above the reference for her age.' : 'No clinical data yet.'] };
  }
  if (lv === 'watch') {
    return { tone: 'watch', title: 'Near the line.',
      why: ['Her clinical risk is above the reference for her age.',
        m ? 'The mammogram score is below its threshold.' : 'No mammogram has been analysed.'] };
  }
  if (lv === 'quiet') {
    return { tone: 'quiet', title: 'Below the line.',
      why: ['No signal is above its reference.',
        ...(!m ? ['No mammogram has been analysed.'] : !c ? ['No clinical data yet.'] : [])] };
  }
  return { tone: 'none', title: 'No signals yet.', why: ['Enter clinical data or upload a mammogram.'] };
}

export { pct };
