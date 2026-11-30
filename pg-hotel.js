/* O Hotel: linha do tempo (linha dourada com scrub, textos e fotos em sequência, parallax leve)
   Funciona igual no computador e no celular; só mudam distâncias e gatilhos. */
LX.onReady((gsap, ScrollTrigger) => {
  if (!gsap) return;
  const tl = document.querySelector('.ho-timeline');
  const fill = document.querySelector('.ho-line-fill');
  const steps = gsap.utils.toArray('.ho-step');
  const mm = gsap.matchMedia();

  mm.add({ wide: '(min-width: 901px)', narrow: '(max-width: 900px)' }, ctx => {
    const wide = ctx.conditions.wide;
    const mark = wide ? 'top 60%' : 'top 68%';

    if (tl && fill) {
      gsap.fromTo(fill, { scaleY: 0 }, { scaleY: 1, ease: 'none',
        scrollTrigger: { trigger: tl, start: wide ? 'top 60%' : 'top 70%', end: wide ? 'bottom 60%' : 'bottom 70%', scrub: wide ? 0.6 : 0.4 } });
    }

    steps.forEach((step, i) => {
      const dot = step.querySelector('.ho-dot');
      const text = step.querySelector('.ho-step-text');
      const fig = step.querySelector('.ho-step-fig');
      const img = fig.querySelector('img');
      ScrollTrigger.create({ trigger: step, start: mark, end: wide ? 'bottom 60%' : 'bottom 68%',
        onToggle: self => dot && dot.classList.toggle('is-on', self.isActive || self.progress === 1) });

      // texto, depois foto, sempre nessa ordem
      const t = gsap.timeline({ scrollTrigger: { trigger: step, start: wide ? 'top 74%' : 'top 82%', once: true } });
      t.from(text, wide ? { x: i % 2 ? 56 : -56, opacity: 0, duration: 1.3 } : { y: 36, opacity: 0, duration: 1.1 }, 0);
      t.to(fig, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'expo.inOut' }, 0.18);
      t.to(img, { scale: 1, duration: 1.8, ease: 'expo.out' }, 0.28);

      // parallax leve da foto dentro da moldura
      gsap.fromTo(img, { yPercent: -6 }, { yPercent: 6, ease: 'none',
        scrollTrigger: { trigger: step, start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
    });
  });

  // a foto da moldura começa um pouco ampliada (o clip-path abre e o zoom assenta)
  gsap.set('.ho-step-fig img', { scale: 1.18 });
});

/* Reforma: antes e depois (abas + alternância no celular) */
(() => {
  const stage = document.querySelector('[data-rf-stage]'); if (!stage) return;
  const tabs = [...document.querySelectorAll('[data-rf]')];
  const imgA = stage.querySelector('[data-rf-img="antes"]'), imgD = stage.querySelector('[data-rf-img="depois"]');
  const toggle = stage.querySelector('[data-rf-toggle]');
  const names = Object.fromEntries(tabs.map(t => [t.dataset.rf, t.textContent]));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // pré-carrega as fotos só quando a seção se aproxima da tela (evita 18 downloads na abertura)
  // e libera o carregamento das duas fotos atuais (a "depois" fica recortada no celular e o lazy não a carregava)
  let warmed = false;
  const warm = () => {
    if (warmed) return; warmed = true;
    imgA.loading = imgD.loading = 'eager';
    tabs.forEach(t => ['antes', 'depois'].forEach(f => { const i = new Image(); i.src = `assets/images/reforma/${t.dataset.rf}-${f}.webp`; }));
  };
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { warm(); io.disconnect(); } }, { rootMargin: '900px 0px' });
    io.observe(stage);
  } else warm();
  const show = k => {
    tabs.forEach(t => { const on = t.dataset.rf === k; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; });
    stage.setAttribute('aria-labelledby', `rf-tab-${k}`);
    const apply = () => {
      imgA.src = `assets/images/reforma/${k}-antes.webp`; imgA.alt = `${names[k]} antes da reforma`;
      imgD.src = `assets/images/reforma/${k}-depois.webp`; imgD.alt = `${names[k]} depois da reforma`;
      stage.classList.remove('show-after'); toggle.setAttribute('aria-pressed', 'false'); toggle.firstElementChild.textContent = 'Ver depois';
      requestAnimationFrame(() => stage.classList.remove('is-swapping'));
    };
    if (reduce) return apply();
    stage.classList.add('is-swapping'); setTimeout(apply, 420);
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => { if (t.getAttribute('aria-selected') !== 'true') show(t.dataset.rf); t.scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduce ? 'auto' : 'smooth' }); });
    t.addEventListener('keydown', e => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return;
      e.preventDefault(); const n = tabs[(i + d + tabs.length) % tabs.length]; n.focus(); n.click();
    });
  });
  toggle.addEventListener('click', () => {
    const on = !stage.classList.contains('show-after');
    stage.classList.toggle('show-after', on); toggle.setAttribute('aria-pressed', on);
    toggle.firstElementChild.textContent = on ? 'Ver antes' : 'Ver depois';
  });
  // arrastar para o lado no celular também alterna antes/depois
  let x0 = null;
  stage.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
  stage.addEventListener('touchend', e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 40) { const want = dx < 0; if (want !== stage.classList.contains('show-after')) toggle.click(); } }, { passive: true });
})();

/* Number Ticker (Magic UI, em JS puro): os números do texto contam de 0 ao valor ao entrar na tela, uma vez (~1,2 s, ease-out).
   Marcação: <span class="tk" data-tk="20">20</span> (romano: data-roman, ex. XIX). Sem JS ou com movimento reduzido: o texto fica como está. */
window.LX.onReady(() => {
  if (window.LX.reduce || !('IntersectionObserver' in window)) return;
  const ROM = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
  const roman = n => { let s = ''; ROM.forEach(([v, r]) => { while (n >= v) { s += r; n -= v; } }); return s; };
  const items = [...document.querySelectorAll('.tk[data-tk]')].filter(el => el.isConnected);
  if (!items.length) return;
  const io = new IntersectionObserver(entries => entries.forEach(en => {
    if (!en.isIntersecting) return;
    io.unobserve(en.target);
    const el = en.target, end = +el.dataset.tk, rom = el.hasAttribute('data-roman'), final = el.dataset.final, t0 = performance.now(), D = 1200;
    const show = n => { el.textContent = rom ? roman(Math.max(n, 1)) : String(n); };
    const step = now => {
      const p = Math.min((now - t0) / D, 1), e = 1 - Math.pow(1 - p, 4);
      if (p < 1) { show(Math.round(end * e)); requestAnimationFrame(step); } else el.textContent = final;
    };
    requestAnimationFrame(step);
  }), { threshold: 0.6 });
  items.forEach(el => {
    el.style.minWidth = el.getBoundingClientRect().width + 'px'; // trava a largura final: sem pulo de layout
    el.classList.add('is-tk');
    el.dataset.final = el.textContent;
    el.setAttribute('aria-label', el.textContent); // leitor de tela lê o valor final, não o intermediário
    el.textContent = el.hasAttribute('data-roman') ? 'I' : '0';
    io.observe(el);
  });
});
