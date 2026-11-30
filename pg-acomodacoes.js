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

    function finishClose(anim) {
      dlg.close();
      anim && anim.cancel();
      dlg.style.transform = ''; dlg.style.removeProperty('--bd'); dlg.classList.remove('is-dragging');
      document.documentElement.classList.remove('ac-lock');
      lenis && lenis.start();
      closing = false;
      trigger && trigger.focus({ preventScroll: true });
    }

    function close() {
      if (closing || !dlg.open) return;
      closing = true;
      if (reduce) return finishClose();
      const [full] = circle(1), [zero] = circle(0);
      const a = dlg.animate({ clipPath: [full, zero] }, { duration: 380, easing: OUT, fill: 'forwards' });
      a.onfinish = () => finishClose(a);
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
    /* Arrasto: a foto acompanha o dedo (translateX), a vizinha vem junto; ao soltar,
       a velocidade decide. Arrastar para baixo fecha a galeria. */
    const S = { id: null, mode: null, x0: 0, y0: 0, lx: 0, ly: 0, lt: 0, vx: 0, vy: 0, dx: 0, dy: 0, W: 0, ghost: null, gdir: 0, busy: false };
    const ease = 'cubic-bezier(0.23,1,0.32,1)';

    function dropGhost() { if (S.ghost) { S.ghost.remove(); S.ghost = null; S.gdir = 0; } }
    function needGhost(dir) {
      if (S.gdir === dir) return;
      dropGhost();
      const n = cat.images.length; if (n < 2) return;
      const k = (idx + (dir < 0 ? 1 : -1) + n) % n;
      const g = document.createElement('img');
      g.className = 'ac-dlg-img ac-dlg-ghost'; g.alt = ''; g.setAttribute('aria-hidden', 'true'); g.draggable = false;
      g.src = src(k);
      g.style.cssText = `left:${img.offsetLeft}px;top:${img.offsetTop}px;width:${img.offsetWidth}px;height:${img.offsetHeight}px`;
      stage.appendChild(g); S.ghost = g; S.gdir = dir;
    }
    function applyX(dx) {
      S.dx = dx; img.style.transform = `translateX(${dx}px)`;
      if (dx === 0) return;
      const dir = dx < 0 ? -1 : 1; needGhost(dir);
      if (S.ghost) S.ghost.style.transform = `translateX(${dx + (dir < 0 ? S.W : -S.W)}px)`;
    }
    function applyY(dy) {
      S.dy = dy; dlg.style.transform = `translateY(${dy}px)`;
      dlg.style.setProperty('--bd', String(Math.max(0, 1 - dy / (innerHeight * 0.55))));
    }

    function settleX(commit) {
      S.busy = true;
      const dx = S.dx, dir = dx < 0 ? -1 : 1, W = S.W;
      if (!commit) {
        const a = img.animate([{ transform: `translateX(${dx}px)` }, { transform: 'translateX(0px)' }], { duration: 320, easing: ease, fill: 'forwards' });
        const g = S.ghost && S.ghost.animate([{ transform: S.ghost.style.transform }, { transform: `translateX(${dir < 0 ? W : -W}px)` }], { duration: 320, easing: ease, fill: 'forwards' });
        a.onfinish = () => { a.cancel(); g && g.cancel(); img.style.transform = ''; dropGhost(); S.busy = false; };
        return;
      }
      const dist = W - Math.abs(dx), speed = Math.max(Math.abs(S.vx), 0.9);
      const dur = Math.min(420, Math.max(200, dist / speed));
      // arrastou para a esquerda (dir<0): a foto atual sai para -W e a vizinha chega a 0
      const outX = dir < 0 ? -W : W;
      const ao = img.animate([{ transform: `translateX(${dx}px)` }, { transform: `translateX(${outX}px)` }], { duration: dur, easing: ease, fill: 'forwards' });
      const ag = S.ghost && S.ghost.animate([{ transform: S.ghost.style.transform }, { transform: 'translateX(0px)' }], { duration: dur, easing: ease, fill: 'forwards' });
      const delta = dir < 0 ? 1 : -1;
      ao.onfinish = async () => {
        const n = cat.images.length;
        idx = (idx + delta + n) % n; token++;
        paint(idx);
        try { await img.decode(); } catch (e) {}
        ao.cancel(); ag && ag.cancel(); img.style.transform = ''; dropGhost(); preload(idx); S.busy = false;
      };
    }

    function settleY(commit) {
      S.busy = true;
      const dy = S.dy;
      if (!commit) {
        const a = dlg.animate([{ transform: `translateY(${dy}px)` }, { transform: 'translateY(0px)' }], { duration: 320, easing: ease, fill: 'forwards' });
        a.onfinish = () => { a.cancel(); dlg.style.transform = ''; dlg.style.removeProperty('--bd'); dlg.classList.remove('is-dragging'); S.busy = false; };
        return;
      }
      closing = true;
      const a = dlg.animate([{ transform: `translateY(${dy}px)` }, { transform: `translateY(${innerHeight}px)` }],
        { duration: Math.min(360, Math.max(200, (innerHeight - dy) / Math.max(Math.abs(S.vy), 1.2))), easing: ease, fill: 'forwards' });
      a.onfinish = () => { S.busy = false; finishClose(a); };
    }

    dlg.addEventListener('pointerdown', e => {
      if (S.busy || closing || (e.pointerType === 'mouse' && e.button !== 0) || e.target.closest('button, a')) return;
      S.id = e.pointerId; S.mode = null; S.x0 = S.lx = e.clientX; S.y0 = S.ly = e.clientY; S.lt = performance.now(); S.vx = S.vy = 0; S.dx = S.dy = 0;
    });
    dlg.addEventListener('pointermove', e => {
      if (e.pointerId !== S.id) return;
      const dx = e.clientX - S.x0, dy = e.clientY - S.y0;
      if (!S.mode) {
        if (Math.hypot(dx, dy) < 8) return;
        S.mode = Math.abs(dx) > Math.abs(dy) ? 'x' : (dy > 0 ? 'y' : 'none');
        if (S.mode === 'none') { S.id = null; return; }
        try { dlg.setPointerCapture(e.pointerId); } catch (err) {}
        token++; img.getAnimations().forEach(a => a.cancel());
        S.W = stage.clientWidth;
        if (S.mode === 'y') dlg.classList.add('is-dragging');
      }
      const now = performance.now(), dt = Math.max(1, now - S.lt);
      S.vx = 0.7 * ((e.clientX - S.lx) / dt) + 0.3 * S.vx;
      S.vy = 0.7 * ((e.clientY - S.ly) / dt) + 0.3 * S.vy;
      S.lx = e.clientX; S.ly = e.clientY; S.lt = now;
      if (S.mode === 'x') applyX(dx); else applyY(Math.max(0, dy));
    });
    const release = e => {
      if (e.pointerId !== S.id) return;
      const mode = S.mode; S.id = null; S.mode = null;
      try { dlg.releasePointerCapture(e.pointerId); } catch (err) {}
      if (mode === 'x') {
        const n = cat.images.length;
        const commit = n > 1 && e.type !== 'pointercancel' && (Math.abs(S.dx) > S.W * 0.18 || (Math.abs(S.vx) > 0.4 && Math.sign(S.vx) === Math.sign(S.dx)));
        settleX(commit);
      } else if (mode === 'y') {
        settleY(e.type !== 'pointercancel' && (S.dy > 110 || S.vy > 0.5));
      }
    };
    dlg.addEventListener('pointerup', release);
    dlg.addEventListener('pointercancel', release);
  }

  window.LX.onReady((gsap, ScrollTrigger, lenis) => {
    initGallery(lenis);
    if (!gsap) return;
    // fotos menores entram em sequência (computador e celular)
    ScrollTrigger.batch('[data-seq]', {
      start: 'top 94%', once: true,
      onEnter: batch => batch.forEach((el, i) => {
        gsap.to(el, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'expo.inOut', delay: i * 0.14 });
        const im = el.querySelector('img');
        im && gsap.to(im, { scale: 1, duration: 1.8, ease: 'expo.out', delay: i * 0.14 + 0.1 });
      })
    });
    // deriva das fotos menores: mesmo efeito no celular, com amplitude menor
    const mm = gsap.matchMedia();
    mm.add({ desk: '(min-width: 901px)', mob: '(max-width: 900px)' }, ctx => {
      const k = ctx.conditions.desk ? 1 : 0.4;
      gsap.utils.toArray('.ac-chapter').forEach(ch => {
        ch.querySelectorAll('.ac-small').forEach((el, i) => {
          const d = i === 0 ? 1 : -1;
          gsap.fromTo(el, { y: 50 * d * k }, { y: -50 * d * k, ease: 'none',
            scrollTrigger: { trigger: ch, start: 'top bottom', end: 'bottom top', scrub: ctx.conditions.desk ? 0.6 : 0.3 } });
        });
      });
    });
  });
})();

/* Comodidades: ícones Lottie (toca ao entrar na tela, repete no hover/toque). Sem JS ou sem lottie, ficam os SVGs. */
(() => {
  const items = Array.from(document.querySelectorAll('.ac-amen li[data-lottie]'));
  if (!items.length) return;
  // lottie_light (168 KB) só é baixado quando a lista de comodidades chega perto da tela
  const needLib = () => window.lottie ? Promise.resolve() : new Promise(ok => {
    const s = document.createElement('script'); s.src = 'assets/vendor/lottie_light.min.js'; s.onload = ok; s.onerror = ok; document.head.appendChild(s);
  });
  const wait = () => new Promise(ok => {
    if (!('IntersectionObserver' in window)) return ok();
    const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); ok(); } }, { rootMargin: '700px 0px' });
    io.observe(items[0].parentElement);
  });
  wait().then(needLib).then(() => { if (window.lottie) start(); });
  function start() {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const load = li => fetch('assets/lottie/' + li.dataset.lottie + '.json')
    .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(data => new Promise(resolve => {
      const box = document.createElement('span');
      box.className = 'ac-lt';
      box.setAttribute('aria-hidden', 'true');
      const anim = window.lottie.loadAnimation({
        container: box, renderer: 'svg', loop: false, autoplay: false, animationData: data,
        rendererSettings: { preserveAspectRatio: 'xMidYMid meet' }
      });
      const last = () => Math.max(0, anim.totalFrames - 1);
      const state = { li, anim, box, playing: false, play() {
        if (this.playing) return;
        this.playing = true;
        anim.goToAndPlay(0, true);
      } };
      anim.addEventListener('complete', () => { state.playing = false; });
      anim.addEventListener('DOMLoaded', () => {
        const svg = li.querySelector(':scope > svg');
        if (svg) svg.replaceWith(box); else li.prepend(box);
        anim.goToAndStop(reduce ? last() : 0, true);
        resolve(state);
      });
    }))
    .catch(() => null); // falha: mantém o SVG de traço

  Promise.all(items.map(load)).then(list => {
    list = list.filter(Boolean);
    if (!list.length || reduce) return;
    const ul = items[0].parentElement;
    const run = () => list.forEach((s, i) => setTimeout(() => s.play(), i * 120));
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => {
        if (es.some(e => e.isIntersecting)) { io.disconnect(); run(); }
      }, { threshold: 0.6 });
      io.observe(ul);
    } else {
      list.forEach(s => s.anim.goToAndStop(s.anim.totalFrames - 1, true));
    }
    list.forEach(s => {
      if (finePointer) s.li.addEventListener('mouseenter', () => s.play());
      s.li.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') s.play(); });
    });
  });
  }
})();

/* Number Ticker (Magic UI, em JS puro): os números do texto contam de 0 ao valor ao entrar na tela, uma vez (~1,2 s, ease-out).
   Marcação: <span class="tk" data-tk="20">20</span> (romano: data-roman, ex. XIX). Sem JS ou com movimento reduzido: o texto fica como está. */
window.LX.onReady(() => {
  if (window.LX.reduce || !('IntersectionObserver' in window)) return;
  const ROM = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
  const roman = n => { let s = ''; ROM.forEach(([v, r]) => { while (n >= v) { s += r; n -= v; } }); return s; };
  const items = [...document.querySelectorAll('.tk[data-tk]')].filter(el => el.isConnected);
  if (!items.length) return;
  const io = new IntersectionObserver(entries => entries.forEach(en => {
    if (!en.isIntersecting) return;
    io.unobserve(en.target);
    const el = en.target, end = +el.dataset.tk, rom = el.hasAttribute('data-roman'), final = el.dataset.final, t0 = performance.now(), D = 1200;
    const show = n => { el.textContent = rom ? roman(Math.max(n, 1)) : String(n); };
    const step = now => {
      const p = Math.min((now - t0) / D, 1), e = 1 - Math.pow(1 - p, 4);
      if (p < 1) { show(Math.round(end * e)); requestAnimationFrame(step); } else el.textContent = final;
    };
    requestAnimationFrame(step);
  }), { threshold: 0.6 });
  items.forEach(el => {
    el.style.minWidth = el.getBoundingClientRect().width + 'px'; // trava a largura final: sem pulo de layout
    el.classList.add('is-tk');
    el.dataset.final = el.textContent;
    el.setAttribute('aria-label', el.textContent); // leitor de tela lê o valor final, não o intermediário
    el.textContent = el.hasAttribute('data-roman') ? 'I' : '0';
    io.observe(el);
  });
});
