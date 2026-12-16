// Estimate stereo direction from channel power, then check which channel
// leads when a correlated source has similar power at both microphones.
export function direction(
  left: Float32Array,
  right: Float32Array,
  l: number,
  r: number,
  rate: number,
) {
  const balance = (r - l) / (r + l + 1e-12);
  if (Math.abs(balance) > 0.15) return Math.tanh(2.5 * balance);
  const span = Math.min(48, Math.round(rate * 0.0007));
  let best = -1,
    at = 0,
    center = 0;
  const start = span,
    end = left.length - span;
  for (let lag = -span; lag <= span; lag++) {
    let cross = 0,
      a = 0,
      b = 0;
    for (let i = start; i < end; i += 2) {
      const x = left[i],
        y = right[i + lag];
      cross += x * y;
      a += x * x;
      b += y * y;
    }
    const score = cross / (Math.sqrt(a * b) + 1e-12);
    if (!lag) center = score;
    if (score > best) {
      best = score;
      at = lag;
    }
  }
  if (best > 0.65 && best - center > 0.035)
    return -Math.tanh((2.6 * at) / span);
  return Math.abs(balance) < 0.045 ? 0 : Math.tanh(2.5 * balance);
}
