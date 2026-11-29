/* Galeria — filtros com fade/scale e lightbox em <dialog> */
(() => {
  const grid = document.querySelector('[data-gl-grid]');
  if (!grid) return;
  const items = [...grid.querySelectorAll('.gl-item')];
  const filters = [...document.querySelectorAll('.gl-filter')];
  const status = document.querySelector('[data-gl-status]');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const labels = { todas: 'todas as fotos', casarao: 'Casarão', quartos: 'Quartos', piscina: 'Piscina', cafe: 'Café e restaurante', detalhes: 'Detalhes' };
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
    let resolve; const done0 = new Promise(r => { resolve = r; });
    const paint = () => {
      stageImg.src = src.currentSrc || src.src;
      stageImg.alt = src.alt;
      cap.textContent = src.alt;
      count.textContent = `${idx + 1} / ${list.length}`;
      const done = () => { stageImg.classList.add('is-in'); resolve(); };
      stageImg.decode ? stageImg.decode().then(done, done) : (stageImg.onload = done);
    };
    if (first || reduce) { paint(); } else { stageImg.classList.remove('is-in'); setTimeout(paint, 160); }
    [1, -1].forEach(d => { const n = list[(idx + d + list.length) % list.length].querySelector('img'); new Image().src = n.currentSrc || n.src; });
    return done0;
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
  // arrastar com o dedo: a foto acompanha o toque; solta por distância ou velocidade
  const stage = dlg.querySelector('.gl-lb-stage');
  const EASE = 'cubic-bezier(0.23,1,0.32,1)';
  let g = null, dragged = false;
  const bg = a => { dlg.style.background = a >= 1 ? '' : `rgba(6,32,46,${a})`; };
  const settle = (dur = 380) => {
    stageImg.classList.remove('is-drag');
    stageImg.style.transition = `transform ${dur}ms ${EASE}, opacity ${dur}ms ${EASE}`;
    stageImg.style.transform = ''; stageImg.style.opacity = ''; bg(1);
  };
  stage.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' || !e.isPrimary || g) return;
    g = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, axis: '', dx: 0, dy: 0, pts: [[e.timeStamp, e.clientX, e.clientY]] };
  });
  stage.addEventListener('pointermove', e => {
    if (!g || e.pointerId !== g.id) return;
    g.dx = e.clientX - g.x; g.dy = e.clientY - g.y;
    g.pts.push([e.timeStamp, e.clientX, e.clientY]); if (g.pts.length > 6) g.pts.shift();
    if (!g.axis) {
      if (Math.hypot(g.dx, g.dy) < 8) return;
      g.axis = Math.abs(g.dx) > Math.abs(g.dy) ? 'x' : 'y';
      try { stage.setPointerCapture(g.id); } catch (_) {}
      stageImg.classList.add('is-drag'); stageImg.style.transition = 'none';
    }
    dragged = true;
    if (g.axis === 'x') {
      stageImg.style.transform = `translate3d(${g.dx}px,0,0)`;
      stageImg.style.opacity = String(1 - Math.min(Math.abs(g.dx) / (innerWidth * 1.2), .5));
    } else {
      const dy = g.dy > 0 ? g.dy : g.dy * .25; // para cima: resistência
      const p = Math.min(Math.max(dy, 0) / (innerHeight * .5), 1);
      stageImg.style.transform = `translate3d(0,${dy}px,0) scale(${1 - p * .12})`;
      bg(1 - p * .85);
    }
  });
  const velocity = () => {
    const a = g.pts[0], z = g.pts[g.pts.length - 1], dt = Math.max(z[0] - a[0], 1);
    return { vx: (z[1] - a[1]) / dt, vy: (z[2] - a[2]) / dt }; // px/ms
  };
  const release = e => {
    if (!g || e.pointerId !== g.id) return;
    const m = g; g = null;
    setTimeout(() => { dragged = false; }, 0);
    if (!m.axis) return;
    m.pts.push([e.timeStamp, e.clientX, e.clientY]); g = m; const { vx, vy } = velocity(); g = null;
    if (m.axis === 'x') {
      const go = Math.abs(m.dx) > innerWidth * .28 || (Math.abs(vx) > .45 && Math.abs(m.dx) > 24);
      if (!go) return settle();
      const dir = m.dx < 0 ? 1 : -1;
      stageImg.style.transition = `transform 220ms ${EASE}, opacity 220ms ${EASE}`;
      stageImg.style.transform = `translate3d(${-dir * innerWidth}px,0,0)`; stageImg.style.opacity = '0';
      setTimeout(() => {
        stageImg.style.transition = 'none';
        stageImg.style.transform = `translate3d(${dir * innerWidth * .5}px,0,0)`;
        show(idx + dir, true).then(() => requestAnimationFrame(() => { void stageImg.offsetWidth; settle(420); }));
      }, 200);
    } else {
      const go = m.dy > innerHeight * .18 || (vy > .5 && m.dy > 24);
      if (!go) return settle();
      stageImg.style.transition = `transform 260ms ${EASE}, opacity 260ms ${EASE}`;
      stageImg.style.transform = `translate3d(0,${innerHeight}px,0) scale(.8)`; stageImg.style.opacity = '0';
      dlg.style.transition = 'background-color 260ms'; bg(0);
      close();
    }
  };
  stage.addEventListener('pointerup', release);
  stage.addEventListener('pointercancel', e => { if (g && e.pointerId === g.id) { g = null; settle(); } });
  stage.addEventListener('click', e => { if (dragged) { e.stopPropagation(); e.preventDefault(); } }, true);
  dlg.addEventListener('close', () => { dlg.style.background = ''; dlg.style.transition = ''; stageImg.style.transition = ''; stageImg.style.transform = ''; stageImg.style.opacity = ''; stageImg.classList.remove('is-drag'); });

  LX.onReady((gsap, ScrollTrigger, lenis) => {
    lenisRef = lenis;
    if (!gsap) return;
    ScrollTrigger.batch('.gl-item', { start: 'top 94%', once: true,
      onEnter: b => gsap.fromTo(b, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 1.1, stagger: 0.07, ease: 'expo.out', clearProps: 'opacity,transform' }) });
  });
})();
