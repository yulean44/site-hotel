/* Café e restaurante — fotos reveladas em sequência */
LX.onReady((gsap, ScrollTrigger) => {
  if (!gsap) return;
  const photos = gsap.utils.toArray('.cf-ph');
  ScrollTrigger.batch(photos, {
    start: 'top 94%', once: true,
    onEnter: batch => gsap.to(batch, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'expo.inOut', stagger: 0.14 })
  });
  gsap.from('.cf-hero-b', { yPercent: 14, opacity: 0, duration: 1.4, delay: 0.9 });
  gsap.from('.cf-hero-a', { clipPath: 'inset(0 0 100% 0)', duration: 1.5, ease: 'expo.inOut', delay: 0.3 });

  const mm = gsap.matchMedia();
  mm.add({ desk: '(min-width: 901px)', mob: '(max-width: 900px)' }, ctx => {
    const desk = ctx.conditions.desk;
    // hero: foto menor deriva mais que a grande
    gsap.to('.cf-hero-b', { yPercent: desk ? -22 : -14, ease: 'none',
      scrollTrigger: { trigger: '.cf-hero', start: 'top top', end: 'bottom top', scrub: desk ? 0.6 : 0.3 } });
    // pratos do restaurante: alternados, deriva leve
    gsap.utils.toArray('.cf-dish').forEach((el, i) => {
      const a = (desk ? 18 : 8) * (i % 2 ? -1 : 1);
      gsap.fromTo(el, { y: -a }, { y: a, ease: 'none',
        scrollTrigger: { trigger: '.cf-dishes', start: 'top bottom', end: 'bottom top', scrub: desk ? 0.6 : 0.3 } });
    });
  });
});
