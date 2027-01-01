// 课程主页：选手法、播放、换语言。 The course page: pick a technique, play it, switch language.
{
  const STAGES = window.LESSONS, all = STAGES.flatMap((s) => s.groups.flatMap((g) => g.items.map((a) => ({ ...a, stage: s })))), by = Object.fromEntries(all.map((a) => [a.id, a]));
  const $ = (i) => document.getElementById(i), { Stage, D } = window.FilmDemos, cv = $('cv'), S = Stage(cv), L = (zh, en) => tr([zh, en]);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let id = 'topic', mode = 'auto', on = false, t = 0, playing = !calm, speed = 1, last = 0, seen = true, ac = null, dg = null, sound = false;

  // ---------- 声音：只有几个手法需要，当场合成 ----------
  const blip = (f0, f1, g0, d) => { const n = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(f0, n); o.frequency.exponentialRampToValueAtTime(f1, n + d * 0.3); g.gain.setValueAtTime(g0, n); g.gain.exponentialRampToValueAtTime(0.001, n + d); o.connect(g).connect(ac.destination); o.start(n); o.stop(n + d + 0.05); };
  const thump = () => blip(130, 36, 0.9, 0.9), tick = () => blip(1500, 1490, 0.16, 0.05), hush = () => { if (dg) dg.gain.setTargetAtTime(0, ac.currentTime, 0.02); };
  function wake() { if (ac) return; ac = new AudioContext(); dg = ac.createGain(); dg.gain.value = 0; const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 420; [98, 147, 196.6].forEach((q) => { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = q; o.connect(f); o.start(); }); f.connect(dg).connect(ac.destination); }

  function draw() {
    const d = D[id]; d.f(S, Math.min(t, d.d), on); $('cap').textContent = on ? L('用了「', 'With: ') + tr(by[id].name) + L('」', '') : L('不用「', 'Without: ') + tr(by[id].name) + L('」', '');
    $('seek').value = Math.min(t, d.d) / d.d * 1000; document.querySelectorAll('.seg button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.m === mode));
  }
  const labels = () => { $('play').textContent = playing ? L('暂停', 'Pause') : L('播放', 'Play'); $('snd').textContent = sound ? L('关声音', 'Sound off') : L('开声音', 'Sound on'); };
  function info() {
    const a = by[id], i = all.findIndex((x) => x.id === id);
    $('i-t').textContent = tr(a.name); const e = document.createElement('span'); e.lang = LANG === 'en' ? 'zh-CN' : 'en'; e.textContent = a.name[LANG === 'en' ? 0 : 1]; $('i-t').append(e);
    for (const k of ['what', 'when', 'miss', 'go', 'say']) $('i-' + k).textContent = tr(a[k]);
    $('i-seebox').hidden = !a.see; $('i-see').textContent = ''; if (a.see) { if (a.link) { const l = document.createElement('a'); l.href = a.link; l.textContent = tr(a.see); $('i-see').append(l); } else $('i-see').textContent = tr(a.see); }
    $('path').querySelectorAll('button').forEach((b) => b.setAttribute('aria-current', b.dataset.s === a.stage.id));
    $('rail').innerHTML = a.stage.groups.map((g) => `<h3>${tr(g.name)}</h3><div>${g.items.map((x) => `<button class="term" data-t="${x.id}" aria-current="${x.id === id}">${tr(x.name)}</button>`).join('')}</div>`).join('');
    $('snd').hidden = !D[id].snd; $('prev').disabled = i === 0; $('next').disabled = i === all.length - 1; $('prev').style.opacity = i ? 1 : 0.35; $('next').style.opacity = i < all.length - 1 ? 1 : 0.35; labels();
  }
  function page() {
    $('path').innerHTML = STAGES.map((s, i) => `<button data-s="${s.id}"><b>${i + 1} ${tr(s.name)}</b><span>${tr(s.ask)}</span></button>`).join('');
    $('fix').innerHTML = window.FEELINGS.map(([s, k]) => `<div><span>${tr(s)}</span>${k.map((i) => `<button data-t="${i}">${tr(by[i].name)}</button>`).join('')}</div>`).join('');
    $('brief').textContent = L('一句话故事：他想要____，但____挡住他，最后他用____赢了。\n观众看完会记住：\n对手是谁，第几秒出现：\n最想要的那一个镜头：\n参考片和时间点：\n绝对不要：', 'The story in one line: they want ____, but ____ is in the way, and in the end they win with ____.\nWhat the viewer will remember:\nWho the opponent is, and the second they appear:\nThe one shot I want most:\nReference film and timestamp:\nAbsolutely not:');
    info(); draw();
  }
  function pick(n) { if (!by[n]) return; id = n; hush(); if (mode === 'auto') on = calm; t = calm ? D[id].k : 0; info(); draw(); }
  const go = (n, top) => { history.replaceState(null, '', '#' + n); pick(n); if (top) scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); else if (innerWidth <= 1000) cv.scrollIntoView({ block: 'start' }); };
  function play(p) { playing = p; labels(); if (!p) hush(); }
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (playing && seen) {
      const d = D[id], p = t; t += dt * speed;
      if (sound && speed === 1 && d.snd) { d.snd(on).forEach(([s, k]) => { if (p < s && t >= s) (k === 'thump' ? thump : tick)(); }); if (d.env) dg.gain.setTargetAtTime(t < d.d ? Math.min(0.45, d.env(t, on)) * 0.22 : 0, ac.currentTime, 0.03); }
      if (t > d.d + 0.5) { t = 0; if (mode === 'auto') on = !on; } draw();
    }
    requestAnimationFrame(frame);
  }
  $('path').onclick = (e) => { const b = e.target.closest('button'); if (b) go(STAGES.find((s) => s.id === b.dataset.s).groups[0].items[0].id); };
  $('rail').onclick = (e) => { const b = e.target.closest('.term'); if (b) go(b.dataset.t); };
  $('fix').onclick = (e) => { const n = e.target.dataset.t; if (n) { go(n, true); play(!calm); } };
  const hop = (k) => { const i = all.findIndex((x) => x.id === id) + k; if (all[i]) go(all[i].id); }; $('prev').onclick = () => hop(-1); $('next').onclick = () => hop(1);
  document.querySelector('.seg').onclick = (e) => { const m = e.target.dataset.m; if (!m) return; mode = m; on = m === 'on'; t = 0; play(true); draw(); };
  $('play').onclick = () => play(!playing);
  $('slow').onclick = (e) => { speed = speed === 1 ? 0.25 : 1; hush(); e.currentTarget.setAttribute('aria-pressed', speed !== 1); };
  const step = (k) => { play(false); t = Math.max(0, Math.min(D[id].d, t + k / 24)); draw(); }; $('back').onclick = () => step(-1); $('fwd').onclick = () => step(1);
  $('seek').oninput = (e) => { play(false); t = e.target.value / 1000 * D[id].d; draw(); };
  $('snd').onclick = (e) => { sound = !sound; e.currentTarget.setAttribute('aria-pressed', sound); if (sound) { wake(); ac.resume(); t = 0; play(true); } else hush(); labels(); };
  const copy = async (b, s) => { let m; try { await navigator.clipboard.writeText(s); m = L('已复制', 'Copied'); } catch { m = L('没复制上，请手动选中', 'Could not copy. Please select it'); } b.textContent = m; setTimeout(() => { b.textContent = tr([b.dataset.zh, b.dataset.en]); }, 1600); };
  $('copysay').onclick = (e) => copy(e.currentTarget, $('i-say').textContent); $('copybrief').onclick = (e) => copy(e.currentTarget, $('brief').textContent);

  new ResizeObserver(() => { S.size(); draw(); }).observe(cv); new IntersectionObserver((e) => { seen = e[0].isIntersecting; if (!seen) hush(); }).observe(cv);
  S.size(); applyLang(); const h = location.hash.slice(1); if (by[h]) id = h; if (calm) { on = true; t = D[id].k; } page(); play(playing); onLang.push(page);
  addEventListener('hashchange', () => pick(location.hash.slice(1))); requestAnimationFrame((n) => { last = n; frame(n); });
}
