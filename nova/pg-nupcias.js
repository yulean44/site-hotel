/* Noite de Núpcias — Cinema: mosaico com revelação em sequência e colunas em velocidades diferentes
   (computador e celular; no celular a amplitude é menor) */
window.LX.onReady((gsap, ScrollTrigger) => {
  if (!gsap) return;
  const tiles = gsap.utils.toArray('.nu-tile');
  ScrollTrigger.batch(tiles, {
    start: 'top 94%', once: true,
    onEnter: batch => {
      batch.forEach((el, i) => {
        const img = el.querySelector('img');
        gsap.to(el, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'expo.inOut', delay: i * 0.12 });
        if (img) gsap.to(img, { scale: 1, duration: 1.8, ease: 'expo.out', delay: i * 0.12 + 0.1 });
      });
    }
  });
  const mm = gsap.matchMedia();
  mm.add({ desk: '(min-width: 901px)', mob: '(max-width: 900px)' }, ctx => {
    const grid = document.querySelector('[data-mosaic]');
    if (!grid) return;
    const k = ctx.conditions.desk ? 1 : 0.3;
    [[1, 70], [2, -50], [3, 90], [4, -40]].forEach(([n, y]) => {
      const col = grid.querySelector('.nu-col--' + n);
      if (col) gsap.fromTo(col, { y: -y * k / 2 }, { y: y * k / 2, ease: 'none',
        scrollTrigger: { trigger: grid, start: 'top bottom', end: 'bottom top', scrub: ctx.conditions.desk ? 0.8 : 0.4 } });
    });
  });
});

/* Blur Reveal (Spell UI, em JS puro): o h1 do topo entra palavra por palavra, de blur(12px) + opacity 0 + translateY(8px) a nítido.
   Stagger 60 ms, ~1,1 s no total, uma vez ao carregar. WAAPI (filter + opacity + transform: ok no Safari).
   Sem JS ou com movimento reduzido o título fica visível como está. */
window.LX.onReady(() => {
  const h1 = document.querySelector('h1[data-blur]');
  if (!h1) return;
  const show = () => h1.classList.add('is-blur');
  if (window.LX.reduce || !h1.animate) return show();
  try {
    const words = [];
    const wrap = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 1) return wrap(n);
        if (n.nodeType !== 3) return;
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(t => {
          if (!t) return;
          if (/^\s+$/.test(t)) return frag.appendChild(document.createTextNode(t));
          const w = document.createElement('span'); w.className = 'bw'; w.textContent = t; words.push(w); frag.appendChild(w);
        });
        n.replaceWith(frag);
      });
    };
    wrap(h1);
    show();
    words.forEach((w, i) => {
      const a = w.animate(
        [{ opacity: 0, filter: 'blur(12px)', transform: 'translateY(8px)' }, { opacity: 1, filter: 'blur(0px)', transform: 'translateY(0)' }],
        { duration: 600, delay: 200 + i * 60, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' });
      a.onfinish = () => { w.style.willChange = 'auto'; };
      w.style.willChange = 'opacity, filter, transform';
    });
  } catch (e) { show(); console.error(e); }
});
