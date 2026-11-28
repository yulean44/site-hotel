/* Camada de movimento e interação (2026-11)
   Referências: Spell UI (Light Rays, Signature, Pop Button) e Inspora (toasts proativos,
   navegação que se transforma no scroll). Regras: só transform/opacity/clip-path,
   ease-out forte, nada de animação em ações de teclado, respeita prefers-reduced-motion. */
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;
  root.classList.add('js-motion');

  /* 1. Fotos que se revelam com clip-path ao entrar na tela (uma vez só) */
  const revealTargets = document.querySelectorAll(
    '.category-cards a, .room-row-media, .feature-band > img, .feature-band figure, .mosaic-grid figure'
  );
  if (!reduce && 'IntersectionObserver' in window) {
    revealTargets.forEach((el, i) => {
      el.classList.add('clip-reveal');
      // escalonamento não uniforme entre irmãos (30–80ms)
      const siblings = Array.from(el.parentElement.children);
      const idx = siblings.indexOf(el) % 6;
      el.style.setProperty('--reveal-delay', `${[0, 60, 110, 170, 210, 260][idx]}ms`);
    });
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      });
    }, { threshold: 0.18, rootMargin: '0px 0px -6% 0px' });
    revealTargets.forEach(el => io.observe(el));
  }

  /* 2. Assinatura: o ornamento desenha o traço quando aparece */
  document.querySelectorAll('.signature-flourish').forEach(svg => {
    if (reduce || !('IntersectionObserver' in window)) { svg.classList.add('is-drawn'); return; }
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { svg.classList.add('is-drawn'); io.disconnect(); }
    }, { threshold: 0.6 });
    io.observe(svg);
  });

  /* 3. Cabeçalho que se compacta ao rolar (estado já existe; aqui só a classe de compactação) */
  const header = document.querySelector('[data-header]');
  if (header) {
    const sync = () => header.classList.toggle('is-compact', window.scrollY > 140);
    window.addEventListener('scroll', sync, { passive: true });
    sync();
  }

  /* 4. Recepção proativa: um toast discreto, uma vez por sessão */
  const KEY = 'vnp-concierge-visto';
  let seen = false;
  try { seen = sessionStorage.getItem(KEY) === '1'; } catch (e) {}
  if (!seen) {
    const toast = document.createElement('aside');
    toast.className = 'concierge-toast';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    toast.innerHTML = `
      <img src="assets/images/logo-hotel-vila-nova.png" alt="" />
      <div>
        <strong>Recepção online</strong>
        <p>Quer saber a disponibilidade para suas datas? Respondemos pelo WhatsApp.</p>
        <a class="pop-button" href="https://wa.me/5577981021991?text=Ol%C3%A1%2C%20Hotel%20Vila%20Nova%20do%20Pr%C3%ADncipe!%20Gostaria%20de%20consultar%20disponibilidade." target="_blank" rel="noopener">Falar com a recepção</a>
      </div>
      <button type="button" class="concierge-close" aria-label="Fechar aviso">&times;</button>`;
    let timer;
    const close = () => {
      toast.classList.remove('is-open');
      try { sessionStorage.setItem(KEY, '1'); } catch (e) {}
      setTimeout(() => toast.remove(), 220);
    };
    toast.querySelector('.concierge-close').addEventListener('click', close);
    toast.querySelector('a').addEventListener('click', close);
    const open = () => {
      if (document.hidden) { timer = setTimeout(open, 3000); return; }
      // só aparece depois que a pessoa passou do topo, para não cobrir a reserva
      if (window.scrollY < window.innerHeight * 0.7) {
        const onScroll = () => {
          if (window.scrollY < window.innerHeight * 0.7) return;
          window.removeEventListener('scroll', onScroll);
          open();
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        return;
      }
      document.body.appendChild(toast);
      requestAnimationFrame(() => requestAnimationFrame(() => toast.classList.add('is-open')));
    };
    // pausa a contagem com a aba escondida
    timer = setTimeout(open, 9000);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) clearTimeout(timer);
      else if (!toast.isConnected && !seen) timer = setTimeout(open, 6000);
    });
  }

  /* 5. Brilho que acompanha o ponteiro nos botões principais (só mouse) */
  if (!reduce && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.addEventListener('pointermove', e => {
      const el = e.target.closest('.pop-button, .room-details-button, .home-booking button[type="submit"], .room-reserve-link');
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX - r.left}px`);
      el.style.setProperty('--my', `${e.clientY - r.top}px`);
    }, { passive: true });
  }
})();
