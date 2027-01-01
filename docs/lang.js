// 语言：网址里的 ?lang= 优先，其次是上次选的，最后看浏览器。 Language: ?lang= first, then the last choice, then the browser.
(function () {
  const q = new URLSearchParams(location.search).get('lang'); let kept = null; try { kept = localStorage.getItem('lang'); } catch {}
  window.LANG = [q, kept].find((x) => x === 'zh' || x === 'en') || (/^zh/i.test(navigator.language || 'zh') ? 'zh' : 'en');
  window.tr = (p) => p[window.LANG === 'en' ? 1 : 0];
  // 页面上写两份字：<span data-zh="…" data-en="…">
  window.applyLang = () => {
    document.documentElement.lang = window.LANG === 'en' ? 'en' : 'zh-CN'; document.querySelectorAll('[data-zh]').forEach((e) => { e.textContent = e.dataset[window.LANG]; });
    document.querySelectorAll('[data-zh-label]').forEach((e) => e.setAttribute('aria-label', window.LANG === 'en' ? e.dataset.enLabel : e.dataset.zhLabel)); const t = document.querySelector('title'); if (t.dataset.zh) document.title = t.dataset[window.LANG];
  };
  window.onLang = []; window.setLang = (l) => { window.LANG = l; try { localStorage.setItem('lang', l); } catch {} applyLang(); window.onLang.forEach((f) => f()); };
  addEventListener('DOMContentLoaded', () => { applyLang(); const b = document.getElementById('lang'); if (b) b.onclick = () => setLang(window.LANG === 'en' ? 'zh' : 'en'); });
})();
