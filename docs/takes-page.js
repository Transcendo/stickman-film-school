// 《拍八遍》播放页。有声音时，画面跟着声音的钟走，两边不会跑偏。
// Player for Eight Takes. When sound is on, the picture follows the audio clock.
{
  const $ = (i) => document.getElementById(i), T = window.Takes, { Stage } = window.FilmDemos, cv = $('cv'), S = Stage(cv), L = (zh, en) => tr([zh, en]);
  const LESSON = [null, 'ease', 'antic', 'shot', 'react', 'track', 'hitstop', 'silence'], buf = {};
  let n = 1, t = 0, playing = false, chain = true, sound = true, begun = false, last = 0, ac = null, src = null, t0 = 0;

  const stop = () => { if (src) { src.onended = null; try { src.stop(); } catch {} src = null; } };
  function start() {                                                      // 从 t 开始放声音
    stop(); if (!sound || !playing) return; ac ??= new AudioContext({ sampleRate: TakesSound.SR }); ac.resume();
    if (!buf[n]) { const [l, r] = TakesSound.render(n), b = ac.createBuffer(2, l.length, TakesSound.SR); b.copyToChannel(l, 0); b.copyToChannel(r, 1); buf[n] = b; }
    src = ac.createBufferSource(); src.buffer = buf[n]; src.connect(ac.destination); t0 = ac.currentTime + 0.03 - t; src.start(ac.currentTime + 0.03, Math.min(t, buf[n].duration));
  }
  function draw() { T.film(S, begun ? t : 2.75, n); $('seek').value = t / T.runtime(n) * 1000; }   // 没开始之前，停在巨人站到他面前那一刻当封面
  function words() {
    const [a, b] = T.TAKES[n - 1]; $('n-t').textContent = L(`第 ${n} 遍：`, `Take ${n}: `) + (n > 1 ? L('加上', 'add ') : '') + (n > 1 && LANG === 'en' ? a[1].toLowerCase() : tr(a)); $('n-d').textContent = tr(b); $('n-l').hidden = !LESSON[n - 1]; $('n-l').href = 'index.html#' + LESSON[n - 1];
    $('takes').innerHTML = T.TAKES.map(([x], i) => `<button data-n="${i + 1}" aria-current="${i + 1 === n}"><b>${L(`第 ${i + 1} 遍`, `Take ${i + 1}`)}</b>${i ? '+ ' : ''}${tr(x)}</button>`).join('');
    $('play').textContent = playing ? L('暂停', 'Pause') : L('播放', 'Play'); $('snd').textContent = sound ? L('关声音', 'Sound off') : L('开声音', 'Sound on'); $('big').hidden = begun;
  }
  const play = (p) => { playing = p; if (p) { begun = true; if (t >= T.runtime(n) - 0.02) t = 0; start(); } else stop(); words(); };
  const take = (k) => { n = k; t = 0; history.replaceState(null, '', '#' + k); play(true); draw(); };
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (playing) { const d = T.runtime(n); t = src && ac.state === 'running' ? Math.max(t, ac.currentTime - t0) : t + dt; if (t >= d) { t = d; if (chain && n < T.N) { take(n + 1); } else play(false); } draw(); }
    requestAnimationFrame(frame);
  }
  $('big').onclick = $('play').onclick = () => play(!playing);
  $('takes').onclick = (e) => { const b = e.target.closest('button'); if (b) take(+b.dataset.n); };
  $('chain').onclick = (e) => { chain = !chain; e.currentTarget.setAttribute('aria-pressed', chain); };
  $('snd').onclick = () => { sound = !sound; if (playing) start(); words(); };
  $('seek').oninput = (e) => { begun = true; if (playing) play(false); t = e.target.value / 1000 * T.runtime(n); words(); draw(); };
  document.addEventListener('visibilitychange', () => { if (document.hidden && playing) play(false); });
  new ResizeObserver(() => { S.size(); draw(); }).observe(cv);
  const h = +location.hash.slice(1); if (h >= 1 && h <= T.N) n = h; S.size(); applyLang(); words(); draw(); onLang.push(() => { words(); draw(); });
  requestAnimationFrame((x) => { last = x; frame(x); });
}
