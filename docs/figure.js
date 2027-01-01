// The blue figure. One line weight, one colour, no face: everything he feels is in the silhouette.
// Units are metres. Angles are degrees in world space: 0 = straight down for limbs / straight up for spine and head,
// positive = towards +x (right). Because they are world angles, facing left is just negative numbers.
(function () {
  const D = Math.PI / 180;
  const BODY = { thigh: 0.40, shin: 0.40, torso: 0.47, shoulder: 0.42, upper: 0.31, fore: 0.31, head: 0.215, line: 0.088 };
  const KEYS = ['px', 'py', 'lean', 'bend', 'head', 'aF', 'eF', 'aB', 'eB', 'fFx', 'fFy', 'fBx', 'fBy', 'kF', 'kB'];
  // Drag: the body leads, head and hands arrive late. This is most of what makes a move feel weighted.
  const LAG = { head: 0.035, aF: 0.02, eF: 0.05, aB: 0.03, eB: 0.06, bend: 0.02 };

  function ik(sx, sy, tx, ty, l1, l2, sign) {          // -> [angle of first bone, relative flex]
    let dx = tx - sx, dy = ty - sy, d = Math.hypot(dx, dy);
    const m = l1 + l2 - 1e-4; if (d > m) { dx *= m / d; dy *= m / d; d = m; }
    d = Math.max(d, Math.abs(l1 - l2) + 1e-4);
    const base = Math.atan2(dx, -dy), a = Math.acos((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d));
    const b = Math.PI - Math.acos((l1 * l1 + l2 * l2 - d * d) / (2 * l1 * l2));
    return [(base - sign * a) / D, sign * b / D];
  }
  const shoulderOf = (p) => [p.px + BODY.shoulder * Math.sin(p.lean * D) + p.bend * 0.25 * Math.cos(p.lean * D), p.py + BODY.shoulder * Math.cos(p.lean * D) - p.bend * 0.25 * Math.sin(p.lean * D)];

  // A pose may give arms as angles [a, e] or as a hand target {x, y, s}; s = which way the elbow points (+1 forward flex).
  function pose(o) {
    const p = { px: 0, py: 0.78, lean: 0, bend: 0, head: 0, kF: 1, kB: 1, fFx: 0.1, fFy: 0, fBx: -0.1, fBy: 0, aF: 8, eF: 10, aB: -8, eB: 10 };
    for (const k of KEYS) if (typeof o[k] === 'number') p[k] = o[k];
    if (o.fF) [p.fFx, p.fFy] = o.fF; if (o.fB) [p.fBx, p.fBy] = o.fB;
    const [sx, sy] = shoulderOf(p);
    for (const [h, a, e] of [['F', 'aF', 'eF'], ['B', 'aB', 'eB']]) {
      const v = o['h' + h]; if (!v) continue;
      if (Array.isArray(v)) { p[a] = v[0]; p[e] = v[1]; } else { const r = ik(sx, sy, v.x, v.y, BODY.upper, BODY.fore, v.s ?? 1); p[a] = r[0] + (v.turn || 0) * 360; p[e] = r[1]; }
    }
    return p;
  }
  const E = {
    io: (x) => x * x * x * (x * (6 * x - 15) + 10), out: (x) => 1 - Math.pow(1 - x, 3), out5: (x) => 1 - Math.pow(1 - x, 5), in: (x) => x * x * x, in2: (x) => x * x, lin: (x) => x,
    back: (x) => 1 + 2.4 * Math.pow(x - 1, 3) + 1.4 * Math.pow(x - 1, 2),
    spring: (x) => 1 - Math.exp(-6.5 * x) * Math.cos(11 * x) * (1 - x),
  };
  // track = [[start, duration, pose, ease], ...]: each key pulls the body from wherever it is towards the new pose.
  function sample(track, t, lag = 1) {
    const p = {};
    for (const k of KEYS) {
      const tk = t - (LAG[k] || 0) * lag; let lo = 0, hi = track.length; while (hi - lo > 1) { const m = (lo + hi) >> 1; track[m][0] < tk ? lo = m : hi = m; }      // last key that has begun
      let i = lo; while (i > 0 && track[i][0] + track[i][1] > tk) i--;                                                                                    // back to one that has fully arrived
      let v = track[i][2][k]; for (i++; i <= lo; i++) { const [s, d, q, e] = track[i]; v += (q[k] - v) * (E[e || 'io'])(Math.min(1, (tk - s) / d)); }
      p[k] = v;
    }
    return p;
  }
  function joints(p) {
    const s = Math.sin(p.lean * D), c = Math.cos(p.lean * D);
    const neck = [p.px + BODY.torso * s, p.py + BODY.torso * c], [sx, sy] = shoulderOf(p);
    const mid = [p.px + BODY.torso * 0.5 * s + p.bend * c, p.py + BODY.torso * 0.5 * c - p.bend * s];
    const head = [neck[0] + BODY.head * Math.sin(p.head * D), neck[1] + BODY.head * Math.cos(p.head * D)];
    const arm = (a, e) => { const ex = sx + BODY.upper * Math.sin(a * D), ey = sy - BODY.upper * Math.cos(a * D); return [[sx, sy], [ex, ey], [ex + BODY.fore * Math.sin((a + e) * D), ey - BODY.fore * Math.cos((a + e) * D)]]; };
    const leg = (fx, fy, k) => {
      const knee = (sign) => { const [a] = ik(p.px, p.py, fx, fy, BODY.thigh, BODY.shin, -sign); return [p.px + BODY.thigh * Math.sin(a * D), p.py - BODY.thigh * Math.cos(a * D)]; };
      const a = knee(1), b = knee(-1), w = (k + 1) / 2, kn = [b[0] + (a[0] - b[0]) * w, b[1] + (a[1] - b[1]) * w];
      const d = Math.hypot(fx - p.px, fy - p.py), m = BODY.thigh + BODY.shin, q = d > m ? m / d : 1;
      return [[p.px, p.py], kn, [p.px + (fx - p.px) * q, p.py + (fy - p.py) * q]];
    };
    return { neck, mid, head, armF: arm(p.aF, p.eF), armB: arm(p.aB, p.eB), legF: leg(p.fFx, p.fFy, p.kF), legB: leg(p.fBx, p.fBy, p.kB), pelvis: [p.px, p.py] };
  }
  // Limbs are drawn as one soft stroke: the joint is a tight curve, not a corner, so he reads as drawn rather than assembled.
  function limb(g, [a, b, c]) {
    const r = 0.34, p = [b[0] + (a[0] - b[0]) * r, b[1] + (a[1] - b[1]) * r], q = [b[0] + (c[0] - b[0]) * r, b[1] + (c[1] - b[1]) * r];
    g.beginPath(); g.moveTo(...a); g.lineTo(...p); g.quadraticCurveTo(...b, ...q); g.lineTo(...c); g.stroke();
  }
  function draw(g, p, { color, bg = '#000', line = BODY.line }) {
    const j = joints(p);
    g.strokeStyle = color; g.lineWidth = line; g.lineCap = 'round'; g.lineJoin = 'round';
    const raised = Math.cos(p.aF * D) < 0;                 // an arm swung overhead passes behind the head, so the face stays open
    limb(g, j.armB); limb(g, j.legB); limb(g, j.legF); if (raised) limb(g, j.armF);
    g.beginPath(); g.moveTo(...j.pelvis); g.quadraticCurveTo(...j.mid, ...j.neck); g.stroke();
    g.beginPath(); g.arc(j.head[0], j.head[1], BODY.head - line / 2, 0, 7); g.fillStyle = bg; g.fill(); g.stroke();
    if (!raised) limb(g, j.armF);
    return j;
  }
  window.Figure = { BODY, KEYS, pose, sample, joints, draw, ease: E };
})();
