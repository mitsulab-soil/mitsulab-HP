/* © mitsulab. 四つの町をめくる：横へ払う・名を押す・となりの画を押す・← → の鍵。縦のスクロールは止めない */
(() => {
  const RM = matchMedia('(prefers-reduced-motion:reduce)').matches, SP = matchMedia('(max-width:760px)'), net = navigator.connection || {};
  for (const r of document.querySelectorAll('.machi23')) {
    const m = r.querySelector('.ma-r'), L = [...m.children], N = [...r.querySelectorAll('.ma-n button')], [a, b] = r.querySelectorAll('.ma-y'), n = L.length; let i = 0, goal = -1, q = 0, t = 0, hiita = -999;
    const x = k => L[k].offsetLeft + L[k].offsetWidth / 2 - m.clientWidth / 2;
    const show = k => { i = k; L.forEach((e, j) => e.classList.toggle('on', j === k)); N.forEach((e, j) => e.setAttribute('aria-current', j === k ? 'true' : 'false')); if (a) { a.disabled = !k; b.disabled = k === n - 1; } };
    const go = k => { k = Math.max(0, Math.min(n - 1, k)); goal = k; show(k); m.scrollTo({ left: x(k), behavior: RM ? 'instant' : 'smooth' }); clearTimeout(t); t = setTimeout(() => { goal = -1; }, 900); };
    const see = () => { q = 0; const c = m.scrollLeft + m.clientWidth / 2; let k = 0, d = 1e9; L.forEach((e, j) => { const z = Math.abs(e.offsetLeft + e.offsetWidth / 2 - c); if (z < d) { d = z; k = j; } }); if (goal >= 0) { if (k === goal && d < 4) goal = -1; return; } if (k !== i) show(k); };
    if (n > 1) {
      m.addEventListener('scroll', () => { q || (q = requestAnimationFrame(see)); }, { passive: true });
      for (const e of ['touchstart', 'wheel']) m.addEventListener(e, () => { goal = -1; }, { passive: true });
      N.forEach((e, k) => e.addEventListener('click', () => go(k))); a.addEventListener('click', () => go(i - 1)); b.addEventListener('click', () => go(i + 1));
      r.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); go(i + d); } });
      m.addEventListener('click', e => { const k = L.indexOf(e.target.closest('a')); if (performance.now() - hiita < 90) return e.preventDefault(); if (k >= 0 && k !== i && e.detail && !e.metaKey && !e.ctrlKey) { e.preventDefault(); go(k); } });
      m.addEventListener('dragstart', e => e.preventDefault());
      m.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button) return; const x0 = e.clientX, s0 = m.scrollLeft, i0 = i; let on = 0; const M = v => { const d = v.clientX - x0; if (!on && Math.abs(d) < 6) return; on = 1; goal = -1; m.classList.add('hiku'); m.scrollLeft = s0 - d; }, U = v => { removeEventListener('pointermove', M); removeEventListener('pointerup', U); removeEventListener('pointercancel', U); if (!on) return; m.classList.remove('hiku'); hiita = performance.now(); const d = v.clientX - x0; go(i0 + (d < -40 ? 1 : d > 40 ? -1 : 0)); }; addEventListener('pointermove', M); addEventListener('pointerup', U); addEventListener('pointercancel', U); });
      addEventListener('resize', () => m.scrollTo({ left: x(i), behavior: 'instant' })); show(0);
    }
    if (!('IntersectionObserver' in window)) continue;
    new IntersectionObserver((e, o) => { if (e[e.length - 1].isIntersecting) { o.disconnect(); for (const g of r.querySelectorAll('img')) g.loading = 'eager'; } }, { rootMargin: '120% 0px' }).observe(r);   /* めくる前に、となりの画をそろえておく */
    const v = r.querySelector('video'); if (!v) continue;
    if (RM || net.saveData || /2g|3g/.test(net.effectiveType || '')) { v.remove(); continue; }
    v.addEventListener('playing', () => v.classList.add('deta'), { once: true });
    new IntersectionObserver(e => { if (e[e.length - 1].isIntersecting) { if (!v.src) v.src = SP.matches ? v.dataset.sp : v.dataset.pc; const p = v.play(); p && p.catch(() => {}); } else v.pause(); }, { rootMargin: '35% 0px' }).observe(r);
  }
})();
