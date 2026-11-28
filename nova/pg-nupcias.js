/* Noite de Núpcias — Cinema: mosaico com revelação em sequência e colunas em velocidades diferentes */
window.LX.onReady((gsap, ScrollTrigger) => {
  if (!gsap) return;
  const tiles = gsap.utils.toArray('.nu-tile');
  ScrollTrigger.batch(tiles, {
    start: 'top 92%', once: true,
    onEnter: batch => {
      batch.forEach((el, i) => {
        const img = el.querySelector('img');
        gsap.to(el, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'expo.inOut', delay: i * 0.12 });
        if (img) gsap.to(img, { scale: 1, duration: 1.8, ease: 'expo.out', delay: i * 0.12 + 0.1 });
      });
    }
  });
  const mm = gsap.matchMedia();
  mm.add('(min-width: 901px)', () => {
    const grid = document.querySelector('[data-mosaic]');
    if (!grid) return;
    [[1, 60], [2, -40], [3, 90]].forEach(([n, y]) => {
      const col = grid.querySelector('.nu-col--' + n);
      if (col) gsap.fromTo(col, { y: -y / 2 }, { y: y / 2, ease: 'none',
        scrollTrigger: { trigger: grid, start: 'top bottom', end: 'bottom top', scrub: 0.8 } });
    });
  });
});
