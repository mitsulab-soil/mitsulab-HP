/* © mitsulab. 町の画：近づいたら先に読み、動く画は見えているあいだだけ動かす */
(() => {
  const RM = matchMedia('(prefers-reduced-motion:reduce)').matches, SP = matchMedia('(max-width:760px)'), net = navigator.connection || {};
  for (const r of document.querySelectorAll('.machi23,.machi24')) {
    if (!('IntersectionObserver' in window)) continue;
    new IntersectionObserver((e, o) => { if (e[e.length - 1].isIntersecting) { o.disconnect(); for (const g of r.querySelectorAll('img')) g.loading = 'eager'; } }, { rootMargin: '120% 0px' }).observe(r);
    const v = r.querySelector('video[data-pc]'); if (!v) continue;
    if (RM || net.saveData || /2g|3g/.test(net.effectiveType || '')) { v.remove(); continue; }
    v.addEventListener('playing', () => v.classList.add('deta'), { once: true });
    new IntersectionObserver(e => { if (e[e.length - 1].isIntersecting) { if (!v.src) v.src = SP.matches ? v.dataset.sp : v.dataset.pc; const p = v.play(); p && p.catch(() => {}); } else v.pause(); }, { rootMargin: '35% 0px' }).observe(r);
  }
})();
