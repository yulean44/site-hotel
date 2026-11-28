/* Acomodações — Cinema: galeria em tela cheia (<dialog>) + parallax das fotos menores */
(() => {
  const P = 'assets/images/acomodacoes/';
  const WA = 'https://wa.me/5577981021991?text=';
  const CATS = {
    standard: {
      title: 'Standard',
      feats: 'Ar-condicionado, TV, frigobar, cofre digital, Wi-Fi · Ala histórica · Duas unidades no sótão',
      images: [
        ['standard-2', 'Apartamento Standard no sótão, com teto de madeira, cama de casal e janela'],
        ['standard-5', 'Cama de casal com cabeceira de madeira e janela aberta, categoria Standard'],
        ['standard-3', 'Cama de solteiro e escrivaninha sob um lustre, em apartamento Standard'],
        ['standard-1', 'Armário de madeira, escrivaninha e frigobar em apartamento Standard'],
        ['standard-4', 'Apartamento Standard com janela, ar-condicionado e TV na parede']
      ]
    },
    luxo: {
      title: 'Luxo',
      feats: 'Até 3 hóspedes · Ar-condicionado, TV, frigobar, cofre digital, Wi-Fi · Varanda, vista da cidade e proximidade da piscina em algumas unidades',
      images: [
        ['luxo-2', 'Apartamento Luxo com cama de casal, colcha verde e janela ao fundo'],
        ['luxo-4', 'Duas camas com colchas em tons de verde, cabeceiras de madeira e quadros na parede'],
        ['luxo-3', 'Cama com colcha azul sob um lustre, ao lado de janela com venezianas'],
        ['luxo-1', 'Lavabo com bancada de granito, cuba de apoio, espelho de moldura dourada e azulejos'],
        ['luxo-5', 'Banheiro com piso de ladrilho hidráulico e toalhas penduradas'],
        ['luxo-6', 'Escrivaninha, TV e armário de madeira rústica em apartamento Luxo']
      ]
    },
    'super-luxo': {
      title: 'Super Luxo',
      feats: 'Acomodação exclusiva · 2 varandas privativas · Closet · Vista da Catedral e da cidade · Ar-condicionado, TV, frigobar, cofre digital, Wi-Fi',
      images: [
        ['super-luxo-6', 'Apartamento Super Luxo com cama de casal, sofá com almofadas e quadros na parede'],
        ['super-luxo-1', 'Varanda privativa do Super Luxo, com banco de madeira e vista da cidade'],
        ['super-luxo-2', 'Porta de madeira com espelho refletindo o apartamento Super Luxo'],
        ['super-luxo-3', 'Cama de casal com colcha verde, escrivaninha e cortinas claras'],
        ['super-luxo-4', 'Sofá sob cortinas claras e cama em primeiro plano'],
        ['super-luxo-5', 'Banheiro de granito com box de vidro, espelho emoldurado e janela']
      ]
    }
  };

  function initGallery(lenis) {
    const dlg = document.querySelector('.ac-dialog');
    if (!dlg || typeof dlg.showModal !== 'function') {
      document.querySelectorAll('[data-gallery]').forEach(b => b.hidden = true);
      return;
    }
    const $ = s => dlg.querySelector(s);
    const title = $('.ac-dlg-title'), feats = $('.ac-dlg-feats'), img = $('.ac-dlg-img'),
      count = $('.ac-dlg-count'), reserve = $('.ac-dlg-reserve'), stage = $('.ac-dlg-stage'),
      closeBtn = $('[data-close]');
    const reduce = window.LX.reduce;
    const OUT = 'cubic-bezier(0.23,1,0.32,1)', INOUT = 'cubic-bezier(0.77,0,0.175,1)';
    let cat = null, idx = 0, trigger = null, closing = false, token = 0;

    const src = i => P + cat.images[i][0] + '.jpg';
    const preload = i => { const n = cat.images.length; [i + 1, i - 1].forEach(k => { const im = new Image(); im.src = src((k + n) % n); }); };
    const paint = i => {
      img.src = src(i); img.alt = cat.images[i][1];
      count.textContent = `${i + 1} / ${cat.images.length}`;
    };

    function go(delta) {
      if (!cat) return;
      const n = cat.images.length;
      idx = (idx + delta + n) % n;
      const my = ++token;
      if (reduce) { paint(idx); preload(idx); return; }
      img.getAnimations().forEach(a => a.cancel());
      const out = img.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-delta * 28}px)` }],
        { duration: 140, easing: 'ease-in', fill: 'forwards' });
      out.onfinish = async () => {
        if (my !== token) return;
        paint(idx);
        try { await img.decode(); } catch (e) {}
        if (my !== token) return;
        out.cancel();
        img.animate([{ opacity: 0, transform: `translateX(${delta * 36}px)` }, { opacity: 1, transform: 'none' }],
          { duration: 420, easing: OUT });
        preload(idx);
      };
    }

    function circle(r) {
      const b = trigger.getBoundingClientRect();
      const x = b.left + b.width / 2, y = b.top + b.height / 2;
      const R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      return [`circle(${r === 0 ? 0 : R}px at ${x}px ${y}px)`, R];
    }

    function open(key, btn) {
      cat = CATS[key]; if (!cat) return;
      idx = 0; trigger = btn; token++;
      title.textContent = cat.title;
      feats.textContent = cat.feats;
      reserve.href = WA + encodeURIComponent(`Olá, Hotel Vila Nova do Príncipe! Gostaria de consultar disponibilidade e valores da categoria ${cat.title}.`);
      paint(0); preload(0);
      document.documentElement.classList.add('ac-lock');
      lenis && lenis.stop();
      dlg.showModal();
      closeBtn.focus({ preventScroll: true });
      if (reduce) return;
      const [from] = circle(0), [to] = circle(1);
      dlg.animate({ clipPath: [from, to] }, { duration: 800, easing: INOUT });
      [dlg.querySelector('.ac-dlg-top'), stage, dlg.querySelector('.ac-dlg-bottom')].forEach((el, i) =>
        el.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }],
          { duration: 700, delay: 380 + i * 70, easing: OUT, fill: 'backwards' }));
    }

    function close() {
      if (closing || !dlg.open) return;
      closing = true;
      const finish = anim => {
        anim && anim.cancel();
        dlg.close();
        document.documentElement.classList.remove('ac-lock');
        lenis && lenis.start();
        closing = false;
        trigger && trigger.focus({ preventScroll: true });
      };
      if (reduce) return finish();
      const [full] = circle(1), [zero] = circle(0);
      const a = dlg.animate({ clipPath: [full, zero] }, { duration: 380, easing: OUT, fill: 'forwards' });
      a.onfinish = () => finish(a);
    }

    document.querySelectorAll('[data-gallery]').forEach(b => b.addEventListener('click', () => open(b.dataset.gallery, b)));
    $('[data-prev]').addEventListener('click', () => go(-1));
    $('[data-next]').addEventListener('click', () => go(1));
    closeBtn.addEventListener('click', close);
    dlg.addEventListener('cancel', e => { e.preventDefault(); close(); });
    dlg.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
      else if (e.key === 'Tab') {
        const f = [...dlg.querySelectorAll('button, a[href]')].filter(el => !el.hidden && el.offsetParent !== null);
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    // swipe
    let sx = null, sy = 0;
    stage.addEventListener('pointerdown', e => { if (e.target.closest('.ac-dlg-nav')) return; sx = e.clientX; sy = e.clientY; });
    stage.addEventListener('pointerup', e => {
      if (sx === null) return;
      const dx = e.clientX - sx, dy = e.clientY - sy; sx = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) go(dx < 0 ? 1 : -1);
    });
    stage.addEventListener('pointercancel', () => { sx = null; });
  }

  window.LX.onReady((gsap, ScrollTrigger, lenis) => {
    initGallery(lenis);
    if (!gsap) return;
    const mm = gsap.matchMedia();
    mm.add('(min-width: 901px)', () => {
      gsap.utils.toArray('.ac-chapter').forEach(ch => {
        ch.querySelectorAll('.ac-small').forEach((el, i) => {
          const d = i === 0 ? 1 : -1;
          gsap.fromTo(el, { y: 50 * d }, { y: -50 * d, ease: 'none',
            scrollTrigger: { trigger: ch, start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
        });
      });
    });
  });
})();
