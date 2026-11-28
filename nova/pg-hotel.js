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
        scrollTrigger: { trigger: step, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
  });

  // a foto da moldura começa um pouco ampliada (o clip-path abre e o zoom assenta)
  gsap.set('.ho-step-fig img', { scale: 1.18 });
});
