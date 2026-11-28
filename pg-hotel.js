/* O Hotel — linha do tempo com scrub e fotos alternadas */
LX.onReady((gsap, ScrollTrigger) => {
  if (!gsap) return;
  const tl = document.querySelector('.ho-timeline');
  const fill = document.querySelector('.ho-line-fill');
  if (tl && fill) {
    gsap.fromTo(fill, { scaleY: 0 }, { scaleY: 1, ease: 'none',
      scrollTrigger: { trigger: tl, start: 'top 60%', end: 'bottom 60%', scrub: 0.6 } });
  }
  const steps = gsap.utils.toArray('.ho-step');
  const mm = gsap.matchMedia();
  steps.forEach((step, i) => {
    const dot = step.querySelector('.ho-dot');
    ScrollTrigger.create({ trigger: step, start: 'top 60%', end: 'bottom 60%',
      onToggle: self => dot && dot.classList.toggle('is-on', self.isActive || self.progress === 1) });
    const fig = step.querySelector('.ho-step-fig');
    const tall = step.classList.contains('ho-step--tall');
    const clipTarget = tall ? fig.querySelector('img') : fig;
    const tr = { trigger: step, start: 'top 72%', once: true };
    const t = gsap.timeline({ scrollTrigger: tr });
    t.to(clipTarget, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'expo.inOut' });
    if (!tall) t.to(fig.querySelector('img'), { scale: 1, duration: 1.8, ease: 'expo.out' }, 0.1);
    mm.add('(min-width: 901px)', () => {
      gsap.from(step.querySelector('.ho-step-text'), { x: i % 2 ? 56 : -56, opacity: 0, duration: 1.3,
        scrollTrigger: { trigger: step, start: 'top 72%', once: true } });
    });
  });
});
