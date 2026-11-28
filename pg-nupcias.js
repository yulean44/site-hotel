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
