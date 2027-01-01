// 《同一场戏，拍八遍》：同一段打戏，每一遍只加一样东西。
// One Scene, Eight Takes: the same fight, shot eight times. Each take adds exactly one thing.
//   1 什么都没有 / nothing    2 缓动 / easing        3 预备 / anticipation   4 景别 / shot size
//   5 反应镜头 / reaction     6 运镜 / camera move   7 冲击 / impact         8 静默 / silence
// 时间一律用“戏里的秒”；顿帧和慢放只在 story() 里改时间，所以八遍演的是同一件事。
(function () {
  const F = window.Figure, E = F.ease, { kit } = window.FilmDemos, { L, cl, pr, mix, zoom, blend, nz, BLUE } = kit;
  const N = 8, K = 6, END = 10.3;                                       // K：巨人是他的六倍高
  const STEP = [1.0, 1.7, 2.4], SLAM = 4.6, LEAP = 4.35, GRAB = 5.1, RUN = 5.95, FLY = 6.4, HIT = 6.9, LAND = 8.0, FALL = 8.25;
  const TAKES = [
    [['什么都不加', 'Nothing added'], ['机位不动，动作匀速。故事已经讲完整了。', 'Locked camera, constant speed. The whole story is already here.']],
    [['缓动', 'Easing'], ['起步慢，中间快，停下慢。', 'Slow out, fast through the middle, slow in.']],
    [['预备', 'Anticipation'], ['大动作之前，先往反方向蓄力。', 'Before a big move, pull back the other way.']],
    [['景别', 'Shot size'], ['远景看大小，中景看动作。', 'Wide for scale, medium for action.']],
    [['反应镜头', 'Reaction shot'], ['切回他的脸，观众才知道该不该怕。', 'Cut back to him, so we know what to feel.']],
    [['运镜', 'Camera movement'], ['镜头跟着他走，替他看。', 'The camera travels with him.']],
    [['冲击', 'Impact'], ['顿一下，震一下，扬一点灰。', 'A freeze, a shake, a little dust.']],
    [['静默', 'Silence'], ['出拳之前，声音抽空，时间放慢。打中，才亮起来。', 'Before the punch, the sound drops away and time slows. Then it lands.']],
  ];

  // ---------- 时间：片子里的秒 -> 戏里的秒 ----------
  // [戏里从, 到, 速度]；速度 0 表示定住，第四个数是定住多久
  const WARP = (n) => n < 7 ? [] : n === 7 ? [[SLAM, SLAM, 0, 0.1], [HIT, HIT, 0, 0.2]] : [[SLAM, SLAM, 0, 0.1], [6.56, HIT, 0.2], [HIT, HIT, 0, 0.7]];
  function story(t, n) {
    let s = 0, c = 0; for (const [a, b, r, hold] of WARP(n)) { if (t < c + a - s) return s + t - c; c += a - s; s = a; const d = r ? (b - a) / r : hold; if (t < c + d) return s + (t - c) * r; c += d; s = b; } return s + t - c;
  }
  function clock(s0, n) { let s = 0, c = 0; for (const [a, b, r, hold] of WARP(n)) { if (s0 <= a) break; c += a - s; s = a; if (r && s0 < b) return c + (s0 - a) / r; c += r ? (b - a) / r : hold; s = b; } return c + s0 - s; }   // 反过来
  const frozen = (t, n) => { const s = story(t, n); return Math.abs(story(t + 0.004, n) - s) < 1e-6 ? s : -1; };
  const runtime = (n) => clock(END, n);

  // ---------- 巨人 ----------
  const WALK = [[0, 17.6], [STEP[0], 12.0], [STEP[1], 8.6], [STEP[2], 5.3]];
  const gx = (s, e) => { let x = WALK[0][1]; for (let i = 1; i < 4; i++) { const b = WALK[i][0]; x += (WALK[i][1] - WALK[i - 1][1]) * e(pr(s, b - 0.55, b + 0.05)); } return x; };
  const foot = (s, e, list) => { let x = list[0][1], y = 0; for (let i = 1; i < list.length; i++) { const [b, X, d = 0.42] = list[i], k = pr(s, b - d, b); x += (X - list[i - 1][1]) * e(k); y += k > 0 && k < 1 ? 0.95 * Math.sin(k * Math.PI) : 0; } return [x, y]; };
  const g0 = (o) => F.pose(o);
  function giantPose(s, n) {
    const lin = n < 2, big = n >= 3, e = lin ? E.lin : E.io, X = gx(s, e);
    const A = foot(s, e, [[0, 16.8], [STEP[0], 10.5], [STEP[2], 3.8]]), B = foot(s, e, [[0, 19.0], [STEP[1], 7.1], [2.95, 6.6, 0.3]]);
    const swing = (i) => ({ lean: 8, head: 10, py: 0.73, hF: [i % 2 ? 34 : -30, 16], hB: [i % 2 ? -34 : 30, 16] });
    const DOWN = { px: 0.12, py: 0.38, lean: 62, head: 12, hF: { x: 0.86, y: 0.075 }, hB: [-60, 30] }, HOLDUP = { py: 0.74, lean: 2, head: 8, hF: { x: 0.64, y: 1.2 }, hB: [-16, 20] };
    const tr = [[0, 0.01, g0(swing(0))], [STEP[0] - 0.5, 0.5, g0(swing(1))], [STEP[1] - 0.5, 0.5, g0(swing(0))], [STEP[2] - 0.5, 0.5, g0({ lean: 6, head: 26, py: 0.74, hF: [10, 14], hB: [-10, 14] })],
      [2.85, 0.45, g0({ lean: 16, head: 46, py: 0.72, hF: [16, 14], hB: [-14, 14] })],
      big ? [3.4, 0.75, g0({ px: -0.06, py: 0.7, lean: -24, head: 6, hF: { x: -0.3, y: 1.72, s: 1 }, hB: [30, 30] })] : [3.6, 0.7, g0({ py: 0.76, lean: 2, head: 24, hF: { x: 0.42, y: 1.6, s: 1 }, hB: [-10, 14] })],
      [SLAM - 0.24, 0.24, g0(DOWN), 'in'],
      ...(big ? [[5.14, 0.16, g0({ ...DOWN, py: 0.35, lean: 66, head: 20 })]] : []),
      [5.3, 0.62, g0(HOLDUP)], [HIT, lin ? 0.5 : 0.1, g0({ px: -0.1, py: 0.74, lean: -24, head: -64, hF: [110, 20], hB: [-70, 30] }), 'out'],
      [7.15, 0.9, g0({ px: -0.15, py: 0.72, lean: 5, head: 34, hF: [150, 10], hB: [-150, -10] })]].map((k) => lin ? [k[0], k[1], k[2], 'lin'] : k);
    const p = F.sample(tr, s, lin ? 0 : 2.2); p.fFx = (X - A[0]) / K; p.fFy = A[1] / K; p.fBx = (X - B[0]) / K; p.fBy = B[1] / K;
    const f = pr(s, 7.3, 8.0); p.fFx = mix(p.fFx, -0.02, E.io(f)); p.fFy = mix(p.fFy, 0.02, f);
    const top = pr(s, HIT + 0.06, FALL), a = lin ? top : Math.pow(top, 2.6), bounce = n >= 2 && s > FALL ? 0.05 * Math.exp(-5 * (s - FALL)) * Math.abs(Math.sin((s - FALL) * 9)) : 0;
    return { p, X, heel: B[0], a: (a - bounce) * Math.PI / 2 };
  }
  const armAt = (s, q, n) => {                                           // 手臂上的一点：q = 0 在手，0.5 在肘，1 在肩
    const { p, X } = giantPose(s, n), [sh, el, ha] = F.joints(p).armF.map(([x, y]) => [X - K * x, K * y]), [a, b, k] = q < 0.5 ? [ha, el, q * 2] : [el, sh, q * 2 - 1];
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy), w = K * F.BODY.line / 2; return [mix(a[0], b[0], k) - dy / d * w, mix(a[1], b[1], k) + Math.abs(dx) / d * w];
  };

  // ---------- 他 ----------
  const Q0 = 0.12, Q1 = 0.5;
  function hero(s, n) {
    const lin = n < 2, big = n >= 3, P = (o) => F.pose(o); let x = 0, y = 0;
    const arc = (k, a, b, h) => [mix(a[0], b[0], k), mix(a[1], b[1], k) + h * (lin ? 1 - Math.abs(2 * k - 1) : 4 * k * (1 - k))];
    const spot = [2.98, 7.12];                                            // 出拳时脚的位置
    if (s < LEAP) { x = -0.35 * (lin ? pr(s, 2.84, 3.0) : E.out(pr(s, 2.84, 3.05))); }
    else if (s < GRAB) [x, y] = arc(pr(s, LEAP, GRAB), [-0.35, 0], armAt(GRAB, Q0, n), 2.1);
    else if (s < FLY) [x, y] = armAt(s, mix(Q0, Q1, (lin ? E.lin : E.in2)(pr(s, RUN, FLY))), n);
    else if (s < HIT) [x, y] = arc((lin ? E.lin : E.lin)(pr(s, FLY, HIT)), armAt(FLY, Q1, n), spot, 1.25);
    else if (s < LAND) { const k = pr(s, HIT, LAND); x = mix(spot[0], 0.6, lin ? k : E.out(k)); y = lin ? spot[1] * (1 - k) : spot[1] + 1.2 * k - (spot[1] + 1.2) * k * k; }
    else x = 0.6;
    const tr = [[0, 0.01, P({})], [STEP[0] + 0.04, 0.3, P({ lean: 3, head: 10 })], [STEP[1] + 0.04, 0.3, P({ lean: -2, head: -6, fB: [-0.16, 0] })], [STEP[2] + 0.02, 0.3, P({ lean: -5, head: -24 })], [2.84, 0.15, P({ py: 0.68, lean: -22, head: -34, hF: { x: 0.46, y: 1.44 }, hB: [-64, 44], fF: [0.3, 0], fB: [-0.32, 0] }), 'out'],
      ...(big ? [[3.75, 0.42, P({ py: 0.44, px: -0.05, lean: 46, head: -6, hF: [-64, 12], hB: [-80, 12], fF: [0.14, 0], fB: [-0.14, 0] })], [LEAP - 0.09, 0.09, P({ py: 0.8, lean: 8, head: -16, hF: [130, 10], hB: [-60, 10] }), 'in']] : []),
      [LEAP + 0.02, 0.22, P({ py: 0.8, lean: 4, head: 20, hF: [128, 24], hB: [-120, 24], fF: [0.2, 0.3], fB: [-0.12, 0.38] })], [GRAB - 0.2, 0.2, P({ py: 0.76, lean: 8, head: 24, hF: [70, 20], hB: [-80, 20], fF: [0.15, 0], fB: [-0.15, 0.02] })],
      [GRAB, 0.12, P({ py: 0.4, lean: 44, head: 20, hF: { x: 0.42, y: 0.1 }, hB: [-84, 20], fF: [0.16, 0], fB: [-0.18, 0] }), 'out'], [5.62, 0.26, P({ py: 0.5, lean: 46, head: 4, hF: [-50, 70], hB: [40, 60], fF: [0.2, 0], fB: [-0.3, 0] })],
      [FLY - 0.04, 0.12, P({ py: 0.8, lean: big ? -20 : 4, head: 2, hF: big ? { x: -0.52, y: 1.34, s: 1 } : [40, 60], hB: { x: 0.46, y: 1.36 }, fF: [0.3, 0.32], fB: [-0.3, 0.06] })],
      [HIT - 0.15, 0.09, P({ py: 0.8, lean: 36, head: 30, hF: { x: 0.9, y: 1.34 }, hB: [-84, 30], fF: [0.02, 0.2], fB: [-0.56, 0.4] }), 'out'],
      [HIT + 0.16, 0.34, P({ py: 0.8, lean: -6, head: 10, hF: [118, 24], hB: [-116, 24], fF: [0.2, 0.2], fB: [-0.14, 0.32] })], [LAND - 0.16, 0.16, P({ py: 0.78, lean: 6, head: 20, hF: [90, 20], hB: [-90, 20], fF: [0.16, 0], fB: [-0.16, 0] })],
      [LAND, 0.1, P(n < 2 ? {} : { py: 0.42, lean: 44, head: 26, hF: { x: 0.44, y: 0.05 }, hB: [-100, 6], fF: [0.26, 0], fB: [-0.2, 0] }), 'out'], [8.72, 0.7, P({ lean: 1, head: 2 })]].map((k) => lin ? [k[0], k[1], k[2], 'lin'] : k);
    let p = F.sample(tr, s, lin ? 0 : 1);
    if (s > RUN - 0.05 && s < FLY) { const c = pr(s, RUN, FLY) * 2.4 * 2 * Math.PI, f = (q) => [0.42 * Math.cos(q), 0.3 * Math.max(0, -Math.sin(q))], r = P({ py: 0.7 + 0.03 * Math.cos(2 * c), lean: 24, head: 10, hF: [-56 * Math.cos(c), 78], hB: [56 * Math.cos(c), 78], fF: f(c), fB: f(c + Math.PI) }); p = blend(p, r, cl(Math.min((s - RUN + 0.05) / 0.08, (FLY - s) / 0.05))); }
    if (n >= 2) { p.bend += 0.008 * Math.sin(s * 2.4); p.head += 1.2 * Math.sin(s * 1.8); }
    if (n >= 7) for (const b of STEP) { const u = s - b; if (u > 0 && u < 0.26) y += 0.16 * Math.sin(u / 0.26 * Math.PI) * (b / 2.4); }   // 地一震，他也离地
    return { p, x, y };
  }

  // ---------- 镜头 ----------
  const WIDE = [3.8, 4.75, 0.77];
  function camera(s, n) {
    if (n < 4) return WIDE;
    const mv = n >= 6, h = hero(s, n), io = (a, b) => E.io(pr(s, a, b)), go = (A, B, k) => [mix(A[0], B[0], k), mix(A[1], B[1], k), zoom(A[2], B[2], k)];
    if (s < 1.9) return mv ? go([1.1, 1.75, 1.75], [0.45, 1.35, 2.7], pr(s, 0, 1.9)) : [1.1, 1.65, 2.1];
    if (s < (n >= 5 ? 2.78 : 3.36)) return mv ? go([0.45, 1.35, 2.7], [3.7, 4.95, 0.76], io(1.85, 2.62)) : WIDE;
    if (s < 3.36) return mv ? go([-0.15, 1.3, 3.7], [-0.25, 1.36, 4.4], pr(s, 2.78, 3.36)) : [-0.2, 1.32, 4.0];
    if (s < 4.26) return mv ? go([4.7, 6.3, 1.25], [5.3, 8.5, 1.32], io(3.36, 4.2)) : [5.0, 7.9, 1.2];
    if (s < 5.18) return mv ? [0.7, 2.0 + 0.42 * h.y, 1.75] : [0.8, 2.35, 1.62];
    if (n >= 5 && s > 5.66 && s < 6.02) return [h.x + 0.14, h.y + 0.86, mv ? zoom(3.9, 4.5, pr(s, 5.66, 6.02)) : 4.2];
    if (s < 6.44) return mv ? [h.x + 1.25, h.y + 0.9, 1.5] : [2.9, 5.6, 1.02];
    if (s <= HIT) return mv ? go([3.0, 8.4, 1.7], [3.5, 8.35, 2.5], pr(s, 6.44, HIT)) : [3.4, 8.5, 1.9];
    if (s < 8.5) return mv ? go([3.9, 8.1, 1.9], [6.4, 4.4, 0.72], E.out(pr(s, HIT, 7.9))) : [6.4, 4.7, 0.74];
    return mv ? go([0.9, 1.2, 3.0], [6.2, 3.7, 0.72], io(8.6, 9.7)) : [1.3, 1.5, 2.2];
  }

  // ---------- 冲击 ----------
  const HITS = [[STEP[0], 0.1, 10.5, 0.5], [STEP[1], 0.18, 7.1, 0.7], [STEP[2], 0.3, 3.8, 1], [SLAM, 0.5, 0.15, 1.3], [HIT, 0.42, null, 0], [LAND, 0.06, 0.6, 0.35], [FALL, 0.6, 12, 2]];
  const GRIT = (() => { let q = 11; const r = () => (q = (q * 16807) % 2147483647) / 2147483647; return Array.from({ length: 46 }, () => ({ v: (r() - 0.5) * 2, u: 0.35 + r(), r: 0.5 + r() })); })();
  const puff = (S, x, tau, k) => { if (tau <= 0 || tau > 1.5 || S.z > 3.2) return; for (const d of GRIT) { const y = k * (4.4 * d.u * tau - 4.6 * tau * tau); if (y > -0.02) S.disc(x + d.v * k * 3.1 * (1 - Math.exp(-2.4 * tau)), Math.max(0.03, y), 0.05 * d.r * Math.sqrt(k), S.ink(0.75), cl(1.25 - tau)); } };

  function scene(S, t, n) {
    const s = story(t, n), fz = frozen(t, n); let [cx, cy, z] = camera(s, n), r = 0;
    S.inv = n === 8 && Math.abs(s - HIT) < 1e-6 && fz >= 0 && t > clock(HIT, n) ? 1 : 0;
    if (n >= 7) for (const [b, a] of HITS) { const u = t - clock(b, n) - (fz >= 0 ? 0 : 0); if (u > 0 && u < 0.9 && !S.inv) { const q = a * Math.pow(1 - u / 0.9, 2.4) / Math.sqrt(z); cx += q * nz(u, 1); cy += q * nz(u, 5); r += 0.018 * a * Math.pow(1 - u / 0.9, 2.4) * nz(u, 9); } }
    S.cam(cx, cy, z, { r }); const g = S.g, G = giantPose(s, n), h = hero(s, n);
    for (let i = -12; i < 24; i++) S.line([[i, -0.12], [i, i % 5 ? -0.24 : -0.42]], 0.03, S.ink(0.4));
    if (n >= 7 && fz === HIT) for (let i = 0; i < 13; i++) { const a = i * 0.483 + 0.2, q = 0.5 + 0.55 * (i % 2), X = h.x + 0.9, Y = h.y + 1.36; S.line([[X + 0.5 * Math.cos(a), Y + 0.5 * Math.sin(a)], [X + (0.5 + q) * Math.cos(a), Y + (0.5 + q) * Math.sin(a)]], 0.06); }   // 画在两个人后面
    g.save(); g.translate(G.heel, 0); g.rotate(-G.a); g.translate(G.X - G.heel, 0); g.scale(-K, K); F.draw(g, G.p, { color: S.ink(), bg: S.bg() }); g.restore();
    if (n >= 7) {
      for (const [b, , x, k] of HITS) if (x !== null) puff(S, x, t - clock(b, n), k); if (s > FALL) puff(S, 15, t - clock(FALL, n) - 0.04, 1.6);
      const u = t - clock(HIT, n) - (n === 8 ? 0.7 : 0.2); if (u > 0 && u < 0.4) S.ring(3.6, 8.45, 0.5 + 9 * E.out(u / 0.4), 0.14 * (1 - u / 0.4), S.ink(0.8));
    }
    g.save(); g.translate(h.x, h.y); S.man(h.p, BLUE); g.restore(); S.inv = 0;
  }

  // ---------- 八遍连起来 ----------
  const CARD = 1.6, TAIL = 0.4, FULL = Array.from({ length: N }, (_, i) => CARD + runtime(i + 1) + TAIL), at0 = (n) => FULL.slice(0, n - 1).reduce((a, b) => a + b, 0);
  function card(S, n, u) {
    S.cam(0, 0, 1, { ground: false }); const k = Math.min(E.out(cl(u / 0.25)), cl((CARD - u) / 0.15)), [a, b] = TAKES[n - 1];
    S.note(L(`第 ${n} 遍`, `Take ${n}`), 800, 372, 40, S.ink(0.6 * k), 'center'); S.note((n > 1 ? '+ ' : '') + L(...a), 800, 474, 92, S.ink(k), 'center'); S.note(L(...b), 800, 552, 36, S.ink(0.72 * k), 'center');
  }
  function film(S, t, take) {
    if (take !== 'all') { scene(S, Math.min(t, runtime(+take) - 0.001), +take); return; }
    let n = 1; while (n < N && t >= at0(n + 1)) n++; const u = t - at0(n);
    if (u < CARD) return card(S, n, u); const v = u - CARD, d = runtime(n); if (v >= d) { S.cam(0, 0, 1, { ground: false }); return; }
    scene(S, v, n); S.note(`${n} / ${N}　${L(...TAKES[n - 1][0])}`, 48, 70, 30, S.ink(0.6));
  }
  window.Takes = { N, TAKES, CARD, runtime, clock, story, film, start: at0, length: (take) => take === 'all' ? at0(N) + FULL[N - 1] : runtime(+take), EV: { STEP, SLAM, LEAP, GRAB, RUN, FLY, HIT, LAND, FALL } };
})();
