// 每个演示都是同一段戏拍两遍：on = false 没有用这个手法，on = true 用了。
// Every demo is one scene shot twice: on = false without the technique, on = true with it.
// 坐标单位是米，y 向上；镜头 cam(x, y, zoom)，zoom = 1 时画面宽 16 米。
(function () {
  const F = window.Figure, E = F.ease, BLUE = '#2979FF';
  const L = (zh, en) => (window.LANG === 'en' ? en : zh);   // 画面里的字跟着页面语言走
  const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const pr = (t, a, b) => cl((t - a) / (b - a));
  const mix = (a, b, k) => a + (b - a) * k;
  const zoom = (a, b, k) => a * Math.pow(b / a, k);
  const rnd = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };

  // ---------- 舞台 ----------
  function Stage(canvas) {
    const main = canvas.getContext('2d'), off = document.createElement('canvas'), og = off.getContext('2d');
    const S = { g: main, W: 0, H: 0, U: 1, z: 1, inv: 0 };
    S.size = () => {
      const w = canvas.clientWidth, d = Math.min(2, window.devicePixelRatio || 1);
      S.W = canvas.width = off.width = Math.round(w * d); S.H = canvas.height = off.height = Math.round(w * d * 9 / 16); S.U = S.W / 16;
    };
    S.bg = () => S.inv ? '#fff' : '#000';
    S.ink = (v = 1) => { const k = Math.round(255 * (S.inv ? 1 - v : v)); return `rgb(${k},${k},${k})`; };
    S.cam = (x, y, z = 1, { ground = true, r = 0 } = {}) => {
      const { g, W, H, U } = S; S.z = z; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.fillStyle = S.bg(); g.fillRect(0, 0, W, H);
      if (ground) {
        const gy = H / 2 + y * U * z; const e = gy + Math.max(H * 0.3, 2.4 * U * z), a = S.inv ? '255,255,255' : '0,0,0', b = S.inv ? '#cfcfd1' : '#2b2b2e';
        const q = g.createLinearGradient(0, gy - 0.1 * U * z, 0, e); q.addColorStop(0, `rgba(${a},1)`); q.addColorStop(1, b); g.fillStyle = q; g.fillRect(-W, gy - 0.1 * U * z, W * 3, H * 3);
      }
      g.translate(W / 2, H / 2); g.rotate(r); g.scale(U * z, -U * z); g.translate(-x, -y);
    };
    S.text = (s, x, y, size, c = S.ink(), { r = 0, w = 600, a = 1, sx = 1, sy = 1, align = 'center' } = {}) => {
      if (size <= 0.001 || a <= 0.003) return; const g = S.g; g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(r); g.scale(size / 100 * sx, -size / 100 * sy);
      g.font = `${w} 100px "Avenir Next","Nunito Sans","Segoe UI",sans-serif`; g.textAlign = align; g.textBaseline = 'alphabetic'; g.fillStyle = c; g.fillText(s, 0, 35.5); g.restore();   // 按大写字高居中，换字体也不飘
    };
    S.man = (p, c = S.inv ? '#B4500F' : BLUE) => F.draw(S.g, p, { color: c, bg: S.bg() });
    S.disc = (x, y, r, c = S.ink(), a = 1) => { const g = S.g; g.save(); g.globalAlpha *= a; g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.restore(); };
    S.ring = (x, y, r, w, c = S.ink(), a = 1) => { const g = S.g; g.save(); g.globalAlpha *= a; g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); g.restore(); };
    S.line = (pts, w, c = S.ink(), close) => { const g = S.g; g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); if (close) g.closePath(); g.stroke(); };
    S.hex = (x, y, r, a = 0, alpha = 1) => { const g = S.g; g.save(); g.globalAlpha *= alpha; S.line([0, 1, 2, 3, 4, 5].map((i) => [x + r * Math.sin(a + i * Math.PI / 3), y + r * Math.cos(a + i * Math.PI / 3)]), 0.055, S.ink(), true); S.ring(x, y, r * 0.58, 0.05); g.restore(); };
    // 屏幕坐标里的小字，单位按画面宽 1600 计
    S.note = (s, x, y, size = 30, c = S.ink(0.62), align = 'left') => { const g = S.g, k = S.W / 1600; g.save(); g.setTransform(k, 0, 0, k, 0, 0); g.font = `500 ${size}px "PingFang SC","Noto Sans SC",sans-serif`; g.textAlign = align; g.fillStyle = c; g.fillText(s, x, y); g.restore(); };
    S.screen = (fn) => { const g = S.g, k = S.W / 1600; g.save(); g.setTransform(k, 0, 0, k, 0, 0); fn(g); g.restore(); };
    S.blur = (n, fn) => { for (let i = 0; i < n; i++) { S.g = og; fn((i + 0.5) / n); S.g = main; main.setTransform(1, 0, 0, 1, 0, 0); main.globalAlpha = 1 / (i + 1); main.drawImage(off, 0, 0); } main.globalAlpha = 1; };
    return S;
  }

  // ---------- 人物 ----------
  const at = (x, o = {}, y = 0) => {
    const q = { ...o, px: (o.px || 0) + x, py: (o.py ?? 0.78) + y }, f = o.fF || [0.1, 0], b = o.fB || [-0.1, 0];
    q.fF = [f[0] + x, f[1] + y]; q.fB = [b[0] + x, b[1] + y];
    for (const h of ['hF', 'hB']) if (o[h] && !Array.isArray(o[h])) q[h] = { ...o[h], x: o[h].x + x, y: o[h].y + y };
    return F.pose(q);
  };
  const gait = (x, ph, { a, l, lean, py, arm, el, head = 6 }) => {
    const f = (q) => [a * Math.cos(q) + 0.02, l * Math.max(0, -Math.sin(q))], c = Math.cos(ph);
    return at(x, { py: py + 0.035 * Math.cos(2 * ph), lean, head, hF: [-arm * c, el], hB: [arm * c, el], fF: f(ph), fB: f(ph + Math.PI) });
  };
  const run = (x) => gait(x, x * 2 * Math.PI / 2.1, { a: 0.46, l: 0.36, lean: 20, py: 0.72, arm: 58, el: 80, head: 14 });
  const walk = (x) => gait(x, x * 2 * Math.PI / 1.15, { a: 0.27, l: 0.13, lean: 4, py: 0.75, arm: 28, el: 16, head: 3 });
  const blend = (p, q, k) => { const o = {}; for (const i of F.KEYS) o[i] = p[i] + (q[i] - p[i]) * k; return o; };
  const breathe = (p, t) => ({ ...p, bend: p.bend + 0.008 * Math.sin(t * 2.2), head: p.head + 1.2 * Math.sin(t * 1.7) });
  const STAND = {}, CROUCH = { py: 0.45, px: -0.06, lean: 44, head: 24, hF: [-62, 12], hB: [-78, 12], fF: [0.13, 0], fB: [-0.12, 0] };
  const UP = { lean: -4, head: -26 }, HOLD = { lean: 2, head: 6, hF: { x: 0.44, y: 1.18 }, hB: { x: 0.36, y: 1.08 } };
  const COWER = { py: 0.46, lean: 34, head: 40, hF: { x: 0.5, y: 1.12, s: 1 }, hB: { x: 0.36, y: 1.2, s: 1 }, fF: [0.16, 0], fB: [-0.16, 0] };

  // ---------- 布景 ----------
  const EL = 'H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og'.split(' ');
  const TABLE = EL.map((s, i) => {
    const z = i + 1; let c, r;
    if (z <= 2) { r = 0; c = z === 1 ? 0 : 17; } else if (z <= 18) { const k = (z - 3) % 8; r = z <= 10 ? 1 : 2; c = k < 2 ? k : k + 10; } else if (z <= 54) { r = z <= 36 ? 3 : 4; c = (z - 19) % 18; } else {
      const b = z <= 86 ? 55 : 87, k = z - b; r = b === 55 ? 5 : 6; if (k < 2) c = k; else if (k < 17) { r += 2.5; c = k; } else c = k - 14;
    }
    return { s, x: (c - 8.5) * 1.12, y: 12.7 - r * 1.02, lit: z <= 11 || z === 17 };
  });
  const table = (S, a = 1) => TABLE.forEach((e) => S.text(e.s, e.x, e.y, 0.5, S.ink(e.lit ? 1 : 0.36), { a }));
  const R = rnd(7), FIELD = Array.from({ length: 70 }, (_, i) => ({ s: EL[Math.floor(R() * 36)], x: i * 1.25 - 16 + R(), y: 1.6 + R() * 5, k: R() }));
  const R2 = rnd(31), SWARM = Array.from({ length: 128 }, () => ({ a: R2() * 6.283, r: 0.5 + R2() * 0.62, v: 0.5 + R2() * 0.5, s: R2() < 0.6 ? 'OH' : 'H', p: R2() * 6.28 }));
  const R3 = rnd(99), CLUTTER = Array.from({ length: 46 }, (_, i) => ({ s: EL[Math.floor(R3() * 40)], x: (i % 12 - 5.5) * 1.32 + (R3() - 0.5) * 0.9, y: 2.3 + Math.floor(i / 12) * 1.35 + (R3() - 0.5) * 0.8, z: 0.5 + R3() * 0.6, p: R3() * 6.28 }));
  const DUST = (() => { const q = rnd(5); return Array.from({ length: 34 }, () => ({ v: (q() - 0.5) * 9, u: 0.6 + q() * 2.6, r: 0.025 + q() * 0.05 })); })();
  const dust = (S, x, tau, a = 1) => { if (tau <= 0 || tau > 1.6) return; for (const d of DUST) { const k = 1 - Math.exp(-2.6 * tau); const y = d.u * tau - 3 * tau * tau; if (y > -0.02) S.disc(x + d.v * k * 0.7, Math.max(0.03, y), d.r, S.ink(0.8), a * cl(1.3 - tau)); } };
  const swarm = (S, n, cx, cy, rx, ry, t, o = 0) => { for (let i = 0; i < n; i++) { const q = SWARM[i], a = q.a + t * q.v * 0.55; S.text(q.s, cx + rx * (q.r + o) * Math.cos(a), cy + ry * (q.r + o) * Math.sin(a) + 0.06 * Math.sin(t * 3 + q.p), 0.27); } };
  const nz = (t, s) => Math.sin(t * 61 + s) * 0.6 + Math.sin(t * 97 + s * 2.3) * 0.4;
  const fall = (t, t1, h, y0) => t >= t1 ? y0 : y0 + h * (1 - Math.pow(cl(1 - (t1 - t) / Math.sqrt(2 * h / 26)), 2));

  const D = {};

  // ---------- 镜头 ----------
  D.pull = { d: 6.5, k: 5, f(S, t, on) {
    const k = on ? E.io(pr(t, 1.3, 4.6)) : 0; S.cam(0.35 * (1 - k), mix(1.35, 6.5, k), zoom(3.5, 0.58, k)); table(S);
    S.man(breathe(F.sample([[0, 0.01, at(0, { lean: 0, head: 6 })], [0.45, 0.7, at(0, { lean: -7, head: -30, hF: [14, 10] })]], t), t));
  } };
  D.push = { d: 6.5, k: 5, f(S, t, on) {
    const k = on ? E.io(pr(t, 1.6, 5.2)) : 0; S.cam(mix(0.6, 0.62, k), mix(1.75, 1.42, k), zoom(1.35, 5, k));
    const a = E.back(pr(t, 0.8, 1.2)); S.text('H', 1.16, 1.42, 0.5 * a); const w = t * 2.6; S.g.save(); S.g.translate(1.16, 1.42); S.g.rotate(0.3); S.g.strokeStyle = S.ink(0.3); S.g.lineWidth = 0.008; S.g.beginPath(); S.g.ellipse(0, 0, 0.42 * a, 0.19 * a, 0, 0, 7); S.g.stroke(); S.disc(0.42 * a * Math.cos(w), 0.19 * a * Math.sin(w), 0.028 * a); S.g.restore();
    S.man(breathe(F.sample([[0, 0.01, at(0, { head: -4 })], [1.05, 0.35, at(0, { lean: -8, head: 0, fB: [-0.24, 0] })], [2.2, 1.0, at(0, { lean: 9, head: 18, fB: [-0.24, 0] })], [3.5, 1.3, at(0, { lean: 12, head: 20, hF: { x: 0.68, y: 1.36, s: 1 }, fB: [-0.24, 0] })]], t), t));
  } };
  const field = (S, a = 0.3) => FIELD.forEach((q) => S.text(q.s, q.x, q.y, 0.42 + q.k * 0.5, S.ink(a)));
  const ticks = (S, x) => { for (let i = Math.floor(x) - 14; i < x + 14; i++) S.line([[i, -0.12], [i, i % 5 ? -0.24 : -0.42]], 0.03, S.ink(0.45)); };
  D.track = { d: 5, k: 3.4, f(S, t, on) { const x = -5 + t * 5.2; S.cam(on ? x + 1 : -2.4, 2.6, 1.35); field(S); ticks(S, x); S.man(run(x)); } };
  D.parallax = { d: 5, k: 2.4, f(S, t, on) {
    const x = -5 + t * 5.2, c = x + 1; S.cam(c, 2.6, 1.35);
    if (!on) { field(S, 0.34); ticks(S, x); S.man(run(x)); return; }
    FIELD.forEach((q, i) => { if (i % 2) S.text(q.s, q.x * 0.5 + c * 0.86 + 2, q.y + 0.9, 0.34, S.ink(0.2)); });
    FIELD.forEach((q, i) => { if (i % 3 === 0) S.text(q.s, q.x + c * 0.5, q.y * 0.9 + 0.4, 0.95, S.ink(0.36)); });
    ticks(S, x); S.man(run(x));
    [['C', -4], ['Na', 7], ['O', 17], ['Fe', 29], ['N', 40]].forEach(([s, q]) => S.text(s, q - c * 0.75, 0.9, 6.2, S.ink(0.09), { w: 700 }));
  } };
  D.whip = { d: 4.6, k: 1.62, f(S, t, on) {
    const x1 = 17, tc = 1.72, th = 1.32;
    const scene = (u) => {
      const k = on ? E.io(pr(u, th + 0.06, tc)) : (u < 2.05 ? 0 : 1); S.cam(mix(0.8, x1 - 0.6, k), 2.1, 1.7); ticks(S, mix(0, x1, k)); FIELD.forEach((q) => S.text(q.s, q.x + 4, q.y + 1.2, 0.5, S.ink(0.24)));
      const hit = E.spring(pr(u, tc, tc + 0.9)); S.text('Cl', x1 + (u > tc ? 0.35 * Math.sin(Math.min(1, hit) * 3.14) * Math.exp(-(u - tc) * 3) : 0), 1.25, 1.5);
      const p = F.sample([[0, 0.01, at(0, HOLD)], [0.5, 0.45, at(0, { px: -0.16, py: 0.68, lean: -22, head: 4, hF: { x: -0.62, y: 1.5, s: 1 }, hB: { x: 0.5, y: 1.3 }, fF: [0.24, 0], fB: [-0.3, 0] })], [1.22, 0.14, at(0, { px: 0.24, py: 0.66, lean: 34, head: 26, hF: { x: 0.92, y: 1.12 }, hB: [-60, 10], fF: [0.5, 0], fB: [-0.4, 0] }), 'out'], [2.2, 0.8, at(0, { px: 0.1, lean: 6, head: 6, fF: [0.3, 0], fB: [-0.2, 0] })]], u);
      const j = S.man(p).armF[2]; const v = pr(u, th, tc); S.text('Na', v > 0 ? mix(0.95, x1 - 1.35, v) : j[0] + 0.12, v > 0 ? 1.35 + 0.4 * Math.sin(v * 3.14) - v * 0.1 : j[1] + 0.2, 0.75, S.ink(), { r: -v * 6.28 });
    };
    if (on && t > th && t < tc + 0.05) S.blur(14, (q) => scene(t + q * 0.05)); else scene(t);
  } };
  D.shot = { d: 7.4, k: 1.2, f(S, t, on) {
    const x = -4.6 + E.io(pr(t, 0.2, 4.4)) * 5.75; let n = L('中景', 'Medium');
    if (!on) S.cam(1.8, 2.7, 1); else if (t < 2.4) { n = L('远景', 'Wide'); S.cam(0.6, 4.1, 0.78); } else if (t < 4.7) { n = L('中景', 'Medium'); S.cam(x + 0.7, 1.5, 2.5); } else { n = L('特写', 'Close-up'); S.cam(1.72, 1.3, zoom(6.2, 7.4, pr(t, 4.7, 7.4))); }
    S.text('Na', 5.58, 2.3, 6.4, S.ink(), { w: 700 });
    const T = at(1.15, { lean: 6, head: 6, hF: { x: 0.56, y: 1.32 } }); const p = t < 4.4 ? walk(x) : blend(walk(1.15), T, E.io(pr(t, 4.6, 5.7))); S.man(p); if (on) tag(S, n);
  } };
  D.match = { d: 5.6, k: 3, f(S, t, on) {
    const c = 2.5;
    if (t < c) { const z = zoom(2.6, 8, E.io(pr(t, 0.4, 2.3))), p = at(0, { head: 0 }); const h = F.joints(p).head; S.cam(mix(0.4, h[0], E.io(pr(t, 0.4, 2.3))), mix(1.3, h[1], E.io(pr(t, 0.4, 2.3))), z); S.man(p); return; }
    const u = t - c, r0 = (F.BODY.head - F.BODY.line / 2) * 8, k = E.out(pr(u, 0.25, 1.5)); S.cam(0, 0, 1, { ground: false });
    const x = on ? 0 : 4.6, y = on ? 0 : -1.9, r = on ? mix(r0, 2.9, k) : mix(0.8, 1.1, k), w = on ? mix(F.BODY.line * 8, 0.035, k) : 0.035;
    S.ring(x, y, r, w); const a = on ? k : 1; S.text('H', x, y, on ? 1.5 : 0.6, S.ink(), { a }); const q = 1.2 + u * 2.4; S.disc(x + r * Math.cos(q), y + r * Math.sin(q), on ? 0.16 : 0.08, S.ink(), a);
  } };

  // ---------- 表演 ----------
  D.ease = { d: 3.6, k: 3, f(S, t, on) {
    S.cam(0, 2.35, 1.12); const e = on ? E.io : (x) => x, X = (u) => mix(-5.4, 5.4, e(pr(u, 0.6, 2.2))); S.line([[-5.4, 3.0], [5.4, 3.0]], 0.02, S.ink(0.3));
    for (let i = 0; i <= 19; i++) { const u = 0.6 + i / 12; if (u <= t && u < 2.22) { S.disc(X(u), 3.0, 0.07, S.ink(0.75)); S.line([[X(u), 2.75], [X(u), 2.55]], 0.03, S.ink(0.6)); } }
    S.disc(X(t), 3.0, 0.36); S.man(breathe(at(0, { lean: X(t) * 1.6, head: X(t) * 5 - 6 }), t));
  } };
  D.antic = { d: 3.4, k: 1.05, f(S, t, on) {
    const t0 = 1.3, v = 7.2, G = 14.4, T = 2 * v / G; S.cam(0.5, 2.15, 1.75); const got = t > t0 + T / 2;
    const air = (u) => { const y = v * u - G * u * u / 2, k = u / T; return at(0.9 * k, { py: 0.8, lean: mix(12, -4, k), head: -16, hF: { x: 0.2, y: 1.98 }, hB: [-30 - 60 * k, 20], fF: [0.1 + 0.1 * k, 0.12 * Math.sin(k * 3.1)], fB: [-0.2 + 0.1 * k, 0.24 * Math.sin(k * 3.1)] }, y); };
    let p; if (t < t0) p = on ? F.sample([[0, 0.01, at(0, UP)], [0.5, 0.5, at(0, CROUCH)], [1.18, 0.12, at(0, { py: 0.8, lean: 12, head: -12, hF: [120, 10], hB: [-60, 10] }), 'in']], t) : at(0, UP);
    else if (t < t0 + T) p = air(t - t0);
    else { const u = t - t0 - T, end = { lean: 2, head: 4, hF: { x: 0.42, y: 1.35 } }; p = on ? F.sample([[0, 0.01, at(0.9, { py: 0.5, lean: 34, head: 22, hF: { x: 0.5, y: 1.0 }, hB: [-60, 20], fF: [0.16, 0], fB: [-0.16, 0] })], [0.12, 0.5, at(0.9, end)]], u) : at(0.9, end); }
    const j = S.man(p).armF[2]; S.text('H', got ? j[0] + 0.06 : 0.66, got ? j[1] + 0.26 : 3.98, 0.6); if (on) dust(S, 0, t - t0, 0.5);
  } };
  D.follow = { d: 3.6, k: 1.72, f(S, t, on) {
    const T = 1.5, v = 5.2; S.cam(-0.4, 2, 1.8); ticks(S, 0); if (t < T) { S.man(run((t - T) * v)); return; }
    const u = t - T; if (!on) { S.man(at(0, { lean: 0, head: 0 })); return; }
    const w = (d, f, a, q = 0) => a * Math.exp(-d * Math.max(0, u - q)) * Math.cos(f * Math.max(0, u - q)), s = 0.42 * E.out(pr(u, 0, 0.5)), k = E.io(pr(u, 0.55, 1.1));
    S.man(at(s, { py: mix(0.62, 0.78, E.io(pr(u, 0.15, 0.9))), px: mix(-0.12, 0, k), lean: w(3.4, 7, -22, 0) + w(9, 0, 40), head: w(3, 7.4, 30, 0.07), hF: [w(2.5, 7, 74, 0.05) + 6, 14 + w(2.5, 7, 30, 0.12)], hB: [w(2.4, 7, 62, 0.1) - 8, 14 + w(2.5, 7, 34, 0.16)], fF: [mix(0.46, 0.1, k), 0.07 * Math.sin(k * 3.14)], fB: [mix(-0.3, -0.1, E.out(pr(u, 0, 0.3))), 0] })); dust(S, 0.5, u * 1.3, 0.6);
  } };
  D.squash = { d: 3.2, k: 0.66, f(S, t, on) {
    S.cam(0, 2.2, 1.35); const r = 0.55, G = 22, h0 = 3.4; let u = t - 0.25, y = h0, v = 0; const t1 = Math.sqrt(2 * h0 / G);
    if (u > 0) { if (u < t1) { y = h0 - G * u * u / 2; v = G * u; } else { u -= t1; let v0 = G * t1 * 0.72, i = 0; while (u > 2 * v0 / G && i++ < 5) { u -= 2 * v0 / G; v0 *= 0.68; } if (i > 5) { y = 0; v = 0; } else { y = v0 * u - G * u * u / 2; v = Math.abs(v0 - G * u); } } }
    let sy = 1; if (on) { const near = cl(1 - y / 0.4), e = cl(v / 11); sy = mix(1 + 0.34 * e, 1 - 0.46 * e, near * near); } const sx = 1 / Math.sqrt(sy);
    const g = S.g; g.save(); g.translate(1.1, y + r * sy); g.scale(sx, sy); S.disc(0, 0, r); g.restore(); S.man(breathe(at(-1.5, { lean: -2, head: 30 - (y + r) * 14 }), t));
  } };
  D.hold = { d: 6.6, k: 2.3, f(S, t, on) {
    S.cam(0.75, 1.65, 2.25); const tl = 0.8, y = fall(t, tl, 4, 0.36), land = t - tl, sq = land > 0 ? 1 - 0.35 * Math.exp(-14 * land) : 1; let j;
    const pick = (a) => [[a, 0.45, at(0.55, { py: 0.52, lean: 52, head: 40, hF: { x: 0.68, y: 0.5 }, fF: [0.2, 0], fB: [-0.2, 0] })], [a + 0.6, 0.6, at(0.55, HOLD)]], tk = on ? 5.0 : 0.95;
    const tr = on ? [[0, 0.01, at(0, {})], [tl + 0.03, 0.1, at(-0.2, { px: -0.05, py: 0.7, lean: -20, head: -8, hF: { x: 0.44, y: 1.42 }, hB: { x: -0.5, y: 1.35 }, fF: [0.2, 0], fB: [-0.3, 0] }), 'out'], [2.35, 0.35, at(-0.2, { px: -0.05, py: 0.7, lean: -20, head: 26, hF: { x: 0.44, y: 1.42 }, hB: { x: -0.5, y: 1.35 }, fF: [0.2, 0], fB: [-0.3, 0] })], [3.2, 0.9, at(0.1, { lean: 24, head: 42, hF: [10, 20], hB: [-40, 20], fF: [0.24, 0], fB: [-0.36, 0] })]].concat(pick(tk)) : [[0, 0.01, at(0, {})]].concat(pick(tk));
    j = S.man(breathe(F.sample(tr, t), t)).armF[2]; const h = t > tk + 0.5; S.text('?', h ? j[0] + 0.1 : 1.45, h ? j[1] + 0.22 : y * (t < tl ? 1 : sq), 0.8, S.ink(), { sy: sq, sx: 1 / sq }); dust(S, 1.45, land, 0.5);
  } };
  D.pose = { d: 5.4, k: 4, f(S, t, on) {
    S.cam(0.12, 1.2, 3.1); const flat = t > 2.5, p = breathe(on ? at(0, { lean: -8, head: -22, hF: { x: 0.36, y: 1.6, s: 1 }, hB: [-46, 24], fF: [0.24, 0], fB: [-0.24, 0] }) : at(0, { lean: 2, head: 6, hF: { x: 0.1, y: 0.96 }, hB: { x: 0.02, y: 0.94 } }), t);
    const c = flat ? '#fff' : BLUE, j = F.draw(S.g, p, { color: c, bg: flat ? '#fff' : '#000' }); S.hex(...(on ? [j.armF[2][0] + 0.2, j.armF[2][1] + 0.3] : [0.12, 1.0]), 0.28, 0.2); if (flat) S.note(L('涂成一个颜色，还认得出他在干什么吗？', 'In one flat colour, can you still tell what he is doing?'), 800, 70, 34, S.ink(0.8), 'center');
  } };
  D.weight = { d: 5.2, k: 1.9, f(S, t, on) {
    S.cam(0.6, 1.7, 1.75); ticks(S, 0); let X, p;
    if (!on) { X = 0.7 + Math.max(0, t - 0.6) * 0.95; const q = walk(X - 0.5); p = { ...at(X - 0.5, { lean: 2, head: 2, hF: { x: 0.42, y: 1.2 }, hB: { x: 0.42, y: 1.08 } }), }; for (const k of ['fFx', 'fFy', 'fBx', 'fBy', 'py']) p[k] = q[k] + (k === 'fFx' || k === 'fBx' ? p.px - q.px : 0); } else {
      const go = E.in2(pr(t, 2.3, 3.2)) * 0.45 + E.out(pr(t, 3.2, 4.2)) * 0.6, sh = t > 1.2 && t < 2.4 ? 0.012 * nz(t, 1) : 0; X = 0.7 + go + sh; const slip = t > 1.3 && t < 2.3 ? ((t - 1.3) * 2.6) % 1 : 0, L = { lean: 44, head: 42, py: 0.56, px: -0.12, hF: { x: 0.6, y: 1.06 }, hB: { x: 0.6, y: 0.92 }, fF: [-0.18, 0], fB: [-0.72 - 0.16 * E.out(slip), 0] };
      p = F.sample([[0, 0.01, at(0.2, {})], [0.5, 0.35, at(0.2, { lean: 6, head: 6, hF: { x: 0.42, y: 1.1 }, hB: { x: 0.42, y: 0.98 }, fB: [-0.24, 0] })], [1.0, 0.35, at(0.06, L)]], t); if (t > 1.3) p = at(X - 0.64, { ...L, lean: 44 + (t < 2.4 ? 3 * nz(t * 0.4, 3) : 0) }); if (t > 4.2) p = blend(p, at(X - 0.9, { py: 0.7, lean: 40, head: 60, hF: { x: 0.24, y: 0.72 }, hB: { x: 0.14, y: 0.72 }, fB: [-0.3, 0], fF: [0.12, 0] }), E.io(pr(t, 4.2, 4.8)));
    }
    S.line([[X, 0.03], [X + 1.9, 0.03], [X + 1.9, 1.93], [X, 1.93]], 0.06, S.ink(), true); S.text('Fe', X + 0.95, 0.98, 1.1); S.man(p);
  } };

  // ---------- 冲击 ----------
  D.hitstop = { d: 3.2, k: 1.36, f(S, t, on) {
    const tc = 1.32, F0 = on ? 0.14 : 0, u = t < tc ? t : t < tc + F0 ? tc : t - F0, fr = on && t >= tc && t < tc + F0, q = Math.max(0, u - tc);
    S.cam(1.5, 1.8, 1.7); ticks(S, 0); const X = 1.62 + 8.5 * (1 - Math.exp(-1.9 * q)), Y = Math.max(0.55, 1.2 + 3.4 * q - 4.6 * q * q);
    S.text('Cl', X + (fr ? 0.05 * nz(t, 2) : 0), Y, 1.25, S.ink(), { r: -q * 7, sx: fr ? 0.72 : 1, sy: fr ? 1.16 : 1 });
    if (q > 0 && q < 0.35) S.ring(1.25, 1.2, 0.3 + q * 5, 0.06 * (1 - q / 0.35)); if (fr) for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.2; S.line([[1.22 + 0.45 * Math.cos(a), 1.2 + 0.45 * Math.sin(a)], [1.22 + (0.75 + 0.3 * (i % 2)) * Math.cos(a), 1.2 + (0.75 + 0.3 * (i % 2)) * Math.sin(a)]], 0.045); }
    S.man(F.sample([[0, 0.01, at(0, { lean: 4, fF: [0.26, 0], fB: [-0.26, 0], hF: { x: 0.4, y: 1.3 }, hB: { x: 0.3, y: 1.15 } })], [0.45, 0.5, at(0, { px: -0.22, py: 0.64, lean: -20, head: 8, fF: [0.28, 0], fB: [-0.4, 0], hF: { x: -0.66, y: 1.2, s: 1 }, hB: { x: 0.42, y: 1.24 } })], [1.24, 0.08, at(0, { px: 0.3, py: 0.64, lean: 32, head: 22, fF: [0.52, 0], fB: [-0.42, 0], hF: { x: 1.1, y: 1.2 }, hB: [-60, 40] }), 'in'], [1.9, 0.7, at(0, { px: 0.06, lean: 6, head: 6, fF: [0.28, 0], fB: [-0.22, 0] })]], u, 0.3));
  } };
  D.shake = { d: 3.4, k: 1.32, f(S, t, on) {
    const tl = 1.2, u = t - tl, tr = on && u > 0 ? Math.pow(cl(1 - u / 0.75), 2) : 0; S.cam(1 + 0.3 * tr * nz(t, 0), 2.7 + 0.34 * tr * nz(t, 4), 1.2, { r: 0.022 * tr * nz(t, 9) }); ticks(S, 0);
    const y = fall(t, tl, 9, 1.85), sq = on && u > 0 ? 1 - 0.16 * Math.exp(-12 * u) * Math.cos(22 * u) : 1; S.text('Fe', 3, y * (u > 0 ? sq : 1), 5, S.ink(), { w: 700, sy: sq, sx: 2 - sq });
    const hop = on && u > 0 && u < 0.5 ? 0.42 * Math.sin(u / 0.5 * 3.14) : 0, dy = on ? hop : 0;
    S.man(at(-1.4, u > 0 && on ? { py: 0.72, lean: -16 * Math.exp(-1.6 * u), head: -10 * Math.exp(-u), hF: [70 * Math.exp(-2 * u) + 8, 20], hB: [-90 * Math.exp(-2 * u) - 8, 20], fF: [0.16, 0], fB: [-0.2, 0] } : { lean: -4, head: u > 0 ? 0 : -18 }, dy)); if (on) { dust(S, 1.4, u); dust(S, 4.6, u * 0.9); }
  } };
  D.smear = { d: 3, k: 1.33, f(S, t, on) {
    const a = 1.25, b = 1.45, P = (u) => u < a ? F.sample([[0, 0.01, at(-4.4, { lean: 4 })], [0.35, 0.6, at(-4.4, { py: 0.5, lean: 46, head: 40, hF: [-50, 60], hB: [30, 60], fF: [0.3, 0], fB: [-0.4, 0] })]], u) : u < b ? at(mix(-4.4, 4.2, E.io(pr(u, a, b))), { py: 0.66, lean: 62, head: 60, hF: [-70, 6], hB: [-84, 6], fF: [0.5, 0.16], fB: [-0.62, 0.22] }) : at(4.2 + 0.5 * E.out(pr(u, b, b + 0.4)), { py: mix(0.55, 0.78, E.io(pr(u, b + 0.25, b + 0.8))), lean: mix(-26, 0, E.io(pr(u, b, b + 0.8))), hF: [50 * (1 - pr(u, b, b + 0.8)), 20], hB: [-60 * (1 - pr(u, b, b + 0.8)), 20], fF: [mix(0.5, 0.1, E.io(pr(u, b + 0.3, b + 0.8))), 0], fB: [-0.2, 0] });
    S.cam(0, 2, 1.25); ticks(S, 0); if (on && t > a && t < b + 0.06) for (let i = 0; i < 16; i++) { const q = i / 16; S.g.globalAlpha = 0.05 + 0.32 * q * q; S.man(P(Math.max(a, t - (1 - q) * 0.085))); } S.g.globalAlpha = 1; S.man(P(t));
    if (on && t > a + 0.05 && t < b + 0.5) { const q = pr(t, b, b + 0.5), l = mix(-4.4, 4.2, E.io(pr(t, a, b))); [0.35, 0.8, 1.15, 1.5].forEach((y, i) => S.line([[mix(-4 + i * 0.7, 3.4, E.out(q)), y], [Math.max(-4 + i * 0.7, l - 0.5 - i * 0.2), y]], 0.025, S.ink(0.6 * (1 - q)))); }
    if (on) dust(S, -4.4, t - a, 0.7);
  } };
  D.invert = { d: 5.4, k: 2.6, f(S, t, on) {
    const tb = 2.1, u = t - tb; S.inv = on && u > 0 && u < 1.9 ? 1 : 0; S.cam(0, 2.35, 1.12); const n = t < 0.4 ? 16 : t < 0.95 ? 32 : t < 1.5 ? 64 : 128, o = u > 0 ? 1.1 * E.out(pr(u, 0, 1.4)) : 0; swarm(S, n, 0, 2.2, 3.6, 1.8, t, o);
    if (u > 0 && u < 0.9) S.ring(0, 1.4, 0.4 + 11 * E.out(u / 0.9), 0.12 * (1 - u / 0.9), S.ink(0.6)); S.man(F.sample([[0, 0.01, at(0, { lean: -4, head: -14, hF: [60, 40], hB: [-60, 40] })], [1.7, 0.3, at(0, COWER)], [4.2, 0.7, at(0, { lean: 4, head: -6 })]], t));
    if (S.inv && u > 1.5) { S.screen((g) => { g.globalAlpha = E.io(pr(u, 1.5, 1.9)); g.fillStyle = '#000'; g.fillRect(0, 0, 1600, 900); }); } S.inv = 0;
  } };

  // ---------- 构图 ----------
  D.focus = { d: 5.6, k: 3.6, f(S, t, on) {
    const k = on ? E.io(pr(t, 1.1, 2.2)) : 0; S.cam(0, 3.35, 1); CLUTTER.forEach((q) => S.text(q.s, q.x, q.y + 0.07 * Math.sin(t * 1.6 + q.p), q.z, S.ink(mix(1, 0.2, k)), { a: Math.hypot(q.x - 1.9, q.y - 2.3) < 1.25 ? 1 - k : 1 })); S.text('C', 1.9, mix(3.1, 2.2, k), mix(0.8, 1.7, k));
    S.man(breathe(F.sample([[0, 0.01, at(0, { head: -10 })], [2.3, 0.5, at(0, on ? { lean: 6, head: 8, hF: { x: 0.52, y: 1.52 } } : { lean: -4, head: -20 })]], t), t));
  } };
  D.scale = { d: 6, k: 4, f(S, t, on) {
    const z = on ? 1.02 : 1.7; S.cam(on ? 1.5 : 1.1, on ? 3.9 : 2, z); const s = on ? 13.5 * (1 + 0.05 * E.io(pr(t, 0.5, 6))) : 1.6; S.text('U', on ? 4.2 : 2.3, on ? 4.7 : 0.75, s, S.ink(), { w: 700 });
    S.man(breathe(F.sample([[0, 0.01, at(-3.4 + (on ? 0 : 3), { head: 0 })], [1, 0.8, at(-3.4 + (on ? 0 : 3), on ? { lean: -10, head: -32, fB: [-0.28, 0] } : { head: 6 })]], t), t));
  } };

  // ---------- 故事和节奏 ----------
  D.hook = { d: 5.2, k: 0.9, f(S, t, on) {
    S.cam(0.5, 2.2, 1.5); ticks(S, 0); S.note(L('第 ' + t.toFixed(1) + ' 秒', t.toFixed(1) + ' s'), 1560, 60, 32, S.ink(0.7), 'right');
    if (!on) { const x = -7.2 + t * 1.75; S.man(walk(x)); const y = fall(t, 4.7, 7, 0.9); if (t > 3.9) S.text('Na', 3.5, y, 2.4, S.ink(), { w: 700 }); return; }
    const tl = 0.55, u = t - tl, tr = u > 0 ? Math.pow(cl(1 - u / 0.5), 2) : 0; S.cam(0.5 + 0.2 * tr * nz(t, 1), 2.2 + 0.2 * tr * nz(t, 5), 1.5); ticks(S, 0); S.text('Na', 1.5, fall(t, tl, 7, 0.9), 2.4, S.ink(), { w: 700 }); dust(S, 1.5, u);
    S.man(F.sample([[0, 0.01, at(-0.8, {})], [tl + 0.02, 0.12, at(-1.35, { py: 0.62, lean: -30, head: -8, hF: { x: 0.4, y: 1.5 }, hB: [-110, 30], fF: [0.36, 0], fB: [-0.3, 0] }), 'out'], [2.1, 0.8, at(-1.0, { lean: 14, head: 26, fF: [0.2, 0], fB: [-0.3, 0] })], [3.4, 0.7, at(-0.5, { lean: 16, head: 20, hF: { x: 0.6, y: 1.2 }, fB: [-0.4, 0], fF: [0.16, 0] })]], t));
  } };
  D.payoff = { d: 7.6, k: 5.4, f(S, t, on) {
    S.cam(0.9, 2.1, 1.5); const tg = 3.7, A = at(0, {}), sp = on && t > 1.1 && t < 3 ? E.out(pr(t, 1.1, 3)) * 6.283 : 0;
    const hits = SWARM.slice(0, 64).map((q, i) => { const s = 3.0 + (i % 32) * 0.085, x = 11 - (t - s) * 5.2, y = 0.5 + q.r * 1.5 * (0.5 + 0.5 * Math.sin(q.p)) + 0.3; return { q, x, y, s }; });
    const shield = t > tg + 0.35; hits.forEach(({ q, x, y, s }) => { if (t < s) return; const X0 = 2.2, tb = s + (11 - X0) / 5.2; if (x > X0) S.text(q.s, x, y, 0.32); else if (t - tb < 1.5) { const v = t - tb; S.text(q.s, X0 + v * (1 + q.v * 2), Math.max(0.15, y + 1.6 * v - 5 * v * v), 0.32, S.ink(cl(1 - v / 1.5)), { r: v * 5 }); } });
    const p = F.sample(on ? [[0, 0.01, A], [0.5, 0.55, at(0, { lean: 10, head: 16, hF: { x: 0.62, y: 1.0 } })], [2.1, 0.6, at(0, { lean: 0, head: 8, hF: { x: 0.2, y: 0.86, s: 1 }, hB: { x: -0.2, y: 0.86, s: -1 } })], [3.1, 0.25, at(0, { lean: -12, head: 0, fB: [-0.3, 0] })], [tg, 0.3, at(0, { px: -0.1, py: 0.62, lean: 22, head: 18, hF: { x: 0.72, y: 1.18 }, hB: { x: 0.68, y: 0.96 }, fF: [0.24, 0], fB: [-0.52, 0] }), 'out']] : [[0, 0.01, A], [3.1, 0.25, at(0, { lean: -12, head: 0, fB: [-0.3, 0] })], [tg, 0.3, at(0, { px: -0.1, py: 0.62, lean: 22, head: 18, hF: { x: 0.72, y: 1.18 }, hB: { x: 0.68, y: 0.96 }, fF: [0.24, 0], fB: [-0.52, 0] }), 'out']], t);
    const k = E.out(pr(t, tg, tg + 0.35)); if (on) S.hex(mix(1.32, 1.12, k), mix(0.82, 1.15, k), mix(0.8, 1.0, k), sp + k * 0.3); else if (t > tg + 0.1) S.hex(1.12, 1.15, 1.0, 0.3, pr(t, tg + 0.1, tg + 0.2)); S.man(p);
    if (!on && shield && t < 5.6) S.note(L('这东西哪来的？', 'Where did that come from?'), 1560, 60, 32, S.ink(0.7), 'right');
  } };
  D.escalate = { d: 6.6, k: 5.3, f(S, t, on) {
    const st = on ? Math.min(7, Math.max(0, Math.floor((t - 0.5) / 0.62) + 1)) : 2, n = 2 ** st, k = on ? E.io(pr(t, 0.6, 5)) : 0; S.cam(0, mix(1.7, 2.75, k), zoom(1.9, 0.98, k)); const g = mix(0.55, 1, k); swarm(S, n, 0, mix(1.5, 2.6, k), 4.2 * g, 2.1 * g, t);
    const since = on ? (t - 0.5) % 0.62 : 1; S.note('×' + n, 800, 110, 64 + (on && st < 7 ? 26 * Math.exp(-since * 9) : 0), S.ink(), 'center'); S.man(F.sample(on ? [[0, 0.01, at(0, {})], [1.2, 0.5, at(0, { lean: -8, head: -12, hF: [40, 30], hB: [-40, 30], fB: [-0.26, 0] })], [3.2, 0.6, at(0, { lean: -4, head: -20, hF: [120, 40], hB: [-110, 40] })], [4.9, 0.5, at(0, COWER)]] : [[0, 0.01, at(0, {})]], t));
  } };
  const env = (t, on) => { const L = 3.1; if (t >= L) return Math.max(Math.exp(-(t - L) * 2.6), on ? 0.02 : 0.42); if (!on) return 0.42 + 0.05 * Math.sin(t * 9); return t < 1.7 ? 0.42 + 0.05 * Math.sin(t * 9) : 0.42 * cl(1 - (t - 1.7) / 0.25) + 0.015; };
  D.silence = { d: 5.2, k: 2.4, env, snd: () => [[3.1, 'thump']], f(S, t, on) {
    const L = 3.1, u = t - L, tr = u > 0 ? Math.pow(cl(1 - u / 0.7), 2) : 0; S.cam(0.8 + 0.25 * tr * nz(t, 0), 2.0 + 0.25 * tr * nz(t, 4), 1.4); const g = S.g, sh = cl(pr(t, 1.9, L)); if (sh > 0 && u < 0) { g.fillStyle = S.ink(0.16 * sh); g.beginPath(); g.ellipse(2.4, -0.06, 0.6 + 1.3 * sh, 0.07 + 0.08 * sh, 0, 0, 7); g.fill(); }
    S.text('Fe', 2.4, fall(t, L, 9, 1.32), 3.6, S.ink(), { w: 700 }); dust(S, 2.4, u); S.man(breathe(F.sample([[0, 0.01, at(-1.2, {})], [2.0, 0.5, at(-1.2, { head: -24, lean: -5 })], [L + 0.02, 0.12, at(-1.6, { py: 0.62, lean: -28, head: -6, hF: { x: 0.4, y: 1.5 }, hB: [-100, 30], fF: [0.34, 0], fB: [-0.3, 0] }), 'out'], [4.1, 0.7, at(-1.5, { lean: 4, head: 14 })]], t), t));
    S.screen((g) => { for (let i = 0; i < 130; i++) { const q = i / 130 * 5.2, h = env(q, on) * 74 * (0.55 + 0.45 * Math.abs(Math.sin(i * 12.9))); g.fillStyle = q <= t ? '#fff' : '#4a4a4e'; g.fillRect(80 + i * 11.1, 800 - h, 6, h * 2 + 2); } });
  } };
  D.beat = { d: 4.8, k: 1.5, snd: (on) => [0.6, 1.2, 1.8, 2.4, 3.0, 3.6, 4.2].flatMap((b, i) => [[b, 'tick']].concat(i % 2 ? [[b + (on ? 0 : 0.23), 'thump']] : [])), f(S, t, on) {
    S.cam(0.3, 1.8, 1.6); const o = on ? 0 : 0.23, L = [1.2, 2.4, 3.6].map((b) => b + o), A = 0.62; let x = -3.6, p = null; for (let i = 0; i < 3; i++) { const l = L[i], u = t - (l - A); if (u > A) { x += 2.4; continue; } if (u > 0) { const k = u / A; p = at(x + 2.4 * k, { py: 0.7, lean: mix(24, 4, k), head: 6, hF: [120 - 60 * k, 20], hB: [-90 + 40 * k, 20], fF: [0.3, 0.1 * Math.sin(k * 3.1)], fB: [-0.3 + 0.2 * k, 0.24 * Math.sin(k * 3.1)] }, 1.25 * 4 * k * (1 - k)); } else if (u > -0.26) p = at(x, { py: mix(0.78, 0.5, Math.sin((u + 0.26) / 0.26 * 3.1)), lean: 20, head: 10, hF: [-40, 20], hB: [-50, 20] }); break; }
    const last = L.filter((l) => l <= t).pop(); S.man(p || at(x, { py: 0.78 - 0.26 * Math.exp(-7 * (t - (last ?? -9))), lean: 22 * Math.exp(-6 * (t - (last ?? -9))) })); if (last) dust(S, x, (t - last) * 1.2, 0.7);
    S.screen((g) => { [0.6, 1.2, 1.8, 2.4, 3.0, 3.6, 4.2].forEach((b, i) => { const X = 120 + b * 290, q = t - b, k = q > 0 ? Math.exp(-7 * q) : 0, big = i % 2; g.fillStyle = q > 0 ? '#fff' : '#5a5a5e'; const h = (big ? 26 : 12) * (1 + k * 0.5); g.fillRect(X - 4, 836 - h, 8, h * 2); }); L.forEach((l) => { g.fillStyle = BLUE; if (t >= l) { g.beginPath(); g.arc(120 + l * 290, 776, 11, 0, 7); g.fill(); } }); g.fillStyle = '#fff'; g.fillRect(120 + t * 290, 792, 3, 88); });
  } };

  // ---------- 运镜（补） ----------
  const tag = (S, s) => { S.screen((g) => { g.font = '500 32px "PingFang SC","Noto Sans SC",sans-serif'; const w = g.measureText(s).width; g.fillStyle = 'rgba(0,0,0,.8)'; g.fillRect(1544 - w, 22, w + 32, 54); }); S.note(s, 1560, 60, 32, S.ink(0.8), 'right'); };
  D.pan = { d: 5.6, k: 4.4, f(S, t, on) {
    const k = on ? E.io(pr(t, 1.5, 3.6)) : 0; S.cam(mix(0.6, 13, k), 2.6, 1.3); ticks(S, mix(0, 13, k)); FIELD.forEach((q) => { if (q.x < 8.5 || q.x > 19.5) S.text(q.s, q.x, q.y, 0.42 + q.k * 0.4, S.ink(0.2)); });
    S.text('Fe', 14, 2.35, 6.6, S.ink(), { w: 700 }); S.man(breathe(F.sample([[0, 0.01, at(0, {})], [0.7, 0.5, at(0, { lean: 8, head: 12, hF: { x: 0.3, y: 1.62, s: 1 }, fF: [0.2, 0], fB: [-0.18, 0] })]], t), t));
  } };
  const TOWER = (() => { let y = 0; return ['Fe', 'Ni', 'Cu', 'Co', 'Ti', 'Ca', 'K', 'Cl', 'S', 'Si', 'Al', 'O', 'C', 'H'].map((s, i) => { const z = 1.9 - i * 0.075, q = { s, z, y: y + z * 0.37 }; y += z * 0.76; return q; }); })();
  D.crane = { d: 6, k: 5.2, f(S, t, on) {
    const k = on ? E.io(pr(t, 1.1, 4.9)) : 0, top = TOWER[13].y; S.cam(mix(0.7, 1.5, k), mix(1.75, top - 0.6, k), mix(2, 1.7, k));
    TOWER.forEach((q, i) => S.text(q.s, 1.7 + 0.012 * i * Math.sin(t * 1.4 + i * 0.12), q.y, q.z, S.ink(), { w: 700 })); S.man(breathe(F.sample([[0, 0.01, at(-0.6, {})], [0.5, 0.6, at(-0.6, { lean: -5, head: -22, hF: { x: 0.36, y: 1.5, s: 1 }, fB: [-0.2, 0] })]], t), t));
  } };
  D.dzoom = { d: 5.4, k: 4.2, f(S, t, on) {
    // 走廊按真实透视算：机位离人 dist，焦距跟着变，所以人不变大小，身后的东西缩放 dist / (dist + 深度)
    const k = on ? E.io(pr(t, 1.3, 3.7)) : 0, dist = zoom(26, 1.5, k), w = 2.7, h = 3.25, vx = 0, vy = 1.35, P = (x, y, b) => { const q = dist / (dist + b); return [vx + (x - vx) * q, vy + (y - vy) * q]; };
    S.cam(0, 1.55, 2.3, { ground: false }); for (let b = 0; b <= 16; b += 2) S.line([P(-w, 0, b), P(w, 0, b), P(w, h, b), P(-w, h, b)], 0.022, S.ink(0.5), true); [[-w, 0], [w, 0], [w, h], [-w, h]].forEach(([x, y]) => S.line([P(x, y, 0), P(x, y, 16)], 0.022, S.ink(0.5)));
    const q = dist / (dist + 16), c = P(0, 1.6, 16); S.text('Fe', c[0], c[1], 2.6 * q, S.ink(0.42), { w: 700 });
    S.man(breathe(F.sample([[0, 0.01, at(0, { lean: 2, head: 6 })], [1.3, 1.6, at(0, { lean: -8, head: -4, hF: [40, 34], hB: [-40, 34], fF: [0.2, 0], fB: [-0.24, 0] })]], t), t));
  } };
  D.hand = { d: 5, k: 2.6, f(S, t, on) {
    const x = -5 + t * 5.2, q = on ? 1 : 0, w = (a, b) => Math.sin(t * a + b) * 0.6 + Math.sin(t * a * 1.7 + b * 2) * 0.4;
    S.cam(x - 0.5 + 0.2 * q * w(7.3, 0), 1.95 + 0.17 * q * w(8.9, 2), 1.75, { r: 0.022 * q * w(5.7, 4) }); field(S, 0.2); ticks(S, x); swarm(S, 64, x - 2.9, 1.7, 1.15, 1.05, t * 3); swarm(S, 34, x - 2.9, 1.7, 0.6, 0.55, -t * 3 + 1); S.man(run(x));
  } };
  D.oner = { d: 6.6, k: 3, f(S, t, on) {
    const t0 = 1.2, t1 = 4.5, v = 4.6, xe = (t1 - t0) * v, x = t < t0 ? 0 : Math.min(xe, (t - t0) * v), end = xe + 0.42;
    if (on) { const a = E.io(pr(t, 0.7, 2.5)), b = E.io(pr(t, 3.9, 5.7)); S.cam(x + mix(0.1, -0.9, a) + mix(0, 1.35, b), mix(mix(1.3, 2.9, a), 1.3, b), zoom(zoom(4.2, 1.15, a), 4.2, b)); }
    else if (t < 1.6) S.cam(0.1, 1.3, 4.2); else if (t < 4.7) S.cam(7.4, 3.3, 0.86); else S.cam(end, 1.3, 4.2);
    ticks(S, 2); ticks(S, 16); ['Fe', 'Cu', 'Ni', 'Co', 'Ti'].forEach((s, i) => { const X = 1.6 + i * 2.7, tl = t0 + (X + 1.5) / v, y = 0.65; if (t > tl - 0.62) S.text(s, X, fall(t, tl, 5, y), 1.75, S.ink(0.85), { w: 700 }); dust(S, X, t - tl, 0.6); });
    const A = F.sample([[0, 0.01, at(0, { lean: 0 })], [0.35, 0.35, at(0, { lean: -6, head: -30 })]], t);
    S.man(t < t0 + 0.25 ? blend(A, run(x), E.io(pr(t, t0 - 0.05, t0 + 0.25))) : t < t1 ? run(x) : breathe(blend(run(xe), at(end, { py: 0.7, lean: 26, head: 34, hF: { x: 0.24, y: 0.72 }, hB: { x: 0.12, y: 0.72 }, fF: [0.16, 0], fB: [-0.26, 0] }), E.io(pr(t, t1, t1 + 0.5))), t * 3));
    tag(S, on ? L('一刀没剪', 'No cuts') : L('镜头 ', 'Shot ') + (t < 1.6 ? 1 : t < 4.7 ? 2 : 3));
  } };

  // ---------- 剪辑 ----------
  const leap = (t) => {
    const a = 1.2, b = 1.92, x0 = -2.2, x1 = 1.2; if (t < a) return F.sample([[0, 0.01, at(x0, {})], [0.5, 0.45, at(x0, CROUCH)], [1.08, 0.12, at(x0, { py: 0.8, lean: 24, head: 6, hF: [120, 10], hB: [-60, 10] }), 'in']], t);
    if (t < b) { const k = (t - a) / (b - a), s = Math.sin(k * 3.1); return at(mix(x0, x1, k), { py: 0.74, lean: mix(26, 6, k), head: 8, hF: [130 - 60 * k, 20], hB: [-100 + 50 * k, 20], fF: [0.12 + 0.3 * s, 0.2 * s], fB: [-0.1 - 0.3 * s, 0.24 * s] }, 5.2 * k * (1 - k)); }
    const u = t - b; return at(x1, { py: 0.78 - 0.28 * Math.exp(-4.5 * u), lean: 28 * Math.exp(-4 * u), head: 22 * Math.exp(-3 * u), hF: [8 + 60 * Math.exp(-4 * u), 12], hB: [-8 - 50 * Math.exp(-4 * u), 12] });
  };
  D.action = { d: 4.4, k: 1.7, f(S, t, on) {
    const tc = on ? 1.52 : 2.9, n = t < tc ? 1 : 2; if (n === 1) S.cam(-0.6, 2.1, 1.35); else S.cam(0.95, 1.45, 2.7);
    ticks(S, 0); S.text('NaCl', -0.5, 0.36, 0.86, S.ink(), { w: 700 }); S.man(leap(t)); dust(S, 1.2, t - 1.92, 0.6); tag(S, L('镜头 ', 'Shot ') + n);
  } };
  D.react = { d: 6, k: 4.4, f(S, t, on) {
    const big = (u) => { S.cam(3, 3.5, 1); ticks(S, 3); S.text('U', 3.6, mix(1.4, 3.3, u), mix(3.8, 9, u), S.ink(), { w: 700 }); };
    if (!on) { big(E.io(pr(t, 0.3, 5.6))); return; }
    if (t < 1.6) { S.cam(0.5, 1.45, 2.7); S.man(breathe(F.sample([[0, 0.01, at(0, {})], [0.6, 0.45, at(0, { lean: -4, head: -20 })]], t), t)); tag(S, L('他在看', 'He looks')); }
    else if (t < 3.3) { big(E.io(pr(t, 1.2, 3.9))); tag(S, L('他看见的', 'What he sees')); }
    else { S.cam(-0.15, 1.35, 3.5); S.man(breathe(F.sample([[0, 0.01, at(0, { lean: -4, head: -20 })], [3.6, 0.5, at(-0.24, { py: 0.7, lean: -20, head: -26, hF: { x: 0.44, y: 1.4 }, hB: [-60, 40], fF: [0.3, 0], fB: [-0.3, 0] }), 'out']], t), t * 2)); tag(S, L('他的反应', 'How he reacts')); }
  } };
  D.axis = { d: 5.4, k: 2.6, f(S, t, on) {
    const x = t * 5.2, n = t < 1.8 ? 1 : t < 3.6 ? 2 : 3;
    if (n !== 2) { S.cam(x + 1, 2.4, 1.4); field(S, 0.24); ticks(S, x); S.man(run(x)); } else if (on) { S.cam(x + 0.7, 1.5, 2.5); field(S, 0.24); ticks(S, x); S.man(run(x)); }
    else { const c = 40 - x; S.cam(c - 0.7, 1.5, 2.5); field(S, 0.24); ticks(S, c); S.g.save(); S.g.translate(40, 0); S.g.scale(-1, 1); S.man(run(x)); S.g.restore(); }
    tag(S, L(`镜头 ${n}：`, `Shot ${n}: `) + (n === 2 && !on ? L('怎么往回跑了？', 'why is he running back?') : L('往右', 'heading right')));
  } };
  const box = (S, X, s = 'Fe') => { S.line([[X, 0.03], [X + 1.9, 0.03], [X + 1.9, 1.93], [X, 1.93]], 0.06, S.ink(), true); S.text(s, X + 0.95, 0.98, 1.1); };
  const SHOVE = { lean: 44, head: 42, py: 0.56, px: -0.12, hF: { x: 0.6, y: 1.06 }, hB: { x: 0.6, y: 0.92 }, fF: [-0.18, 0], fB: [-0.72, 0] };
  D.jumpcut = { d: 5.4, k: 4.7, f(S, t, on) {
    const X = 0.2, i = on ? Math.min(4, Math.floor(t / 0.95)) : 0, u = t - i * 0.95, j = nz(t * 0.4, 3); S.cam(1.1, 1.95, 1.75); ticks(S, 1); box(S, X); const g = S.g;
    if (i === 0) S.man(at(X - 0.64, { ...SHOVE, lean: 44 + 3 * j }));
    if (i === 1) { g.save(); g.translate(2 * X + 1.9, 0); g.scale(-1, 1); S.man(at(X - 0.66, { py: 0.6, px: -0.16, lean: -38 + 3 * j, head: -20, hF: { x: 0.62, y: 1.0 }, hB: { x: 0.62, y: 0.86 }, fF: [0.44, 0], fB: [0.1, 0] })); g.restore(); }
    if (i === 2) { const h = 0.42 * Math.abs(Math.sin(u * 7)); S.man(at(X + 0.95, { py: 0.62 + h * 0.3, lean: 6, head: 20, hF: [70 + 80 * h, 20], hB: [-70 - 80 * h, 20], fF: [0.12, 0], fB: [-0.12, 0] }, 1.93 + h)); }
    if (i === 3) { const k = Math.max(0, Math.sin(u * 13)); S.man(at(X - 0.92, { lean: -14 - 8 * k, head: 4, fF: [mix(0.34, 0.76, k), mix(0.3, 0.62, k)], fB: [-0.04, 0], hF: [50, 30], hB: [-70, 30] })); }
    if (i === 4) S.man(breathe(at(X - 0.42, { py: 0.14, lean: 14, head: -26, kF: -1, kB: -1, fF: [-0.62, 0], fB: [-0.48, 0], hF: { x: -0.4, y: 0.3, s: -1 }, hB: { x: -0.32, y: 0.3, s: -1 } }), t * 2.4));
    tag(S, L(`第 ${i + 1} 种办法`, `Attempt ${i + 1}`));
  } };
  D.cross = { d: 7, k: 4.6, f(S, t, on) {
    const C = [0, 1.4, 2.6, 3.6, 4.4, 5.0, 5.4], te = 5.4; let i = 0; while (i < 6 && t >= C[i + 1]) i++;
    const side = on ? (i === 6 ? 'end' : i % 2 ? 'B' : 'A') : t < 3.5 ? 'A' : 'B', W = '#d9d9de', q = on ? pr(t, 0, te) : pr(t, 3.5, 7), r = mix(4.6, 1.5, q);
    if (side === 'A') { const x = t * 5.4; S.cam(x + 1, 2.1, 1.55); field(S, 0.24); ticks(S, x); S.man(run(x)); tag(S, L('他在赶路', 'He is on his way')); }
    else if (side === 'B') { S.cam(0, 1.9, 1.5); swarm(S, 64, 0, 1.4, r, r * 0.62, t * 1.6); S.man(breathe(at(0, q > 0.5 ? COWER : { lean: -4, head: -10, hF: [40, 40], hB: [-40, 40] }), t * 2), W); tag(S, L('那边快撑不住', 'The other one is going under')); }
    else { const u = t - te, k = E.out(pr(u, 0, 0.35)); S.cam(0.3, 2.0, 1.4); swarm(S, 64, 0, 1.4, 1.5, 0.93, t * 1.2, 2.6 * E.out(pr(u, 0.12, 1.2))); S.man(at(-0.5, { ...COWER, head: 0 }), W); S.hex(mix(-1.2, 1.55, k), 1.2, 0.95, k * 0.6); S.man(at(mix(-2.4, 0.5, k), { px: -0.1, py: 0.62, lean: 22, head: 18, hF: { x: 0.68, y: 1.18 }, hB: { x: 0.64, y: 0.96 }, fF: [0.24, 0], fB: [-0.52, 0] })); tag(S, L('赶到了', 'Just in time')); }
  } };
  const LIFT = { py: 0.74, lean: 0, head: -8, hF: { x: 0.3, y: 1.7 }, hB: { x: -0.3, y: 1.7, s: -1 }, fF: [0.26, 0], fB: [-0.26, 0] };
  D.montage = { d: 6.6, k: 6, f(S, t, on) {
    const st = 0.68, i = on ? Math.min(7, Math.floor(t / st)) : 0, u = t - i * st, j = nz(t * 0.5, 3);
    if (i === 0) { S.cam(0.4, 1.3, 2.4); S.text('Fe', 1.25, 0.52, 1.4, S.ink(), { w: 700 }); S.man(at(0, { py: 0.56, lean: 52 + 2 * j, head: 40, hF: { x: 0.62, y: 0.5 }, hB: { x: 0.58, y: 0.42 }, fF: [0.16, 0], fB: [-0.26, 0] })); }
    if (i === 1) { const x = u * 5.2; S.cam(x + 0.4, 1.9, 1.7); field(S, 0.28); ticks(S, x); S.man(run(x)); }
    if (i === 2) { const X = 0.4 + u * 0.7; S.cam(0.9, 1.7, 1.9); ticks(S, 0); box(S, X, 'Al'); S.man(at(X - 0.64, SHOVE)); }
    if (i === 3) { const x = u * 5.2; S.cam(x + 0.1, 0.62, 4.6); ticks(S, x); S.man(run(x)); }
    if (i === 4) { S.cam(-0.4, 1.9, 1.7); ticks(S, 0); S.man(leap(1.12 + u)); }
    if (i === 5) { S.cam(0, 1.55, 2.6); S.man(at(0, { ...LIFT, lean: 2 * j, py: 0.62 + 0.14 * E.out(pr(u, 0, 0.4)) })); S.text('C', 0, 2.04 + 0.14 * E.out(pr(u, 0, 0.4)) - 0.12, 0.9); }
    if (i === 6) { S.cam(0, 1.55, 5); S.man(at(0, { lean: 10, head: 26, hF: { x: 0.36, y: 1.0 }, hB: { x: 0.3, y: 0.94 } })); }
    if (i === 7) { const k = E.io(pr(u, 0.1, 0.75)), up = mix(-0.24, 0, k); S.cam(0, 1.95, zoom(1.8, 1.55, pr(u, 0, 1.8))); ticks(S, 0); S.man(at(0, { ...LIFT, py: 0.74 + up, hF: { x: 0.34, y: 1.68 + up }, hB: { x: -0.34, y: 1.68 + up, s: -1 } })); S.text('Fe', 0, 2.74 + up, 2.7, S.ink(), { w: 700 }); }
    { const day = [1, 7, 15, 30, 45, 60, 99, 100][i]; tag(S, L(`第 ${day} 天`, `Day ${day}`)); };
  } };
  const STEP = [2.9, 3.6, 4.3, 5.0];
  D.jcut = { d: 5.8, k: 2.4, snd: (on) => (on ? [1.5, 2.2] : []).concat(STEP).map((b) => [b, 'thump']), f(S, t, on) {
    const tc = 2.9, ts = on ? 1.4 : tc;
    if (t < tc) { S.cam(0.3, 1.25, 2.3); S.man(breathe(F.sample(on ? [[0, 0.01, at(0, {})], [1.55, 0.25, at(0, { lean: 16, head: 22, hF: { x: 0.44, y: 1.42, s: 1 }, fF: [0.26, 0], fB: [-0.12, 0] })], [2.26, 0.22, at(-0.1, { py: 0.7, lean: -20, head: -22, hF: { x: 0.44, y: 1.42 }, hB: [-60, 40], fF: [0.3, 0], fB: [-0.3, 0] }), 'out']] : [[0, 0.01, at(0, {})]], t), t)); }
    else { const l = STEP.filter((b) => b <= t).pop(), n = STEP.indexOf(l), u = t - l, k = pr(u, 0.12, 0.7), tr = Math.pow(cl(1 - u / 0.4), 2); S.cam(1.4, 2.5 + 0.13 * tr * nz(t, 2), 1.1); ticks(S, 1); S.text('Fe', 6 - (n + (n < 3 ? E.io(k) : 0)) * 0.95, 1.6 + (n < 3 ? 0.9 * Math.sin(k * 3.1416) : 0), 4.4, S.ink(), { w: 700 }); dust(S, 6 - n * 0.95, u, 0.7);
      S.man(at(-2.6, { py: 0.7, lean: -18, head: -20, hF: { x: 0.42, y: 1.42 }, hB: [-60, 40], fF: [0.28, 0], fB: [-0.3, 0] })); }
    S.screen((g) => { const X0 = 170, w = 1370 / 5.8; g.fillStyle = 'rgba(0,0,0,.72)'; g.fillRect(0, 748, 1600, 152); [[0, tc, 768], [0, ts, 830]].forEach(([n, c, y]) => { g.fillStyle = '#5a5a5e'; g.fillRect(X0, y, c * w - 4, 46); g.fillStyle = '#fff'; g.fillRect(X0 + c * w, y, (5.8 - c) * w, 46); }); g.fillStyle = BLUE; g.fillRect(X0 + t * w - 2, 756, 5, 132); });
    [[L('画面', 'Picture'), tc, 801], [L('声音', 'Sound'), ts, 863]].forEach(([n, c, y]) => { S.note(n, 60, y, 30, '#fff'); S.note(L('这一场', 'this scene'), 190, y, 28, '#fff'); S.note(L('下一场', 'next scene'), 190 + c * 1370 / 5.8, y, 28, '#000'); });
  } };
  D.ramp = { d: 4.8, k: 2.4, f(S, t, on) {
    const a = 1.36, b = 1.78, s = 0.2, T = (b - a) / s, u = !on || t < a ? t : t < a + T ? a + (t - a) * s : b + t - a - T, slow = on && t >= a && t < a + T, k = on ? E.io(pr(t, 1.0, 1.6)) * (1 - E.io(pr(t, a + T - 0.1, a + T + 0.5))) : 0;
    const p = leap(u); S.cam(mix(-0.5, -0.45, k), mix(2.1, 1.75, k), mix(1.4, 2.1, k)); ticks(S, 0); for (let i = 0; i < 9; i++) S.text(i % 2 ? 'H' : 'OH', -0.5 + (1.57 - u) * 8 + (i - 4) * 0.62, 0.62 + 0.24 * Math.sin(i * 2.1), 0.42); S.man(p); dust(S, 1.2, u - 1.92, 0.7); tag(S, slow ? L('五分之一速度', 'One-fifth speed') : L('正常速度', 'Normal speed'));
  } };
  D.smash = { d: 5.8, k: 3.2, snd: () => [0.3, 0.6, 0.9, 1.2, 1.5, 1.8, 2.1, 2.3].map((b) => [b, 'thump']), f(S, t, on) {
    const tc = 2.4, calm = on ? t >= tc : t >= tc + 0.9;
    if (!calm) { const x = 0.12; S.cam(x * nz(t, 0), 1.75 + x * nz(t, 4), 2, { r: 0.012 * nz(t, 9) }); swarm(S, 128, 0, 1.6, 2.7, 1.5, t * 5); const w = Math.sin(t * 17); S.man(at(0, { py: 0.7, lean: 8 * w, head: -10 * w, hF: [120 + 40 * w, 30], hB: [-120 + 40 * w, 30], fF: [0.24, 0.06 * Math.max(0, w)], fB: [-0.24, 0.06 * Math.max(0, -w)] })); }
    else { S.cam(0, 3.4, 0.85); S.man(breathe(at(0, { lean: 0, head: 0 }), t)); }
    if (!on) S.screen((g) => { g.globalAlpha = t < tc ? 0 : t < tc + 0.9 ? E.io(pr(t, tc, tc + 0.9)) : 1 - E.io(pr(t, tc + 0.9, tc + 1.8)); g.fillStyle = '#000'; g.fillRect(0, 0, 1600, 900); });
  } };

  // 给 demos-audience.js 和 takes.js 用的零件 / shared parts for the other scene files
  window.FilmDemos = { Stage, D, kit: { L, cl, pr, mix, zoom, at, run, walk, blend, breathe, dust, ticks, tag, nz, fall, swarm, BLUE, UP, CROUCH, COWER, HOLD, LIFT } };
})();
