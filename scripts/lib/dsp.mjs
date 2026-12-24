/* Listening by numbers: spectrum, tempo, share of drums, and joins that nobody hears. No packages needed. */
export function fft(re, im) { const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } } const [C, S] = twiddle(n); for (let l = 2; l <= n; l <<= 1) { const h = l >> 1, st = n / l; for (let i = 0; i < n; i += l) for (let k = 0; k < h; k++) { const c = C[k * st], s = S[k * st], a = i + k, b = a + h, x = re[b] * c - im[b] * s, y = re[b] * s + im[b] * c; re[b] = re[a] - x; im[b] = im[a] - y; re[a] += x; im[a] += y; } } }
const tw = {}; function twiddle(n) { return (tw[n] ||= [Float64Array.from({ length: n / 2 }, (_, i) => Math.cos((-2 * Math.PI * i) / n)), Float64Array.from({ length: n / 2 }, (_, i) => Math.sin((-2 * Math.PI * i) / n))]); }
/* power spectrum, one row per hop. Two rows go through one transform, as its real and its imaginary part. */
export function spectrum(x, n, hop) {
  const rows = Math.max(1, Math.floor((x.length - n) / hop) + 1), half = n / 2, out = new Float32Array(rows * half), w = Float64Array.from({ length: n }, (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / n)), re = new Float64Array(n), im = new Float64Array(n);
  for (let r = 0; r < rows; r += 2) {
    const a = r * hop, b = a + hop, two = r + 1 < rows; for (let i = 0; i < n; i++) { re[i] = (x[a + i] || 0) * w[i]; im[i] = two ? (x[b + i] || 0) * w[i] : 0; } fft(re, im);
    for (let k = 0; k < half; k++) { const m = k ? n - k : 0, p = (re[k] + re[m]) / 2, q = (im[k] - im[m]) / 2, u = (im[k] + im[m]) / 2, v = (re[m] - re[k]) / 2; out[r * half + k] = p * p + q * q; if (two) out[(r + 1) * half + k] = u * u + v * v; }
  }
  return { rows, half, p: out };
}
/* energy in log bands, in dB */
export function bands(S, rate, lo, hi, count) { const n = S.half * 2, edge = Array.from({ length: count + 1 }, (_, i) => lo * (hi / lo) ** (i / count)), out = new Float32Array(S.rows * count), ix = edge.map((f) => (f * n) / rate); for (let r = 0; r < S.rows; r++) for (let b = 0; b < count; b++) { let a = Math.floor(ix[b]), z = Math.max(a + 1, Math.ceil(ix[b + 1])), s = 0; for (let k = a; k < z && k < S.half; k++) s += S.p[r * S.half + k]; out[r * count + b] = 10 * Math.log10(s / (z - a) + 1e-9); } return out; }
export function onsets(B, count) { const rows = B.length / count, o = new Float32Array(rows); for (let r = 1; r < rows; r++) { let s = 0; for (let b = 0; b < count; b++) { const d = B[r * count + b] - B[(r - 1) * count + b]; if (d > 0) s += Math.min(d, 24); } o[r] = s / count; } const out = new Float32Array(rows); for (let r = 0; r < rows; r++) { let s = 0, n = 0; for (let k = Math.max(0, r - 40); k < Math.min(rows, r + 40); k++) { s += o[k]; n++; } out[r] = Math.max(0, o[r] - s / n); } return out; }
/* beats a minute. "near" is the tempo that was asked for: it settles half and double readings. */
export function tempo(o, fps, near) { const ac = (l) => { const a = Math.floor(l), f = l - a; let s = 0; const n = o.length - a - 2; if (n < 50) return 0; for (let i = 0; i < n; i++) s += o[i] * (o[i + a] * (1 - f) + o[i + a + 1] * f); return s / n; }; const z = ac(0) || 1; let best = [0, 0]; const lo = near ? near * 0.92 : 60, hi = near ? near * 1.08 : 180; for (let b = lo; b <= hi; b += 0.1) { let s = 0; for (const [k, w] of [[1, 1], [2, 1], [4, 1.2], [8, 0.8]]) s += w * ac((k * fps * 60) / b); s = (s / z) * (near ? 1 : Math.exp(-0.5 * (Math.log2(b / 100) / 0.9) ** 2)); if (s > best[1]) best = [b, s]; } return { bpm: +best[0].toFixed(1), clear: +best[1].toFixed(2) }; }
/* how much of the sound is hits (drums, clicks) and how much is tones, 0 to 1 */
export function drumShare(S) { const R = S.rows, H = S.half, K = 17, h = K >> 1, buf = new Float32Array(K), med = (get) => { let n = 0; for (let i = 0; i < K; i++) { const v = get(i - h); let j = n++; while (j > 0 && buf[j - 1] > v) { buf[j] = buf[j - 1]; j--; } buf[j] = v; } return buf[n >> 1]; }; let hit = 0, all = 0; const row = new Float32Array(R); for (let r = 0; r < R; r++) for (let k = 1; k < H; k++) { const v = S.p[r * H + k]; if (v < 1e-7) continue; const t = med((d) => S.p[Math.min(R - 1, Math.max(0, r + d)) * H + k]), f = med((d) => S.p[r * H + Math.min(H - 1, Math.max(0, k + d))]), m = (f * f) / (f * f + t * t + 1e-20); hit += v * m; all += v; row[r] += v * m; } return hit / (all || 1); }

/* The last chord: the last clear start of a sound that is still loud. What comes after it only rings out. */
export function lastChord(o, level, fps) { const top = Math.max(...level); let end = level.length - 1; while (end > 0 && level[end] < top - 34) end--; for (let i = end; i > end - 14 * fps && i > 3; i--) if (o[i] > 2 && o[i] >= Math.max(o[i - 1], o[i - 2], o[i + 1] || 0, o[i + 2] || 0) && Math.max(level[i + 2] ?? -99, level[i + 5] ?? -99) > top - 17) return i / fps; return Math.max(0, end / fps - 3); }

/* Makes a song n bars longer or shorter. It looks for two moments that sound the same and are exactly that far apart, and jumps there.
   x: stereo, woven. Gives { x, at, distance, cost } */
export function jump(x, rate, mono, mrate, bar, n, keep) {
  const HOP = 512, fps = mrate / HOP, S = spectrum(mono, 4096, HOP), C = 72, B = bands(S, mrate, 60, 6000, C), D = Math.abs(n) * bar, rows = S.rows, near = Math.round(2 * fps), lo = Math.max(near, Math.round(keep[0] * fps)), hi = Math.min(rows - near, Math.round(keep[1] * fps));
  let mean = 0, cnt = 0; const cost = (a, b, st) => { let s = 0, m = 0; for (let q = -near; q <= near; q += st) { const i = (a + q) * C, j = (b + q) * C; for (let c = 0; c < C; c += 2) { s += Math.min(18, Math.abs(B[i + c] - B[j + c])); m++; } } return s / m; };
  let best = { c: 1e9 }; for (let d = Math.round((D - 0.05) * fps); d <= Math.round((D + 0.05) * fps); d++) for (let a = lo; a + d < hi; a += 3) { const c = cost(a, a + d, 6); mean += c; cnt++; if (c < best.c) best = { c, a, d }; }
  if (!best.a) return null;
  for (let a = best.a - 6; a <= best.a + 6; a++) for (let d = best.d - 2; d <= best.d + 2; d++) { if (a < lo || a + d >= hi) continue; const c = cost(a, a + d, 3); if (c < best.c) best = { c, a, d }; }
  /* join on a hit: the ear expects something new there */
  const o = onsets(B, C); let a = best.a, top = -1; for (let i = -Math.round(0.35 * fps); i <= Math.round(0.35 * fps); i++) if ((o[best.a + i] || 0) + (o[best.a + best.d + i] || 0) > top) { top = (o[best.a + i] || 0) + (o[best.a + best.d + i] || 0); a = best.a + i; }
  let p = Math.round((a / fps + 4096 / 2 / mrate - 0.02) * rate), q = Math.round(((a + best.d) / fps + 4096 / 2 / mrate - 0.02) * rate);
  /* the last few milliseconds: slide until the two waves agree */
  const L = Math.round(0.09 * rate), win = Math.round(0.014 * rate); let fine = 0, bc = -2; for (let s = -win; s <= win; s += 2) { let c = 0, e = 0, g = 0; for (let i = 0; i < L; i += 3) { const u = x[(p + i) * 2] + x[(p + i) * 2 + 1], v = x[(q + s + i) * 2] + x[(q + s + i) * 2 + 1]; c += u * v; e += u * u; g += v * v; } c /= Math.sqrt(e * g) || 1; if (c > bc) { bc = c; fine = s; } } q += fine;
  const F = Math.round(0.045 * rate), from = n < 0 ? p : q, to = n < 0 ? q : p, len = from + (x.length / 2 - to), out = new Float32Array(len * 2); out.set(x.subarray(0, (from + F) * 2)); for (let i = 0; i < len - from; i++) for (let k = 0; k < 2; k++) { const v = x[(to + i) * 2 + k] || 0, w = i < F ? i / F : 1; out[(from + i) * 2 + k] = i < F ? (x[(from + i) * 2 + k] || 0) * Math.cos((w * Math.PI) / 2) + v * Math.sin((w * Math.PI) / 2) : v; }
  return { x: out, at: from / rate, moved: Math.abs(q - p) / rate, fit: +(best.c / (mean / cnt)).toFixed(2) };
}
export const mono = (x) => { const m = new Float32Array(x.length >> 1); for (let i = 0; i < m.length; i++) m[i] = (x[i * 2] + x[i * 2 + 1]) / 2; return m; };
export const half = (m) => { const o = new Float32Array(m.length >> 1); for (let i = 0; i < o.length; i++) o[i] = (m[i * 2] + m[i * 2 + 1]) / 2; return o; };
