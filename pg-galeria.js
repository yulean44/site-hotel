/* Galeria — filtros com fade/scale e lightbox em <dialog> */
(() => {
  const grid = document.querySelector('[data-gl-grid]');
  if (!grid) return;
  const items = [...grid.querySelectorAll('.gl-item')];
  const filters = [...document.querySelectorAll('.gl-filter')];
  const status = document.querySelector('[data-gl-status]');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const labels = { todas: 'todas as fotos', casarao: 'Casarão', quartos: 'Quartos', piscina: 'Piscina', cafe: 'Café', detalhes: 'Detalhes' };
  let current = 'todas', timer = 0;

  /* ---------- filtros ---------- */
  const apply = key => {
    if (key === current) return;
    current = key;
    filters.forEach(b => { const on = b.dataset.filter === key; b.classList.toggle('is-active', on); b.setAttribute('aria-pressed', String(on)); });
    clearTimeout(timer);
    const match = it => key === 'todas' || it.dataset.cat === key;
    const swap = () => {
      let n = 0;
      items.forEach(it => {
        it.classList.remove('is-out');
        if (match(it)) { it.hidden = false; it.classList.add('is-pre'); n++; } else it.hidden = true;
      });
      void grid.offsetWidth;
      let k = 0;
      items.forEach(it => {
        if (it.hidden) return;
        const d = Math.min(k++, 14) * 30;
        it.style.transitionDelay = reduce ? '0ms' : d + 'ms';
        it.classList.remove('is-pre');
      });
      setTimeout(() => items.forEach(it => { it.style.transitionDelay = ''; }), 900);
      if (status) status.textContent = `Mostrando ${n} fotos: ${labels[key]}.`;
      window.dispatchEvent(new Event('resize'));
      if (window.ScrollTrigger) ScrollTrigger.refresh();
    };
    if (reduce) { swap(); return; }
    items.forEach(it => { if (!it.hidden && !match(it)) it.classList.add('is-out'); });
    timer = setTimeout(swap, 280);
  };
  filters.forEach(b => b.addEventListener('click', () => apply(b.dataset.filter)));

  /* ---------- lightbox ---------- */
  const dlg = document.querySelector('.gl-lb');
  const stageImg = dlg.querySelector('.gl-lb-stage img');
  const cap = dlg.querySelector('[data-lb-cap]');
  const count = dlg.querySelector('[data-lb-count]');
  let list = [], idx = 0, lenisRef = null;
  const visible = () => items.filter(it => !it.hidden && !it.classList.contains('is-out'));
  const show = (i, first) => {
    idx = (i + list.length) % list.length;
    const src = list[idx].querySelector('img');
    const paint = () => {
      stageImg.src = src.currentSrc || src.src;
      stageImg.alt = src.alt;
      cap.textContent = src.alt;
      count.textContent = `${idx + 1} / ${list.length}`;
      const done = () => stageImg.classList.add('is-in');
      stageImg.decode ? stageImg.decode().then(done, done) : (stageImg.onload = done);
    };
    if (first || reduce) { paint(); } else { stageImg.classList.remove('is-in'); setTimeout(paint, 160); }
    [1, -1].forEach(d => { const n = list[(idx + d + list.length) % list.length].querySelector('img'); new Image().src = n.src; });
  };
  const open = it => {
    list = visible(); idx = list.indexOf(it);
    stageImg.classList.remove('is-in');
    dlg.showModal();
    document.body.style.overflow = 'hidden';
    lenisRef && lenisRef.stop();
    requestAnimationFrame(() => dlg.classList.add('is-open'));
    show(idx, true);
  };
  const close = () => {
    dlg.classList.remove('is-open');
    setTimeout(() => dlg.open && dlg.close(), reduce ? 0 : 280);
  };
  dlg.addEventListener('close', () => { document.body.style.overflow = ''; lenisRef && lenisRef.start(); dlg.classList.remove('is-open'); });
  dlg.addEventListener('cancel', e => { e.preventDefault(); close(); });
  grid.addEventListener('click', e => { const b = e.target.closest('.gl-btn'); if (b) open(b.closest('.gl-item')); });
  dlg.querySelector('[data-lb-close]').addEventListener('click', close);
  dlg.querySelector('[data-lb-prev]').addEventListener('click', () => show(idx - 1));
  dlg.querySelector('[data-lb-next]').addEventListener('click', () => show(idx + 1));
  dlg.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); show(idx - 1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); show(idx + 1); }
  });
  // clique fora da foto fecha
  dlg.querySelector('.gl-lb-stage').addEventListener('click', e => { if (e.target === e.currentTarget) close(); });
  // deslizar
  let sx = 0, sy = 0, tracking = false;
  const stage = dlg.querySelector('.gl-lb-stage');
  stage.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') return; sx = e.clientX; sy = e.clientY; tracking = true; });
  stage.addEventListener('pointerup', e => {
    if (!tracking) return; tracking = false;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) show(idx + (dx < 0 ? 1 : -1));
  });
  stage.addEventListener('pointercancel', () => { tracking = false; });

  LX.onReady((gsap, ScrollTrigger, lenis) => {
    lenisRef = lenis;
    if (!gsap) return;
    ScrollTrigger.batch('.gl-item', { start: 'top 94%', once: true,
      onEnter: b => gsap.fromTo(b, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 1.1, stagger: 0.07, ease: 'expo.out', clearProps: 'opacity,transform' }) });
  });
})();
