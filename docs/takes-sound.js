// 《拍八遍》的声音，全部用算式合成，没有外部素材。网页里和出片时用的是同一份。
// Sound for Eight Takes. Every sample is synthesised here; the page and the rendered film share it.
(function () {
  const T = window.Takes, { EV } = T, SR = 44100, TAU = Math.PI * 2;
  const rng = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647 * 2 - 1;
  function track(n) {                                                     // 一遍的声音，长度和画面一样
    const len = Math.ceil(T.runtime(n) * SR), L = new Float32Array(len), R = new Float32Array(len), at = (s) => T.clock(s, n);
    const put = (t0, d, pan, f) => { const a = Math.round(t0 * SR), m = Math.min(len - a, Math.round(d * SR)), l = Math.cos((pan + 1) * Math.PI / 4) * 1.414, r = Math.sin((pan + 1) * Math.PI / 4) * 1.414; for (let i = Math.max(0, -a); i < m; i++) { const v = f(i / SR, i); L[a + i] += v * l; R[a + i] += v * r; } };
    const thud = (t, g, { lo = 34, hi = 120, d = 0.7, pan = 0, grit = 0.5, seed = 7 } = {}) => { const q = rng(seed); let ph = 0, lp = 0; put(t, d * 1.6, pan, (u) => { ph += (lo + (hi - lo) * Math.exp(-u * 26)) / SR; lp += (q() - lp) * (0.05 + 0.3 * Math.exp(-u * 40)); return g * Math.min(1, u * 900) * (Math.sin(ph * TAU) * Math.exp(-u * 4.6 / d) + lp * grit * 2.2 * Math.exp(-u * 11 / d)); }); };
    const rumble = (t, g, d, seed = 3) => { const q = rng(seed); let a = 0, b = 0; put(t, d, 0, (u) => { a += (q() - a) * 0.02; b += (a - b) * 0.03; return g * 16 * b * Math.min(1, u * 60) * Math.pow(1 - u / d, 2); }); };
    const whoosh = (t, d, g, { f0 = 300, f1 = 1500, pan = 0, seed = 5 } = {}) => { const q = rng(seed); let lo = 0, bp = 0; put(t, d, pan, (u) => { const k = u / d, f = 2 * Math.sin(Math.PI * (f0 * Math.pow(f1 / f0, k)) / SR), x = q(); lo += f * bp; const h = x - lo - 0.55 * bp; bp += f * h; return g * bp * Math.pow(Math.sin(Math.PI * Math.pow(k, 1.6)), 2); }); };
    const crack = (t, g, pan = 0, seed = 9) => { const q = rng(seed); let p = 0; put(t, 0.16, pan, (u) => { const x = q(), h = x - p; p = x; return g * h * 0.6 * Math.exp(-u * 46); }); };
    // 底噪一样的低音，越来越紧；第 8 遍在出拳前抽掉
    const cut = at(n === 8 ? 6.56 : EV.HIT), end = len / SR; let ph1 = 0, ph2 = 0, ph3 = 0;
    put(0, Math.min(end, cut + 0.05), 0, (u) => { const k = u / cut, g = (0.035 + 0.16 * k * k) * Math.min(1, u / 0.6) * (u > cut ? 1 - (u - cut) / 0.05 : 1); ph1 += 55 / SR; ph2 += 55.6 / SR; ph3 += (82.4 + 5 * k * k) / SR; const saw = (p) => 2 * (p % 1) - 1, s = Math.sin(ph1 * TAU) + 0.7 * Math.sin(ph2 * TAU) + 0.6 * Math.sin(ph3 * TAU) + 0.1 * saw(ph1 * 2); return g * s * (0.8 + 0.2 * Math.sin(u * (5 + 9 * k))); });
    EV.STEP.forEach((s, i) => { thud(at(s), 0.3 + 0.17 * i, { lo: 32, hi: 96, d: 0.75, pan: 0.5 - 0.2 * i, seed: 11 + i }); rumble(at(s), 0.16 + 0.1 * i, 0.9, 21 + i); });
    whoosh(at(EV.LEAP), 0.3, 0.12, { f0: 500, f1: 1900, pan: -0.3 }); whoosh(at(EV.SLAM) - 0.3, 0.34, 0.5, { f0: 160, f1: 900, seed: 17 });
    thud(at(EV.SLAM), 0.85, { lo: 30, hi: 130, d: 0.9, seed: 23 }); crack(at(EV.SLAM), 0.3, 0, 25); rumble(at(EV.SLAM), 0.5, 1.3, 27);
    thud(at(EV.GRAB), 0.16, { lo: 90, hi: 220, d: 0.14, pan: -0.2, seed: 29 }); [0, 0.16, 0.3].forEach((d, i) => thud(at(EV.RUN + 0.04 + d), 0.16, { lo: 110, hi: 260, d: 0.1, seed: 31 + i }));
    whoosh(at(EV.FLY), 0.3, 0.14, { f0: 600, f1: 2200, seed: 37 });
    const last = n === 8 ? 1.25 : 0.75; crack(at(EV.HIT), 0.6 * last, 0, 41); thud(at(EV.HIT), 0.95 * last, { lo: n === 8 ? 27 : 42, hi: 190, d: n === 8 ? 1.5 : 0.5, seed: 43 }); if (n === 8) rumble(at(EV.HIT), 0.7, 1.9, 45);
    whoosh(at(7.35), at(EV.FALL) - at(7.35) + 0.05, 0.6, { f0: 110, f1: 620, pan: 0.35, seed: 47 });
    thud(at(EV.LAND), 0.2, { lo: 80, hi: 200, d: 0.16, pan: -0.3, seed: 49 }); thud(at(EV.FALL), 0.95, { lo: 27, hi: 105, d: 1.2, pan: 0.3, seed: 51 }); rumble(at(EV.FALL), 0.8, 1.8, 53);
    if (n === 8) { const a = Math.round(at(6.56) * SR), b = Math.round(at(EV.HIT) * SR), f = Math.round(0.07 * SR); for (let i = a; i < b && i < len; i++) { const k = Math.max(0, 1 - (i - a) / f); L[i] *= k; R[i] *= k; } }      // 真的静下来：连尾音也收掉
    const f = Math.round(0.25 * SR); for (let i = 0; i < len; i++) { const k = Math.min(1, (len - i) / f); L[i] = Math.tanh(L[i] * 1.15) * 0.74 * k; R[i] = Math.tanh(R[i] * 1.15) * 0.74 * k; }
    return [L, R];
  }
  function render(take) {
    if (take !== 'all') return track(+take); const n = Math.ceil(T.length('all') * SR), L = new Float32Array(n), R = new Float32Array(n);
    for (let i = 1; i <= T.N; i++) { const a = Math.round((T.start(i) + T.CARD) * SR), [l, r] = track(i); L.set(l.subarray(0, n - a), a); R.set(r.subarray(0, n - a), a); } return [L, R];
  }
  function wav(take) {
    const [L, R] = render(take), n = L.length, v = new DataView(new ArrayBuffer(44 + n * 4)), w = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
    w(0, 'RIFF'); v.setUint32(4, 36 + n * 4, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 2, true); v.setUint32(24, SR, true); v.setUint32(28, SR * 4, true); v.setUint16(32, 4, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 4, true);
    for (let i = 0; i < n; i++) { v.setInt16(44 + i * 4, Math.max(-1, Math.min(1, L[i])) * 32767, true); v.setInt16(46 + i * 4, Math.max(-1, Math.min(1, R[i])) * 32767, true); } return v.buffer;
  }
  window.TakesSound = { SR, render, wav };
})();
