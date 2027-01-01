// 只给 tools/render.mjs 用：把任意一个演示或《拍八遍》的任意时刻画出来。 Used by tools/render.mjs only.
(function () {
  const W = +(new URLSearchParams(location.search).get('w') || 1920), cv = document.getElementById('c'), { Stage, D } = window.FilmDemos, T = window.Takes;
  cv.style.width = W / devicePixelRatio + 'px'; const S = Stage(cv); S.size();
  const on = (q) => String(q.on ?? '1') !== '0', len = (q) => q.demo ? D[q.demo].d : T.length(q.take || 'all');
  const paint = (q, t) => { S.g = cv.getContext('2d'); q.demo ? D[q.demo].f(S, t, on(q)) : T.film(S, t, q.take || 'all'); };
  const png = (c, type = 'image/png', k) => c.toDataURL(type, k).split(',')[1];
  function grid(cells, cols, w = cv.width, h = cv.height) {
    const C = document.createElement('canvas'); C.width = cols * w; C.height = Math.ceil(cells.length / cols) * h; const g = C.getContext('2d'); g.fillStyle = '#555'; g.fillRect(0, 0, C.width, C.height); g.font = '13px monospace';
    cells.forEach(([q, t, s], i) => { const x = i % cols * w, y = Math.floor(i / cols) * h; if (!q) return; paint(q, t); g.drawImage(cv, x, y, w - 2, h - 2); g.fillStyle = '#ff0'; g.fillText(s, x + 5, y + 14); }); return png(C);
  }
  const PAIRS = [['cover', 1.2, 1.15, 3.9], ['pull', 0.9, 1.1, 3.6], ['react', 0.6, 1.25, 3.7], ['hitstop', 0.35, 0.8, 2.6]], pairCanvas = document.createElement('canvas');   // 手法、从第几秒、速度、多长
  window.CAP = {
    length: len,
    frame: (q, t) => { paint(q, t); return png(cv, 'image/jpeg', 0.96); },
    still: (q) => { paint(q, +q.t); return png(cv); },
    sheet: (q) => { const n = +(q.n || 12), a = +(q.from || 0), b = +(q.to || len(q)); return grid(Array.from({ length: n }, (_, i) => { const t = a + (b - a) * i / (n - 1); return [q, t, t.toFixed(2)]; }), +(q.cols || 6)); },
    sheets: (q) => { const ids = q.only ? q.only.split(',') : Object.keys(D), out = [], n = 6; for (let i = 0; i < ids.length; i += 8) out.push(grid(ids.slice(i, i + 8).flatMap((d) => String(q.on || '1').split(',').flatMap((m) => Array.from({ length: n }, (_, k) => { const t = D[d].d * (k + 0.5) / n; return [{ demo: d, on: m }, t, `${d} ${m === '0' ? 'without' : 'with'} ${t.toFixed(1)}`]; }))), n)); return out; },
    // README 用图：左右对照的动图，和同一瞬间的八遍 / README art: side-by-side pairs, and one instant in all eight takes
    pair: (t) => {
      let i = 0; while (i < PAIRS.length - 1 && t >= PAIRS[i][3]) { t -= PAIRS[i][3]; i++; } const [id, from, rate] = PAIRS[i], w = cv.width, h = cv.height, gap = 8, top = 56, C = pairCanvas, g = C.getContext('2d'); C.width = w * 2 + gap; C.height = h + top; g.fillStyle = '#000'; g.fillRect(0, 0, C.width, C.height);
      const a = window.LESSONS.flatMap((s) => s.groups.flatMap((q) => q.items)).find((x) => x.id === id); window.LANG = 'zh';
      [0, 1].forEach((on) => { paint({ demo: id, on }, from + t * rate); g.drawImage(cv, on * (w + gap), top); g.strokeStyle = '#3a3a3e'; g.lineWidth = 2; g.strokeRect(on * (w + gap) + 1, top + 1, w - 2, h - 2); g.textAlign = 'right'; g.fillStyle = on ? '#fff' : '#8a8a90'; g.font = '600 24px "PingFang SC",sans-serif'; g.fillText(on ? '用了 with' : '不用 without', on * (w + gap) + w - 6, 36); });
      g.textAlign = 'left'; g.fillStyle = '#fff'; g.font = '700 28px "PingFang SC",sans-serif'; g.fillText(a.name[0] + '  ' + a.name[1], 4, 38); return png(C, 'image/png');
    },
    pairLength: () => PAIRS.reduce((a, p) => a + p[3], 0),
    eight: (q) => {
      const w = cv.width, h = cv.height, C = document.createElement('canvas'), g = C.getContext('2d'), gap = 10, top = 46, en = window.LANG === 'en'; C.width = w * 4 + gap * 3; C.height = (h + top) * 2 + 14; g.fillStyle = '#000'; g.fillRect(0, 0, C.width, C.height);
      for (let n = 1; n <= 8; n++) { const x = (n - 1) % 4 * (w + gap), y = (n > 4) * (h + top + 14); paint({ take: n }, T.clock(+q.s, n) + (n === 8 ? 0.3 : n === 7 ? 0.1 : 0)); g.drawImage(cv, x, y + top); g.strokeStyle = '#3a3a3e'; g.lineWidth = 2; g.strokeRect(x + 1, y + top + 1, w - 2, h - 2); g.fillStyle = '#fff'; g.font = '600 26px "Avenir Next","PingFang SC",sans-serif'; g.fillText(`${n}  ${n > 1 ? '+ ' : ''}${T.TAKES[n - 1][0][en ? 1 : 0]}`, x + 2, y + 32); } return png(C);
    },
    social: () => {
      const C = document.createElement('canvas'), g = C.getContext('2d'); C.width = 1280; C.height = 640; paint({ take: 8 }, T.clock(6.9, 8) + 0.3); g.fillStyle = '#fff'; g.fillRect(0, 0, 1280, 640); g.drawImage(cv, 290, 60, 1120, 630); g.fillStyle = '#000';
      g.font = '800 76px "PingFang SC",sans-serif'; g.fillText('火柴人导演课', 56, 128); g.font = '700 38px "Avenir Next",sans-serif'; g.fillText('Stickman Film School', 60, 186); g.font = '500 26px "PingFang SC",sans-serif'; g.fillText('44 个手法，', 60, 250); g.fillText('每个演两遍', 60, 288); return png(C);
    },
    // 每个演示、两种语言、两遍，各取 16 个时刻：不能报错，不能整段都是空画面
    check: () => {
      const bad = [], keep = window.LANG; for (const lang of ['zh', 'en']) for (const id of Object.keys(D)) for (const m of [false, true]) { window.LANG = lang; let lit = 0;
        try { for (let i = 0; i < 16; i++) { S.g = cv.getContext('2d'); D[id].f(S, D[id].d * i / 15, m); if (!(i % 3)) { const p = S.g.getImageData(0, 0, cv.width, cv.height).data; for (let k = 0; k < p.length; k += 44) if (p[k] + p[k + 1] + p[k + 2] > 300) { lit++; break; } } } } catch (e) { bad.push(`${id} ${lang} ${m}: ${e.message}`); } if (lit < 3) bad.push(`${id} ${lang} ${m ? 'with' : 'without'}: blank`); }
      if (T) for (let n = 1; n <= T.N; n++) try { for (let i = 0; i <= 40; i++) T.film(S, T.length(n) * i / 40, n); } catch (e) { bad.push(`take ${n}: ${e.message}`); }
      window.LANG = keep; return bad;
    },
    summary: () => `${Object.keys(D).length} techniques x 2 passes x 2 languages, ${T ? T.N : 0} takes: ok`,
    sound: (q) => { if (q.demo || !window.TakesSound) return ''; const u = new Uint8Array(window.TakesSound.wav(q.take || 'all')); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); },
  };
  window.READY = true;
})();
