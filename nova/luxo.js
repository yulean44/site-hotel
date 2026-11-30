/* Vila Nova do Príncipe — motor de movimento "Cinema" (2026-11)
   GSAP 3 + ScrollTrigger + SplitText + Lenis (arquivos locais em assets/vendor).
   Atributos que as páginas usam:
     data-split            título que entra linha a linha (máscara)
     data-fade             bloco que sobe e aparece
     data-reveal           mídia revelada de baixo para cima (clip-path)
     data-parallax         mídia com leve parallax ao rolar (img interna 118% de altura)
     data-stagger          os filhos diretos entram em sequência
     data-menu-img="url"   foto que aparece seguindo o cursor no menu
   Páginas podem registrar efeitos próprios em window.LX.onReady(fn(gsap, ScrollTrigger, lenis)). */
(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const hasGsap = typeof window.gsap !== 'undefined';
  const ready = [];
  window.LX = { onReady: fn => ready.push(fn), reduce, fine };

  if (!reduce && hasGsap) root.classList.add('lx-motion');
  // iPhone/iPad (inclui iPadOS que se diz Mac): ativa as variantes de efeito que não dependem de mix-blend/hover
  const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (ios) root.classList.add('lx-ios');

  /* ---------- Cortina entre páginas ---------- */
  /* Com View Transitions entre documentos (Chrome/Edge 126+, Safari 18.2+) a cortina é desligada; senão ela é o plano B. */
  const hasVT = 'onpageswap' in window && !reduce;
  if ('onpageswap' in window) root.classList.add('lx-vt');
  const curtain = hasVT ? null : document.querySelector('.lx-curtain');
  const revealPage = () => curtain && curtain.classList.add('is-out');
  window.addEventListener('pageshow', e => { if (e.persisted && curtain) { curtain.classList.remove('is-in'); curtain.classList.add('is-out'); } });
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a || !curtain || reduce) return;
    const url = new URL(a.href, location.href);
    const internal = url.origin === location.origin && url.pathname.endsWith('.html') && url.pathname !== location.pathname;
    if (!internal || a.target === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    curtain.classList.remove('is-out');
    curtain.classList.add('is-in-start');
    void curtain.offsetWidth;
    curtain.classList.remove('is-in-start');
    curtain.classList.add('is-in');
    setTimeout(() => { location.href = url.href; }, 560);
  });

  /* ---------- Morph da foto clicada para o topo da próxima página ---------- */
  const HERO_KEY = 'lx-hero-target';
  let clickedImg = null;
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href]');
    clickedImg = a ? (a.querySelector('img') || (e.target.tagName === 'IMG' ? e.target : null)) : null;
    if (clickedImg) clickedImg.__lxHref = a.href;
  }, true);
  const heroImg = () => document.querySelector('.lx-page-hero-media img') || document.querySelector('main img, img');
  if (hasVT) {
    window.addEventListener('pageswap', e => {
      if (!e.viewTransition || !e.activation || !e.activation.entry) return;
      const img = clickedImg; clickedImg = null;
      if (!img || !img.isConnected) { sessionStorage.removeItem(HERO_KEY); return; }
      const dest = new URL(e.activation.entry.url);
      const target = new URL(img.__lxHref || '', location.href);
      if (dest.pathname !== target.pathname || dest.pathname === location.pathname) { sessionStorage.removeItem(HERO_KEY); return; }
      img.style.viewTransitionName = 'hero-img';
      sessionStorage.setItem(HERO_KEY, dest.pathname);
      e.viewTransition.finished.finally(() => { img.style.viewTransitionName = ''; });
    });
    window.addEventListener('pagereveal', e => {
      const want = sessionStorage.getItem(HERO_KEY);
      sessionStorage.removeItem(HERO_KEY);
      if (!e.viewTransition || !want || want !== location.pathname) return;
      const img = document.querySelector('.lx-page-hero-media img');
      if (!img) return;
      img.style.viewTransitionName = 'hero-img';
      e.viewTransition.finished.finally(() => { img.style.viewTransitionName = ''; });
    });
  }

  /* ---------- PWA: service worker (só https ou localhost; caminho relativo ao luxo.js) ---------- */
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    const me = document.currentScript || document.querySelector('script[src*="luxo"]');
    const swUrl = new URL('sw.js', me ? me.src : location.href).href;
    window.addEventListener('load', () => {
      navigator.serviceWorker.register(swUrl).then(() => navigator.serviceWorker.ready).then(() => {
        // aquece o cache das páginas do menu (NetworkFirst) para funcionarem offline
        const idle = window.requestIdleCallback || (f => setTimeout(f, 2500));
        idle(() => {
          const hrefs = new Set([...document.querySelectorAll('.lx-menu a[href$=".html"]')].map(a => a.href));
          hrefs.forEach(h => fetch(h).catch(() => {}));
        });
      }).catch(() => {});
    });
  }

  /* ---------- Menu em tela cheia ---------- */
  const menu = document.querySelector('.lx-menu');
  const openBtn = document.querySelector('[data-menu-open]');
  const closeBtn = document.querySelector('[data-menu-close]');
  let lastFocus = null, lenis = null;
  const setMenu = open => {
    if (!menu) return;
    menu.classList.toggle('is-open', open);
    menu.setAttribute('aria-hidden', String(!open));
    openBtn && openBtn.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
    if (lenis) open ? lenis.stop() : lenis.start();
    if (open) { lastFocus = document.activeElement; setTimeout(() => menu.querySelector('a, button')?.focus(), 400); }
    else lastFocus?.focus();
  };
  openBtn && openBtn.addEventListener('click', () => setMenu(true));
  closeBtn && closeBtn.addEventListener('click', () => setMenu(false));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu?.classList.contains('is-open')) setMenu(false); });

  // celular: miniatura fixa ao lado de cada item (gerada a partir do mesmo data-menu-img)
  if (menu) menu.querySelectorAll('[data-menu-img]').forEach(a => {
    if (a.querySelector('.lx-menu-thumb')) return;
    const t = document.createElement('span'); t.className = 'lx-menu-thumb'; t.setAttribute('aria-hidden', 'true');
    t.innerHTML = `<img src="${a.dataset.menuImg}" alt="" loading="lazy" decoding="async" />`;
    a.prepend(t);
  });

  /* ---------- Efeitos Spell: Pop Button, Signature, Perspective Book ---------- */
  // assinatura também no rodapé de todas as páginas
  document.querySelectorAll('.lx-footer-cta h2').forEach(h => {
    if (h.parentElement.querySelector('.lx-signature')) return;
    h.insertAdjacentHTML('afterend', '<svg class="lx-signature" viewBox="0 0 320 48" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" d="M6 30 C46 8, 86 44, 134 26 S 206 8, 238 26"/><path fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" d="M238 26 C254 36, 274 36, 286 24 C296 14, 286 6, 276 14 C266 24, 290 40, 314 30"/><path fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" d="M70 38 C110 46, 160 46, 196 38"/></svg>');
  });
  if ('IntersectionObserver' in window) {
    // livro do cardápio abre sozinho no celular quando aparece
    if (!fine) {
      const bio = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('is-touch-open', e.isIntersecting)), { threshold: 0.55 });
      document.querySelectorAll('.lx-book').forEach(b => bio.observe(b));
    }
  }
  /* ---------- Traços que se desenham ao vivo (assinatura, fachada, ornamentos) ----------
     Mede o comprimento real de cada linha (o atalho pathLength falha no Safari/iPhone)
     e anima o traço como uma caneta, com Web Animations (fluido a 60/120 Hz). */
  const drawSvgs = [...document.querySelectorAll('.lx-signature, .lx-draw')];
  const prepDraw = svg => {
    const paths = [...svg.querySelectorAll('path')].filter(p => !p.classList.contains('ix-sunarc-h'));
    paths.forEach(p => { const L = Math.ceil(p.getTotalLength()) + 2; p.dataset.len = L; p.style.strokeDasharray = `${L} ${L}`; p.style.strokeDashoffset = reduce ? 0 : L; });
    svg.classList.add('is-ready');
    return paths;
  };
  const playDraw = svg => {
    if (svg.dataset.drawn) return; svg.dataset.drawn = '1';
    const paths = prepDraw(svg); if (reduce) return;
    const total = paths.reduce((s, p) => s + +p.dataset.len, 0) || 1;
    const time = Math.min(3600, Math.max(2200, total * 4)); // velocidade constante da "caneta"
    let t0 = 0;
    paths.forEach(p => {
      const d = Math.max(380, time * (+p.dataset.len / total));
      const anim = p.animate([{ strokeDashoffset: +p.dataset.len }, { strokeDashoffset: 0 }], { duration: d, delay: t0, easing: 'cubic-bezier(0.65,0,0.35,1)', fill: 'forwards' });
      anim.onfinish = () => { p.style.strokeDashoffset = 0; };
      t0 += d * 0.72; // o próximo traço começa antes do anterior terminar, como mão contínua
    });
  };
  if (drawSvgs.length) {
    drawSvgs.forEach(prepDraw);
    if ('IntersectionObserver' in window && !reduce) {
      const dio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting || e.boundingClientRect.bottom < 0) { playDraw(e.target); dio.unobserve(e.target); } }), { threshold: 0.6, rootMargin: "0px 0px -12% 0px" });
      drawSvgs.forEach(s => dio.observe(s));
    } else drawSvgs.forEach(s => { s.dataset.drawn = '1'; s.querySelectorAll('path').forEach(p => p.style.strokeDashoffset = 0); });
  }

  // Pop Button: brilho segue o mouse; no toque, onda a partir do dedo
  document.addEventListener('pointermove', e => {
    const b = e.target.closest && e.target.closest('.lx-btn'); if (!b || e.pointerType !== 'mouse') return;
    const r = b.getBoundingClientRect(); b.style.setProperty('--mx', `${e.clientX - r.left}px`); b.style.setProperty('--my', `${e.clientY - r.top}px`);
  }, { passive: true });
  document.addEventListener('pointerdown', e => {
    const b = e.target.closest && e.target.closest('.lx-btn'); if (!b || reduce) return;
    const r = b.getBoundingClientRect(), s = document.createElement('span');
    s.className = 'lx-ripple'; s.style.left = `${e.clientX - r.left}px`; s.style.top = `${e.clientY - r.top}px`;
    b.appendChild(s); setTimeout(() => s.remove(), 850);
  }, { passive: true });
  // Pop Button no toque: o botão "afunda" (0.96) enquanto o dedo está sobre ele e solta com mola (1.03 → 1), via Web Animations
  if (!reduce && !fine) {
    let held = null;
    document.addEventListener('pointerdown', e => {
      const b = e.target.closest && e.target.closest('.lx-btn'); if (!b || e.pointerType === 'mouse' || !b.animate) return;
      if (held) held.a.cancel();
      held = { b, a: b.animate([{ transform: 'scale(1)' }, { transform: 'scale(.95)' }], { duration: 120, easing: 'ease-out', fill: 'forwards' }) };
    }, { passive: true });
    const release = () => {
      if (!held) return; const { b, a } = held; held = null; a.cancel();
      b.animate([{ transform: 'scale(.95)' }, { transform: 'scale(1.045)', offset: 0.42 }, { transform: 'scale(.99)', offset: 0.72 }, { transform: 'scale(1)' }], { duration: 560, easing: 'cubic-bezier(.34,1.4,.64,1)' });
    };
    document.addEventListener('pointerup', release, { passive: true });
    document.addEventListener('pointercancel', release, { passive: true });
    // brilho que varre o botão quando ele entra na tela (no computador o brilho segue o cursor)
    if ('IntersectionObserver' in window) {
      const sio = new IntersectionObserver(es => es.forEach(e => {
        const el = e.target;
        if (e.isIntersecting) { if (el.__sheenT) return; el.classList.remove('is-sheen'); void el.offsetWidth; el.classList.add('is-sheen'); el.__sheenT = setTimeout(() => el.classList.remove('is-sheen'), 1300); }
        else { clearTimeout(el.__sheenT); el.__sheenT = 0; el.classList.remove('is-sheen'); }
      }), { threshold: 0.9 });
      document.querySelectorAll('.lx-btn').forEach(b => sio.observe(b));
    }
  }

  // botão do WhatsApp some quando o rodapé (que já tem o botão de reserva) entra na tela
  const waBtn = document.querySelector('.lx-wa'), foot = document.querySelector('.lx-footer');
  if (waBtn && foot && 'IntersectionObserver' in window) new IntersectionObserver(([e]) => waBtn.classList.toggle('is-off', e.isIntersecting), { threshold: 0.05 }).observe(foot);

  /* ---------- Cabeçalho: sólido ao rolar, some ao descer, volta ao subir ---------- */
  const header = document.querySelector('.lx-header');
  const wa = document.querySelector('.lx-wa');
  let lastY = scrollY;
  const onScroll = () => {
    const y = scrollY;
    if (header) {
      header.classList.toggle('is-solid', y > innerHeight * 0.6);
      header.classList.toggle('is-hidden', y > lastY && y > innerHeight && !menu?.classList.contains('is-open'));
    }
    wa && wa.classList.toggle('is-on', y > innerHeight * 0.5);
    lastY = y;
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Sem GSAP ou com movimento reduzido: só mostra ---------- */
  const start = () => {
    revealPage();
    if (reduce || !hasGsap) { ready.forEach(fn => { try { fn(null, null, null); } catch (e) { console.error(e); } }); return; }

    const { gsap } = window;
    gsap.registerPlugin(ScrollTrigger, SplitText);
    // celular: evita recálculo quando a barra do Safari aparece/some (causa pulos)
    ScrollTrigger.config({ ignoreMobileResize: true });
    gsap.defaults({ ease: 'expo.out', duration: 1.2 });

    // Lenis em todos os aparelhos: no celular usa syncTouch, que dá ao dedo a mesma inércia suave do computador
    // e mantém as seções fixadas (pins) estáveis no iPhone, sem pulos da barra do Safari.
    if (window.Lenis) {
      lenis = new Lenis(fine
        ? { lerp: 0.085, wheelMultiplier: 0.9 }
        : { lerp: 0.1, syncTouch: true, syncTouchLerp: 0.085, touchInertiaExponent: 1.6, touchMultiplier: 1 });
      lenis.on('scroll', ScrollTrigger.update);
      window.LX.lenis = lenis;
      // gavetas, modais e menus internos rolam por conta própria
      document.querySelectorAll('.lx-menu, dialog, [data-sheet], [data-sheet-panel], .ix-guest-pop, [role="dialog"]').forEach(el => el.setAttribute('data-lenis-prevent', ''));
      // quando algum componente trava a página (overflow hidden ou <dialog> aberto), a Lenis para junto
      const syncLock = () => {
        const locked = document.body.style.overflow === 'hidden' || document.documentElement.style.overflow === 'hidden' || !!document.querySelector('dialog[open]');
        locked ? lenis.stop() : lenis.start();
      };
      new MutationObserver(syncLock).observe(document.body, { attributes: true, attributeFilter: ['style', 'class'] });
      document.querySelectorAll('dialog').forEach(d => new MutationObserver(syncLock).observe(d, { attributes: true, attributeFilter: ['open'] }));
      new MutationObserver(syncLock).observe(document.documentElement, { attributes: true, attributeFilter: ['style'] });
      gsap.ticker.add(t => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
      document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
        const t = document.querySelector(a.getAttribute('href'));
        if (t) { e.preventDefault(); lenis.scrollTo(t, { offset: -40, duration: 1.4 }); }
      }));
    }

    // títulos linha a linha
    document.querySelectorAll('[data-split]').forEach(el => {
      SplitText.create(el, {
        type: 'lines', mask: 'lines', linesClass: 'lx-line', autoSplit: true,
        onSplit(self) {
          el.classList.add('is-split');
          const inHero = el.closest('[data-hero]');
          return gsap.from(self.lines, {
            yPercent: 110, duration: 1.3, stagger: 0.09, ease: 'expo.out',
            delay: inHero ? 0.55 : 0,
            scrollTrigger: inHero ? null : { trigger: el, start: 'top 86%', once: true }
          });
        }
      });
    });

    // blocos que sobem
    gsap.utils.toArray('[data-fade]').forEach(el => {
      gsap.to(el, { opacity: 1, y: 0, duration: 1.1, ease: 'expo.out', delay: el.closest('[data-hero]') ? 0.9 : 0,
        scrollTrigger: el.closest('[data-hero]') ? null : { trigger: el, start: 'top 90%', once: true } });
    });

    // grupos em sequência
    gsap.utils.toArray('[data-stagger]').forEach(group => {
      gsap.from(group.children, { opacity: 0, y: 30, duration: 1, stagger: { each: 0.07, from: 'start' }, ease: 'expo.out',
        scrollTrigger: { trigger: group, start: 'top 85%', once: true } });
    });

    // mídias reveladas
    const mm = gsap.matchMedia();
    mm.add('(min-width: 761px)', () => {
      gsap.utils.toArray('[data-reveal]').forEach(el => {
        const img = el.querySelector('img, video');
        const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
        tl.to(el, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'expo.inOut' });
        if (img) tl.to(img, { scale: 1, duration: 1.8, ease: 'expo.out' }, 0.1);
      });
    });
    // celular: a foto entra menor (moldura recortada + zoom 0.82) e AMPLIA com a rolagem até ocupar a largura inteira.
    // Escala máxima 1 (nunca amplia além do tamanho real: nitidez em telas 3x). Só clip-path e transform.
    mm.add('(max-width: 760px)', () => {
      const from = 'inset(9% 14% 9% 14% round 14px)', to = 'inset(0% 0% 0% 0% round 0px)';
      gsap.utils.toArray('[data-reveal]').forEach(el => {
        const img = el.querySelector('img, video');
        const r = el.getBoundingClientRect();
        if (scrollY < 40 && r.top < innerHeight * 0.7) { // já está na primeira tela: abre sozinha, devagar
          gsap.fromTo(el, { clipPath: from }, { clipPath: to, duration: 2, ease: 'expo.out', delay: 0.3 });
          if (img) gsap.fromTo(img, { scale: 0.82 }, { scale: 1, duration: 2.4, ease: 'expo.out', delay: 0.3 });
          return;
        }
        const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: el, start: 'top 94%', end: 'top 36%', scrub: 0.5, invalidateOnRefresh: true } });
        tl.fromTo(el, { clipPath: from }, { clipPath: to }, 0);
        if (img) tl.fromTo(img, { scale: 0.82 }, { scale: 1 }, 0);
      });
    });

    // parallax suave
    gsap.utils.toArray('[data-parallax]').forEach(el => {
      const img = el.querySelector('img, video');
      if (!img) return;
      gsap.fromTo(img, { yPercent: -8 }, { yPercent: 8, ease: 'none',
        scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
    });


    // linhas finas que se desenham
    gsap.utils.toArray('.lx-rule').forEach(el => {
      gsap.from(el, { scaleX: 0, duration: 1.6, ease: 'expo.inOut', scrollTrigger: { trigger: el, start: 'top 92%', once: true } });
    });

    // herói das páginas internas: imagem desce mais devagar que o texto
    mm.add('(min-width: 761px)', () => {
      document.querySelectorAll('.lx-page-hero').forEach(hero => {
        const m = hero.querySelector('.lx-page-hero-media img'); // vídeo fica parado: mover o vídeo causa tremor no iPhone
        if (m) {
          gsap.fromTo(m, { scale: 1.12 }, { scale: 1, duration: 2.4, ease: 'expo.out', delay: 0.2 });
          gsap.to(m, { yPercent: 12, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
        }
      });
    });
    // celular: zoom-out perceptível (1.25 → 1) ao abrir a página + parallax preso ao dedo. A abertura 3D da index fica como está.
    mm.add('(max-width: 760px)', () => {
      document.querySelectorAll('.lx-page-hero').forEach(hero => {
        const m = hero.querySelector('.lx-page-hero-media img');
        if (!m) return;
        if (hero.classList.contains('ix-hero')) { gsap.fromTo(m, { scale: 1.12 }, { scale: 1, duration: 2.4, ease: 'expo.out', delay: 0.2 }); return; }
        gsap.fromTo(m, { scale: 1.25 }, { scale: 1, duration: 2.8, ease: 'expo.out', delay: 0.1 });
        gsap.to(m, { yPercent: 14, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 0.5 } });
      });
    });

    // Perspective Book no celular: a capa abre conforme a rolagem (scrub) e responde ao toque (--bk-open / --bk-press)
    mm.add('(max-width: 900px)', () => {
      const books = gsap.utils.toArray('.lx-book'), offs = [];
      books.forEach(b => {
        b.classList.add('is-scrub');
        gsap.fromTo(b, { '--bk-open': 0 }, { '--bk-open': 1, ease: 'none', scrollTrigger: { trigger: b, start: 'top 90%', end: 'center 45%', scrub: 0.6 } });
        const down = () => gsap.to(b, { '--bk-press': 1, duration: 0.35, ease: 'back.out(2)', overwrite: 'auto' });
        const up = () => gsap.to(b, { '--bk-press': 0, duration: 0.9, ease: 'elastic.out(1,.55)', overwrite: 'auto' });
        b.addEventListener('pointerdown', down, { passive: true });
        ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => b.addEventListener(t, up, { passive: true }));
        offs.push(() => { b.classList.remove('is-scrub'); b.removeEventListener('pointerdown', down); ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => b.removeEventListener(t, up)); });
      });
      return () => offs.forEach(f => f());
    });

    ready.forEach(fn => { try { fn(gsap, ScrollTrigger, lenis); } catch (e) { console.error(e); } });
    addEventListener('load', () => ScrollTrigger.refresh());
  };

  const go = () => (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(start);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();

/* ---------- ThumbHash: prévia borrada enquanto a foto carrega ----------
   <img data-thumbhash="..."> (gerado por tools/thumbhash.py) ganha uma prévia nas cores da foto
   (PNG minúsculo decodificado aqui) como background do contêiner (ou da própria img, se o
   contêiner tem texto) e faz crossfade de 400ms quando a foto chega. Não mexe em layout, clip-path nem transform.
   Decoder: ThumbHash de Evan Wallace (MIT). */
(() => {
  const { PI, min, max, cos, round } = Math;
  const b64 = s => { const t = atob(s.replace(/-/g, '+').replace(/_/g, '/')), a = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) a[i] = t.charCodeAt(i); return a; };
  function toRGBA(hash) {
    const h24 = hash[0] | (hash[1] << 8) | (hash[2] << 16), h16 = hash[3] | (hash[4] << 8);
    const lDc = (h24 & 63) / 63, pDc = ((h24 >> 6) & 63) / 31.5 - 1, qDc = ((h24 >> 12) & 63) / 31.5 - 1, lScale = ((h24 >> 18) & 31) / 31;
    const hasA = h24 >> 23, pScale = ((h16 >> 3) & 63) / 63, qScale = ((h16 >> 9) & 63) / 63, land = h16 >> 15;
    const lx = max(3, land ? (hasA ? 5 : 7) : h16 & 7), ly = max(3, land ? h16 & 7 : (hasA ? 5 : 7));
    const aDc = hasA ? (hash[5] & 15) / 15 : 1, aScale = (hash[5] >> 4) / 15;
    const start = hasA ? 6 : 5; let idx = 0;
    const chan = (nx, ny, sc) => { const ac = []; for (let cy = 0; cy < ny; cy++) for (let cx = cy ? 0 : 1; cx * ny < nx * (ny - cy); cx++) ac.push((((hash[start + (idx >> 1)] >> ((idx++ & 1) << 2)) & 15) / 7.5 - 1) * sc); return ac; };
    const lAc = chan(lx, ly, lScale), pAc = chan(3, 3, pScale * 1.25), qAc = chan(3, 3, qScale * 1.25), aAc = hasA && chan(5, 5, aScale);
    const ratio = (land ? (hasA ? 5 : 7) : h16 & 7) / (land ? h16 & 7 : (hasA ? 5 : 7));
    const w = round(ratio > 1 ? 32 : 32 * ratio), h = round(ratio > 1 ? 32 / ratio : 32);
    const px = new Uint8Array(w * h * 4), fx = [], fy = [];
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) {
      let l = lDc, p = pDc, q = qDc, a = aDc;
      for (let c = 0, n = max(lx, hasA ? 5 : 3); c < n; c++) fx[c] = cos(PI / w * (x + 0.5) * c);
      for (let c = 0, n = max(ly, hasA ? 5 : 3); c < n; c++) fy[c] = cos(PI / h * (y + 0.5) * c);
      for (let cy = 0, j = 0; cy < ly; cy++) for (let cx = cy ? 0 : 1, f2 = fy[cy] * 2; cx * ly < lx * (ly - cy); cx++, j++) l += lAc[j] * fx[cx] * f2;
      for (let cy = 0, j = 0; cy < 3; cy++) for (let cx = cy ? 0 : 1, f2 = fy[cy] * 2; cx < 3 - cy; cx++, j++) { const f = fx[cx] * f2; p += pAc[j] * f; q += qAc[j] * f; }
      if (hasA) for (let cy = 0, j = 0; cy < 5; cy++) for (let cx = cy ? 0 : 1, f2 = fy[cy] * 2; cx < 5 - cy; cx++, j++) a += aAc[j] * fx[cx] * f2;
      const b = l - 2 / 3 * p, r = (3 * l - b + q) / 2, g = r - q;
      px[i] = max(0, 255 * min(1, r)); px[i + 1] = max(0, 255 * min(1, g)); px[i + 2] = max(0, 255 * min(1, b)); px[i + 3] = max(0, 255 * min(1, a));
    }
    return { w, h, px };
  }
  function toDataURL(w, h, px) {
    const row = w * 4 + 1, idat = 6 + h * (5 + row);
    const bytes = [137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13, 73, 72, 68, 82, 0, 0, w >> 8, w & 255, 0, 0, h >> 8, h & 255, 8, 6, 0, 0, 0, 0, 0, 0, 0,
      idat >>> 24, (idat >> 16) & 255, (idat >> 8) & 255, idat & 255, 73, 68, 65, 84, 120, 1];
    const table = [0, 498536548, 997073096, 651767980, 1994146192, 1802195444, 1303535960, 1342533948, -306674912, -267414716, -690576408, -882789492, -1687895376, -2032938284, -1609899400, -1111625188];
    let a = 1, b = 0;
    for (let y = 0, i = 0, end = row - 1; y < h; y++, end += row - 1) {
      bytes.push(y + 1 < h ? 0 : 1, row & 255, row >> 8, ~row & 255, (row >> 8) ^ 255, 0);
      for (b = (b + a) % 65521; i < end; i++) { const u = px[i] & 255; bytes.push(u); a = (a + u) % 65521; b = (b + a) % 65521; }
    }
    bytes.push(b >> 8, b & 255, a >> 8, a & 255, 0, 0, 0, 0, 0, 0, 0, 0, 73, 69, 78, 68, 174, 66, 96, 130);
    for (let [s, e] of [[12, 29], [37, 41 + idat]]) {
      let c = ~0;
      for (let i = s; i < e; i++) { c ^= bytes[i]; c = (c >>> 4) ^ table[c & 15]; c = (c >>> 4) ^ table[c & 15]; }
      c = ~c; bytes[e++] = c >>> 24; bytes[e++] = (c >> 16) & 255; bytes[e++] = (c >> 8) & 255; bytes[e++] = c & 255;
    }
    return 'data:image/png;base64,' + btoa(String.fromCharCode.apply(null, bytes));
  }
  const cache = {};
  const preview = hash => cache[hash] || (cache[hash] = (() => { const r = toRGBA(b64(hash)); return toDataURL(r.w, r.h, r.px); })());
  window.LX = window.LX || {};
  window.LX.thumbHashToDataURL = hash => preview(hash);

  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pending = new Map(); let poll = 0;
  const init = () => document.querySelectorAll('img[data-thumbhash]').forEach(img => {
    if (img.naturalWidth) return; // já tem pixels (cache/pré-carga): nada a mostrar
    let url; try { url = 'url("' + preview(img.dataset.thumbhash) + '")'; } catch (e) { return; }
    // contêiner "limpo" (só a foto, sem legenda) recebe a prévia e a foto faz o fade; senão a prévia fica na própria img
    let host = img.parentElement;
    if (host && host.localName === 'picture') host = host.parentElement;
    const cs = host && getComputedStyle(host);
    const own = !host || host.localName === 'picture' || cs.display === 'inline' || cs.backgroundImage !== 'none' || host.textContent.trim() !== '' || host.querySelector('img') !== img;
    const el = own ? img : host;
    el.style.backgroundImage = url; el.style.backgroundSize = 'cover'; el.style.backgroundPosition = 'center'; el.style.backgroundRepeat = 'no-repeat';
    if (!own) img.classList.add('lx-th-wait');
    const done = ok => {
      img.removeEventListener('load', onLoad); img.removeEventListener('error', onErr);
      img.classList.remove('lx-th-wait');
      if (ok && !own && !reduceMotion && img.animate) img.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, easing: 'ease-out' });
      setTimeout(() => { el.style.backgroundImage = el.style.backgroundSize = el.style.backgroundPosition = el.style.backgroundRepeat = ''; }, own || reduceMotion ? 0 : 450);
    };
    const onLoad = () => { pending.delete(img); done(true); }, onErr = () => { pending.delete(img); done(false); };
    img.addEventListener('load', onLoad); img.addEventListener('error', onErr);
    // imagem que ganha pixels sem disparar 'load' (pré-carga em cache + lazy recortada): o sondador libera a foto
    pending.set(img, [onLoad, performance.now()]);
    if (!poll) poll = setInterval(() => {
      pending.forEach(([fn, t0], im) => { if (im.naturalWidth && (im.complete || performance.now() - t0 > 6000)) fn(); });
      if (!pending.size) { clearInterval(poll); poll = 0; }
    }, 300);
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
