/* Café e restaurante — fotos reveladas em sequência */
LX.onReady((gsap, ScrollTrigger) => {
  if (!gsap) return;
  const photos = gsap.utils.toArray('.cf-ph');
  ScrollTrigger.batch(photos, {
    start: 'top 92%', once: true,
    onEnter: batch => gsap.to(batch, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'expo.inOut', stagger: 0.14 })
  });
  gsap.from('.cf-hero-b', { yPercent: 14, opacity: 0, duration: 1.4, delay: 0.9 });
  gsap.from('.cf-hero-a', { clipPath: 'inset(0 0 100% 0)', duration: 1.5, ease: 'expo.inOut', delay: 0.3 });
});
