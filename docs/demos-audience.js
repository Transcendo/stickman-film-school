// 自媒体这一半：火柴人演的是观众。海报立在路边，他要么走过去，要么停下来。
// The audience half: here the stickman plays the viewer. A cover is a billboard by the road; he walks past it, or he stops.
(function () {
  const F = window.Figure, E = F.ease, { D, kit } = window.FilmDemos;
  const { L, cl, pr, mix, zoom, at, walk, blend, breathe, dust, ticks, tag, nz, fall, swarm, LIFT, UP } = kit;
  const FONT = '"Avenir Next","PingFang SC","Noto Sans SC","Microsoft YaHei","Segoe UI",sans-serif';

  // ---------- 路边的海报 ----------
  const BX = -1.1, BY = 2.95, BW = 6.0, BH = 3.375, CX = BX + BW / 2, CY = BY + BH / 2;
  function words(S, s, x, y, size, c, { w = 700, max = 99 } = {}) {       // 太宽就整体缩小，中英文都放得下
    const g = S.g; g.save(); g.font = `${w} 100px ${FONT}`; const k = Math.min(size / 100, max / g.measureText(s).width);
    g.translate(x, y); g.scale(k, -k); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(s, 0, 4); g.restore();
  }
  function small(S, pose, x, y, k) { const g = S.g; g.save(); g.translate(x, y); g.scale(k, k); S.man(pose); g.restore(); }
  function billboard(S, inside, title, hit) {
    const g = S.g; S.line([[CX - 1.9, BY], [CX - 1.9, 0]], 0.07, S.ink(0.4)); S.line([[CX + 1.9, BY], [CX + 1.9, 0]], 0.07, S.ink(0.4));
    g.save(); g.beginPath(); g.rect(BX, BY, BW, BH); g.fillStyle = '#131316'; g.fill(); g.clip(); inside(); g.restore();
    S.line([[BX, BY], [BX + BW, BY], [BX + BW, BY + BH], [BX, BY + BH]], 0.05, S.ink(hit > 0 ? 1 : 0.55), true);
    if (title) words(S, title, CX, BY - 0.42, 0.42, S.ink(0.9), { w: 600, max: BW });
    if (hit > 0) {                                                          // 点进来了
      const k = E.back(cl(hit)); S.disc(CX, CY, 0.62 * k, '#fff'); g.save(); g.translate(CX + 0.05 * k, CY); g.scale(k, k); g.fillStyle = '#000'; g.beginPath(); g.moveTo(-0.2, 0.28); g.lineTo(-0.2, -0.28); g.lineTo(0.28, 0); g.closePath(); g.fill(); g.restore();
    }
  }
  // 观众：不感兴趣就一路走过；感兴趣就放慢、回头、伸手
  function viewer(S, t, on) {
    const v = 2.35, x0 = -6.9, ts = 2.35;
    if (!on) { S.man(walk(x0 + t * v)); return 0; }
    const xs = x0 + ts * v, LOOK = at(xs + 0.25, { lean: -6, head: -26, fF: [0.22, 0], fB: [-0.16, 0] }), BACK = at(xs - 0.15, { lean: -8, head: -30, fF: [0.16, 0], fB: [-0.24, 0] }), TAP = at(xs + 0.1, { lean: 4, head: -20, hF: { x: 0.3, y: 1.78, s: 1 }, fF: [0.2, 0], fB: [-0.2, 0] });
    const p = t < ts ? walk(x0 + t * v) : blend(walk(xs), F.sample([[0, 0.01, LOOK], [0.75, 0.5, BACK], [1.7, 0.4, TAP]], t - ts), E.io(pr(t, ts, ts + 0.35)));
    S.man(t < ts ? p : breathe(p, t)); return pr(t, ts + 2.05, ts + 2.4);
  }
  const road = (S) => { S.cam(0.2, 2.95, 1.08); ticks(S, 0); };
  const hero = (S) => { S.text('Fe', CX + 0.15, BY + 2.25, 2.5, S.ink(), { w: 700 }); small(S, at(0, { ...LIFT, py: 0.6, hF: { x: 0.34, y: 1.5 }, hB: { x: -0.34, y: 1.5, s: -1 } }), CX, BY + 0.06, 0.82); };
  const mess = (S) => {
    [['Fe', -2.3, 2.7, 0.9], ['O', -1.1, 2.9, 0.6], ['H', 0.2, 2.75, 0.7], ['Na', 1.5, 2.85, 0.8], ['Cl', 2.5, 2.5, 0.7], ['C', -2.5, 1.5, 0.7], ['U', 2.45, 1.2, 0.9], ['N', 0.9, 1.9, 0.6]].forEach(([s, x, y, z], i) => S.text(s, CX + x, BY + y, z, S.ink(0.8), { r: (i % 3 - 1) * 0.2 }));
    small(S, at(0, UP), CX - 1.5, BY + 0.3, 0.62); small(S, at(0, { hF: [80, 20], hB: [-60, 20] }), CX + 1.3, BY + 0.3, 0.62);
    words(S, L('必看！3 分钟全讲完', 'MUST SEE! All in 3 min'), CX - 0.1, BY + 1.55, 0.5, '#fff', { max: 3.3 }); S.line([[CX - 0.6, BY + 0.6], [CX + 0.5, BY + 0.9]], 0.08, S.ink(0.9)); S.line([[CX + 0.25, BY + 1.05], [CX + 0.5, BY + 0.9], [CX + 0.3, BY + 0.68]], 0.08, S.ink(0.9));
    words(S, L('化学反应 元素 原子 分子', 'atoms / elements / reactions'), CX, BY + 0.26, 0.26, S.ink(0.7), { max: 5.4 });
  };
  D.topic = { d: 5.9, k: 4.9, f(S, t, on) {
    road(S); const q = on ? L(['汤咸了，', '还能救吗？'], ['Soup too salty.', 'Can you save it?']) : L(['氯化钠的', '溶解度曲线'], ['Solubility curve', 'of sodium chloride']);
    billboard(S, () => q.forEach((s, i) => words(S, s, CX, CY + 0.55 - i * 1.1, 0.92, '#fff', { max: BW - 0.7 })), '', on ? pr(t, 4.4, 4.75) : 0); viewer(S, t, on);
    if (t > 3) tag(S, on ? L('这说的是我', 'That is about me') : L('关我什么事', 'Nothing to do with me'));
  } };
  D.cover = { d: 5.9, k: 4.9, f(S, t, on) {
    road(S); billboard(S, () => (on ? hero : mess)(S), L('他一个人，扛得住吗？', 'Can he hold it alone?'), on ? pr(t, 4.4, 4.75) : 0); viewer(S, t, on);
    if (t > 3) tag(S, on ? L('一眼就懂', 'One glance is enough') : L('不知道先看哪', 'Where do I even look?'));
  } };
  D.title = { d: 5.9, k: 4.9, f(S, t, on) {
    road(S); billboard(S, () => hero(S), on ? L('两吨的铁，他凭什么扛得住？', 'Two tons of iron. How is he still standing?') : L('铁元素介绍（第三讲）', 'Introduction to Iron, Part 3'), on ? pr(t, 4.4, 4.75) : 0); viewer(S, t, on);
    if (t > 3) tag(S, on ? L('想知道答案', 'Now I need to know') : L('像一节课的目录', 'Reads like a syllabus'));
  } };

  // ---------- 结尾 ----------
  D.ending = { d: 7.2, k: 5.1, snd: (on) => (on ? [0.9, 4.3] : [0.9]).map((b) => [b, 'thump']), f(S, t, on) {
    const tl = 0.9, u = t - tl, tr = u > 0 ? Math.pow(cl(1 - u / 0.6), 2) : 0, cut = 5.3;
    if (on && t > cut) { S.cam(0, 2, 1, { ground: false }); tag(S, L('停在这里', 'Stop right here')); return; }
    const look = on ? E.io(pr(t, 4.3, 4.9)) : 0, z = on ? zoom(1.5, 0.92, E.io(pr(t, 4.1, 5.2))) : 1.5, t2 = t - 4.3, tr2 = on && t2 > 0 ? Math.pow(cl(1 - t2 / 0.7), 2) : 0;
    S.cam(mix(1.4, 3.4, on ? E.io(pr(t, 4.1, 5.2)) : 0) + 0.2 * (tr + tr2) * nz(t, 0), mix(2.1, 3.9, on ? E.io(pr(t, 4.1, 5.2)) : 0) + 0.2 * (tr + tr2) * nz(t, 4), z); ticks(S, 1);
    const a = mix(0, -Math.PI / 2, E.in2(pr(t, 0.2, tl))); S.g.save(); S.g.translate(3.75, 0.05); S.g.rotate(a); S.text('Fe', -1.4, 0.98, 2.7, S.ink(), { w: 700 }); S.g.restore(); dust(S, 4.2, u); dust(S, 5.6, u * 0.9);
    if (on && t2 > 0) { S.text('U', 10.2, 4.0, 11, S.ink(), { w: 700 }); dust(S, 7.4, t2, 1); dust(S, 10, t2 * 0.9, 1); }
    const A = at(0, { lean: 10, head: 14, hF: { x: 0.5, y: 1.2 }, fB: [-0.3, 0] }), REST = at(0, { lean: 2, head: 8 }), TURN = at(0, { lean: -14, head: -30, py: 0.72, hF: { x: 0.42, y: 1.36 }, hB: [-60, 30], fF: [0.28, 0], fB: [-0.3, 0] });
    const wave = { ...at(0, { lean: -2, head: -4 }), aF: 150 + 22 * Math.sin(t * 9), eF: 14 };
    S.man(breathe(on ? F.sample([[0, 0.01, A], [1.5, 0.7, REST], [4.42, 0.18, TURN, 'out']], t) : blend(F.sample([[0, 0.01, A], [1.5, 0.7, REST]], t), wave, E.io(pr(t, 2.4, 2.8))), t));
    if (!on) { [L('感谢观看', 'Thanks for watching'), L('记得点赞、投币、收藏、关注', 'Please like, share and subscribe'), L('我们下期再见，拜拜', 'See you next time, bye')].forEach((s, i) => { const k = E.io(pr(t, 2.3 + i * 1.3, 2.8 + i * 1.3)); if (k > 0) S.note(s, 800, 110 + i * 62, 42, S.ink(0.85 * k), 'center'); }); if (t > 3.4) tag(S, L('观众已经走了', 'They have already left')); }
  } };

  // ---------- 复盘：留存曲线就是一条路 ----------
  const X0 = -6.2, X1 = 6.2, HILL = (x) => { const q = (x - X0) / (X1 - X0); return 0.5 + 3.5 * (1 - 0.1 * q - 0.44 / (1 + Math.exp(-(q - 0.46) * 70)) - 0.14 * q * q); };
  D.review = { d: 7, k: 5.4, f(S, t, on) {
    S.cam(0, 2.75, 1.1, { ground: false });
    if (!on) {
      const k = E.back(pr(t, 0.4, 0.8)); words(S, '397', 1.4, 3.1, 2.9 * k + 0.001, '#fff'); words(S, L('播放', 'views'), 1.4, 1.35, 0.5, S.ink(0.6)); S.line([[-7, 0], [7, 0]], 0.03, S.ink(0.35));
      S.man(breathe(F.sample([[0, 0.01, at(-3.2, UP)], [1.5, 0.6, at(-3.2, { lean: 6, head: 30, hF: { x: 0.3, y: 1.5, s: 1 } })], [3.6, 0.8, at(-3.2, { py: 0.7, lean: 26, head: 46, hF: [0, 6], hB: [-8, 6] })]], t), t)); if (t > 2.2) tag(S, L('只看播放量，不知道改哪', 'A view count never says what to fix')); return;
    }
    const pts = Array.from({ length: 100 }, (_, i) => { const x = X0 + (X1 - X0) * i / 99; return [x, HILL(x)]; }), g = S.g;
    g.fillStyle = '#1b1b1f'; g.beginPath(); g.moveTo(X0, 0); pts.forEach((p) => g.lineTo(...p)); g.lineTo(X1, 0); g.fill(); S.line(pts, 0.06, S.ink()); S.line([[X0, 5], [X0, 0], [X1, 0]], 0.03, S.ink(0.45));
    S.note(L('还剩多少人', 'Still watching'), 130, 110, 30, S.ink(0.6)); S.note(L('时间', 'Time'), 1480, 868, 30, S.ink(0.6), 'right');
    const edge = -0.85, low = 0.2, tf = 2.7, v = 2.05, x = t < tf ? edge - (tf - t) * v : edge; let p, y;
    if (t < tf) { y = HILL(x); p = walk(x); } else if (t < tf + 0.5) { const k = (t - tf) / 0.5, X = mix(edge, low, E.out(k)); y = mix(HILL(edge), HILL(low), k * k) + 0.3 * Math.sin(k * 3.14); p = at(X, { lean: -16, head: -10, hF: [130, 20], hB: [-130, 20], fF: [0.2, 0.06], fB: [-0.16, 0.16] }); }
    else { y = HILL(low); p = F.sample([[0, 0.01, at(low, { py: 0.46, lean: 40, head: 20, hF: { x: 0.5, y: 0.5 }, hB: [-60, 20] })], [0.3, 0.5, at(low, { lean: 4, head: 0 })], [1.0, 0.5, at(low, { lean: -6, head: -14, hF: [-150, -10], hB: [-20, 10] })]], t - tf - 0.5); p = breathe(p, t); }
    g.save(); g.translate(0, y); S.man(p); g.restore();
    const f = E.back(pr(t, 4.5, 4.9)); if (f > 0) { const b = HILL(edge + 0.25); S.line([[-0.35, b - 0.5], [-0.35, b - 0.5 + 2.6 * f]], 0.05, S.ink()); if (t > 4.8) { g.fillStyle = kit.BLUE; g.beginPath(); g.moveTo(-0.35, b + 2.1); g.lineTo(0.75, b + 1.78); g.lineTo(-0.35, b + 1.46); g.fill(); } }
    if (t > 4.9) tag(S, L('人在这一秒走的，先改这里', 'They left at this second. Fix this first')); S.note(L('示意曲线，不是真实数据', 'Sketch, not real data'), 130, 868, 24, S.ink(0.4));
  } };
})();
