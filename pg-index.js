/* Página inicial — Cinema */
(() => {
  // Barra de reserva -> WhatsApp
  const form = document.querySelector('[data-booking]');
  if (form) {
    const ent = form.elements.entrada, sai = form.elements.saida, msg = form.querySelector('.ix-booking-msg');
    const iso = d => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
    const hoje = iso(new Date());
    ent.min = hoje; sai.min = hoje;
    const fmt = v => v.split('-').reverse().join('/');
    ent.addEventListener('change', () => {
      if (!ent.value) return;
      const d = new Date(ent.value + 'T12:00'); d.setDate(d.getDate() + 1);
      sai.min = iso(d);
      if (sai.value && sai.value <= ent.value) sai.value = '';
    });
    form.addEventListener('submit', e => {
      e.preventDefault();
      msg.textContent = '';
      if (!ent.value || !sai.value) { msg.textContent = 'Escolha as datas de entrada e saída.'; return; }
      if (sai.value <= ent.value) { msg.textContent = 'A saída precisa ser depois da entrada.'; return; }
      const t = `Olá, Hotel Vila Nova do Príncipe! Gostaria de consultar disponibilidade de ${fmt(ent.value)} a ${fmt(sai.value)} para ${form.elements.hospedes.value}.`;
      window.open('https://wa.me/5577981021991?text=' + encodeURIComponent(t), '_blank', 'noopener');
    });
  }

  LX.onReady((gsap, ScrollTrigger) => {
    if (!gsap) return;
    const mm = gsap.matchMedia();

    // Manifesto: palavras clareiam
    const man = document.querySelector('[data-manifesto]');
    if (man) {
      const s = SplitText.create(man, { type: 'words', wordsClass: 'w' });
      gsap.fromTo(s.words, { opacity: 0.14 }, { opacity: 1, ease: 'none', stagger: 0.1,
        scrollTrigger: { trigger: man, start: 'top 80%', end: 'bottom 45%', scrub: true } });
      gsap.fromTo('.ix-orn', { yPercent: 12, rotate: -4 }, { yPercent: -12, rotate: 4, ease: 'none',
        scrollTrigger: { trigger: '.ix-manifesto', start: 'top bottom', end: 'bottom top', scrub: true } });
    }

    mm.add('(min-width: 901px)', () => {
      // A casa: fotos trocam por clip-path
      const figs = gsap.utils.toArray('.ix-casa-fig');
      gsap.set(figs.slice(1), { clipPath: 'inset(100% 0 0 0)' });
      const tl = gsap.timeline({ defaults: { ease: 'none' },
        scrollTrigger: { trigger: '.ix-casa', start: 'top top', end: '+=' + figs.length * 70 + '%', pin: '.ix-casa-pin', scrub: 0.6 } });
      figs.slice(1).forEach((f, i) => {
        tl.to(f, { clipPath: 'inset(0% 0 0 0)', duration: 1 })
          .fromTo(f.querySelector('img'), { scale: 1.25 }, { scale: 1, duration: 1 }, '<');
      });
      tl.to({}, { duration: 0.4 });

      // Coleção: quadro cresce até quase tela cheia
      gsap.utils.toArray('.ix-cat').forEach(cat => {
        const fr = cat.querySelector('.ix-cat-frame'), img = fr.querySelector('img');
        gsap.timeline({ scrollTrigger: { trigger: cat, start: 'top top', end: '+=90%', pin: true, scrub: 0.6 } })
          .to(fr, { width: '94vw', height: '90vh', ease: 'power2.inOut', duration: 1 })
          .fromTo(img, { scale: 1.2 }, { scale: 1, ease: 'none', duration: 1 }, 0)
          .to(cat, { '--o': 1, duration: 0.01 }, 0.4)
          .add(() => cat.classList.add('is-open'), 0.5)
          .to({}, { duration: 0.5 });
      });

      // Um dia no hotel
      const dia = document.querySelector('[data-dia]');
      const scenes = gsap.utils.toArray('.ix-scene');
      const clock = dia.querySelector('[data-clock]');
      const pin = dia.querySelector('.ix-dia-pin');
      const bg = ['#fbf7ee', '#f0e4cc', '#c9a97f', '#06202e'];
      const fg = ['#102c3c', '#102c3c', '#102c3c', '#fbf7ee'];
      gsap.set(pin, { backgroundColor: bg[0], color: fg[0] });
      gsap.set(scenes.slice(1), { autoAlpha: 0 });
      const t = gsap.timeline({ defaults: { ease: 'none' },
        scrollTrigger: { trigger: dia, start: 'top top', end: '+=' + scenes.length * 90 + '%', pin: pin, scrub: 0.6 } });
      scenes.forEach((sc, i) => {
        const at = i * 2;
        if (i > 0) {
          t.to(scenes[i - 1], { autoAlpha: 0, scale: 0.96, duration: 0.7 }, at - 0.4)
           .to(scenes[i - 1].querySelector('figcaption'), { autoAlpha: 0, duration: 0.25 }, at - 0.4)
           .fromTo(sc, { autoAlpha: 0, scale: 1.06 }, { autoAlpha: 1, scale: 1, duration: 0.8 }, at - 0.4)
           .fromTo(sc.querySelector('figcaption'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25 }, at + 0.15)
           .to(pin, { backgroundColor: bg[i], color: fg[i], duration: 1 }, at - 0.6);
        }
        t.add(() => { clock.textContent = sc.dataset.time; }, at - 0.2);
        t.add(() => {}, at + 1.4);
      });
      // garante rótulo certo ao voltar
      t.eventCallback('onUpdate', () => {
        const p = t.progress() * t.duration();
        const i = Math.max(0, Math.min(scenes.length - 1, Math.round((p + 0.2) / 2 - 0.5 + 0.5 - 0.0001)));
        clock.textContent = scenes[Math.min(scenes.length - 1, Math.floor((p + 0.2) / 2))].dataset.time;
      });

      // Galeria horizontal
      const track = document.querySelector('.ix-gal-track');
      const wrap = document.querySelector('.ix-gal-pin');
      gsap.to(track, { x: () => -(track.scrollWidth - innerWidth), ease: 'none',
        scrollTrigger: { trigger: '.ix-galeria', start: 'center center', end: () => '+=' + (track.scrollWidth - innerWidth), pin: true, scrub: 0.6, invalidateOnRefresh: true } });
    });

    // Experiências: entrada discreta
    gsap.utils.toArray('.ix-exp-img').forEach(el => {
      gsap.from(el, { clipPath: 'inset(0 0 100% 0)', duration: 1.4, ease: 'expo.inOut', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
    });
  });
})();
