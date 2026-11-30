/* Página inicial — Cinema */
(() => {
  const root = document.documentElement;
  root.classList.add('ix-js');

  /* ---------- Reserva: estado compartilhado (barra do computador, painel e gaveta) ---------- */
  const LIM = { rooms: [1, 5], adults: [1, 10], children: [0, 8], pets: [0, 4] };
  const ROWS = [
    ['rooms', 'Quartos', 'De 1 a 5'],
    ['adults', 'Adultos', '13 anos ou mais'],
    ['children', 'Crianças', 'Até 13 anos'],
    ['pets', 'Pets', 'Sujeito a confirmação']
  ];
  const st = { rooms: 1, adults: 2, children: 0, pets: 0, entrada: '', saida: '' };
  const plural = (n, a, b) => `${n} ${n === 1 ? a : b}`;
  const summary = () => {
    const p = [plural(st.adults, 'adulto', 'adultos')];
    if (st.children) p.push(plural(st.children, 'criança', 'crianças'));
    if (st.pets) p.push(plural(st.pets, 'pet', 'pets'));
    p.push(plural(st.rooms, 'quarto', 'quartos'));
    return p.join(' · ');
  };
  const short = () => {
    // mesmo vocabulário da gaveta e do painel: adultos, crianças e pets
    const p = [plural(st.adults, 'adulto', 'adultos')];
    if (st.children) p.push(plural(st.children, 'criança', 'crianças'));
    if (st.pets) p.push(plural(st.pets, 'pet', 'pets'));
    return p.join(' · ');
  };
  const iso = d => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  const fmt = v => v.split('-').reverse().join('/');
  const brIso = v => { const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec((v || '').trim()); return m ? `${m[3]}-${m[2]}-${m[1]}` : ''; };
  const nightsOf = (a, b) => Math.round((Date.parse(b + 'T12:00Z') - Date.parse(a + 'T12:00Z')) / 864e5);
  const nightsTxt = n => plural(n, 'noite', 'noites');
  const SEP = ' - ';
  const minusMark = '−';

  const stepHTML = () => ROWS.map(([k, t, s]) =>
    `<div class="ix-step" data-k="${k}"><div class="ix-step-t"><b>${t}</b><small>${s}</small></div>` +
    `<div class="ix-step-c"><button class="ix-stp" type="button" data-d="-1" aria-label="Menos ${t.toLowerCase()}">${minusMark}</button>` +
    `<output aria-live="polite">0</output><button class="ix-stp" type="button" data-d="1" aria-label="Mais ${t.toLowerCase()}">+</button></div></div>`).join('');
  document.querySelectorAll('[data-steps]').forEach(el => { el.innerHTML = stepHTML(); });

  const form = document.querySelector('[data-booking]');
  const msg = form && form.querySelector('.ix-booking-msg');
  const sheetForm = document.querySelector('[data-sheet-form]');
  const dpInputs = [...document.querySelectorAll('[data-dp-input]')];

  const render = () => {
    document.querySelectorAll('.ix-step').forEach(r => {
      const k = r.dataset.k;
      r.querySelector('output').textContent = st[k];
      r.querySelectorAll('.ix-stp').forEach(b => {
        const off = (+b.dataset.d < 0 && st[k] <= LIM[k][0]) || (+b.dataset.d > 0 && st[k] >= LIM[k][1]);
        b.setAttribute('aria-disabled', String(off));
      });
    });
    document.querySelectorAll('[data-sum]').forEach(e => { e.textContent = summary(); });
    document.querySelectorAll('[data-guest-label]').forEach(e => { e.textContent = summary(); });
    document.querySelectorAll('[data-mbar-guests]').forEach(e => { e.textContent = short(); });
    document.querySelectorAll('[data-mbar-dates]').forEach(e => {
      const f = v => v.slice(8) + '/' + v.slice(5, 7);
      e.textContent = st.entrada && st.saida ? `${f(st.entrada)} a ${f(st.saida)}` : 'Escolher';
    });
    const n = st.entrada && st.saida ? nightsOf(st.entrada, st.saida) : 0;
    document.querySelectorAll('[data-nights]').forEach(e => { e.textContent = n > 0 ? nightsTxt(n) : ''; });
  };
  document.addEventListener('click', e => {
    const b = e.target.closest('.ix-stp');
    if (!b || b.getAttribute('aria-disabled') === 'true') return;
    const k = b.closest('.ix-step').dataset.k;
    st[k] = Math.max(LIM[k][0], Math.min(LIM[k][1], st[k] + +b.dataset.d));
    render();
  });

  /* ---- Hotel Datepicker: um campo de período (barra do computador + calendário fixo na gaveta) ---- */
  const dps = [], dpHost = [];
  const clearErr = () => { dpInputs.forEach(i => i.removeAttribute('aria-invalid')); if (msg) msg.textContent = ''; const se = document.querySelector('[data-sheet-err]'); if (se) se.textContent = ''; };
  const onValue = (self, s) => {
    self.input.value = s;
    const [a, b] = s ? s.split(SEP) : [];
    const ent = brIso(a), sai = brIso(b);
    if (ent === st.entrada && sai === st.saida) return;
    st.entrada = ent; st.saida = sai;
    dps.forEach(o => { if (o !== self) { if (ent && sai) o.setRange(a, b); else o.clear(); } });
    dpInputs.forEach(i => { if (i.value !== s) i.value = s; });
    clearErr(); render();
  };
  const PT = {
    selected: 'Sua estadia:', night: 'noite', nights: 'noites', button: 'Fechar', clearButton: 'Limpar',
    'day-names-short': ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'],
    'day-names': ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'],
    'month-names-short': ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'],
    'month-names': ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'],
    'info-more': 'Escolha a entrada e a saída (mínimo de 1 noite).',
    'info-default': 'Escolha a entrada e a saída.',
    'aria-application': 'Calendário de entrada e saída',
    'aria-selected-checkin': 'Entrada marcada em %s', 'aria-selected-checkout': 'Saída marcada em %s', 'aria-selected': 'Dentro do período, %s',
    'aria-disabled': 'Indisponível, %s', 'aria-choose-checkin': 'Escolher %s como entrada', 'aria-choose-checkout': 'Escolher %s como saída',
    'aria-prev-month': 'Mês anterior', 'aria-next-month': 'Próximo mês',
    'aria-close-button': 'Fechar o calendário', 'aria-clear-button': 'Limpar as datas escolhidas',
    'checkin-disabled': 'Entrada indisponível', 'checkout-disabled': 'Saída indisponível'
  };
  const dpBase = () => ({ format: 'DD/MM/YYYY', infoFormat: 'DD/MM/YYYY', ariaDayFormat: 'dddd, DD [de] MMMM [de] YYYY', separator: SEP,
    startOfWeek: 'sunday', startDate: new Date(), minNights: 1, i18n: PT, animationSpeed: '0s' });
  const HD = window.HotelDatepicker;
  if (HD && window.fecha) {
    dpInputs.forEach(input => {
      input.readOnly = true;
      const inline = !!input.closest('[data-sheet-form]');
      let skipOpen = false;
      // devolve o foco ao campo depois de escolher, sem reabrir o calendário
      input.addEventListener('focus', e => { if (skipOpen) e.stopImmediatePropagation(); }, true);
      const self = {};
      const dp = new HD(input, { ...dpBase(), className: 'datepicker',
        container: inline ? input.closest('.ix-pf').querySelector('[data-dp-inline]') : input.closest('.ix-bwrap'),
        inline, showTopbar: !inline, clearButton: !inline,
        setValue: s => onValue(self, s),
        onSelectRange: () => { if (!inline) { skipOpen = true; input.focus({ preventScroll: true }); skipOpen = false; } },
        onOpenDatepicker: () => { input.setAttribute('aria-expanded', 'true'); if (!inline && self.onOpen) self.onOpen(); } });
      self.input = input; self.dp = dp; self.setRange = (a, b) => dp.setRange(a, b); self.clear = () => dp.clear();
      if (!inline) {
        input.setAttribute('aria-expanded', 'false');
        input.addEventListener('afterClose', () => input.setAttribute('aria-expanded', 'false'));
        input.addEventListener('keydown', e => { if (!dp.isOpen && /^(Enter| |ArrowDown|ArrowUp|ArrowLeft|ArrowRight)$/.test(e.key)) dp.open(); });
        dpHost.push(self);
      }
      dps.push(self);
    });
  } else {
    // sem a biblioteca: o campo aceita dd/mm/aaaa - dd/mm/aaaa digitado
    dpInputs.forEach(input => {
      input.placeholder = 'dd/mm/aaaa - dd/mm/aaaa';
      input.addEventListener('change', () => {
        const [a, b] = input.value.split(SEP);
        st.entrada = brIso(a); st.saida = brIso(b);
        if (!st.entrada || !st.saida || st.saida <= st.entrada) { st.entrada = st.saida = ''; }
        dpInputs.forEach(i => { i.value = st.entrada ? fmt(st.entrada) + SEP + fmt(st.saida) : ''; });
        clearErr(); render();
      });
    });
  }

  const validate = () => {
    if (!st.entrada || !st.saida) return ['Escolha a entrada e a saída no calendário.', 'periodo'];
    if (st.saida <= st.entrada) return ['A saída precisa ser depois da entrada.', 'periodo'];
    return null;
  };
  const whats = () => {
    const t = `Olá, Hotel Vila Nova do Príncipe! Gostaria de consultar disponibilidade de ${fmt(st.entrada)} a ${fmt(st.saida)} (${nightsTxt(nightsOf(st.entrada, st.saida))}) para ` +
      `${plural(st.rooms, 'quarto', 'quartos')}, ${plural(st.adults, 'adulto', 'adultos')}, ${plural(st.children, 'criança (até 13 anos)', 'crianças (até 13 anos)')} ` +
      `e ${plural(st.pets, 'pet', 'pets')}${st.pets ? ' (sujeito a confirmação)' : ''}.`;
    window.open('https://wa.me/5577981021991?text=' + encodeURIComponent(t), '_blank', 'noopener');
  };

  /* ---- barra do computador + painel popover ---- */
  if (form) {
    const wrap = form.parentElement, pop = wrap.querySelector('[data-pop]'), btn = form.querySelector('[data-pop-btn]');
    const place = () => {
      const fr = btn.closest('.lx-field').getBoundingClientRect(), wr = wrap.getBoundingClientRect(), pw = pop.offsetWidth;
      const left = Math.max(0, Math.min(fr.left - wr.left, wr.width - pw));
      pop.style.left = left + 'px';
      pop.style.setProperty('--ox', Math.round(fr.left - wr.left + 24 - left) + 'px'); // nasce do botão
    };
    const setPop = open => {
      if (open === pop.classList.contains('is-open')) return;
      if (open) { dpHost.forEach(h => h.dp.close()); place(); pop.classList.add('is-open'); btn.setAttribute('aria-expanded', 'true'); pop.querySelector('.ix-stp[data-d="1"]').focus({ preventScroll: true }); }
      else { pop.classList.remove('is-open'); btn.setAttribute('aria-expanded', 'false'); }
    };
    dpHost.forEach(h => { h.onOpen = () => setPop(false); });
    btn.addEventListener('click', () => setPop(!pop.classList.contains('is-open')));
    pop.querySelector('[data-pop-apply]').addEventListener('click', () => { setPop(false); btn.focus(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && pop.classList.contains('is-open')) { setPop(false); btn.focus(); } });
    document.addEventListener('pointerdown', e => { if (pop.classList.contains('is-open') && !wrap.contains(e.target)) setPop(false); });
    pop.addEventListener('focusout', e => { if (e.relatedTarget && !wrap.contains(e.relatedTarget)) setPop(false); });
    addEventListener('resize', () => setPop(false));
    form.addEventListener('submit', e => {
      e.preventDefault();
      msg.textContent = '';
      const err = validate();
      if (err) { msg.textContent = err[0]; form.elements[err[1]].focus(); return; }
      whats();
    });
  }

  /* ---- gaveta do celular ---- */
  const sheet = document.querySelector('[data-sheet]');
  if (sheet) {
    const panel = sheet.querySelector('[data-sheet-panel]'), grab = sheet.querySelector('[data-sheet-grab]'), bd = sheet.querySelector('.ix-sheet-bd');
    const err = sheet.querySelector('[data-sheet-err]');
    let opener = null;
    const focusables = () => [...panel.querySelectorAll('button, input, a[href], [tabindex="0"]')].filter(n => !n.disabled && n.offsetParent !== null);
    const setSheet = (open, which) => {
      if (open === sheet.classList.contains('is-open')) return;
      sheet.classList.toggle('is-open', open);
      sheet.setAttribute('aria-hidden', String(!open));
      sheet.toggleAttribute('inert', !open);
      root.classList.toggle('ix-lock', open);
      document.body.style.overflow = open ? 'hidden' : '';
      if (open) {
        opener = document.activeElement; err.textContent = '';
        setTimeout(() => (which === 'guests' ? panel.querySelector('.ix-stp[data-d="1"]') : sheetForm.elements.periodo).focus({ preventScroll: true }), 60);
      } else { panel.style.transform = ''; bd.style.opacity = ''; opener && opener.focus({ preventScroll: true }); }
    };
    document.querySelectorAll('[data-sheet-open]').forEach(b => b.addEventListener('click', () => setSheet(true, b.dataset.sheetOpen)));
    bd.addEventListener('click', () => setSheet(false));
    document.addEventListener('keydown', e => {
      if (!sheet.classList.contains('is-open')) return;
      if (e.key === 'Escape') { setSheet(false); return; }
      if (e.key !== 'Tab') return;
      const f = focusables(); if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === panel)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    sheetForm.addEventListener('submit', e => {
      e.preventDefault();
      err.textContent = '';
      dpInputs.forEach(i => i.removeAttribute('aria-invalid'));
      const bad = validate();
      if (bad) {
        err.textContent = bad[0];
        const inp = sheetForm.elements[bad[1]]; inp.setAttribute('aria-invalid', 'true'); inp.focus({ preventScroll: true });
        return;
      }
      whats(); setSheet(false);
    });

    // arrastar para baixo: fecha por velocidade ou distância
    let drag = null;
    grab.addEventListener('pointerdown', e => {
      drag = { y0: e.clientY, last: e.clientY, t: performance.now(), v: 0, dy: 0 };
      grab.setPointerCapture(e.pointerId);
      panel.style.transition = 'none';
    });
    grab.addEventListener('pointermove', e => {
      if (!drag) return;
      const now = performance.now();
      drag.dy = Math.max(0, e.clientY - drag.y0);
      drag.v = (e.clientY - drag.last) / Math.max(1, now - drag.t);
      drag.last = e.clientY; drag.t = now;
      panel.style.transform = `translateY(${drag.dy}px)`;
      bd.style.opacity = String(Math.max(0, 1 - drag.dy / panel.offsetHeight));
    });
    const end = () => {
      if (!drag) return;
      const { dy, v } = drag; drag = null;
      panel.style.transition = '';
      if (v > 0.11 || dy > panel.offsetHeight * 0.3) setSheet(false);
      else { panel.style.transform = ''; bd.style.opacity = ''; }
    };
    grab.addEventListener('pointerup', end);
    grab.addEventListener('pointercancel', end);
  }
  render();

  /* ---------- Number Ticker (port em JS puro do Magic UI): conta de 0 ao valor, uma vez ---------- */
  (() => {
    const els = [...document.querySelectorAll('[data-ticker]')];
    if (!els.length) return;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const easeOut = t => 1 - Math.pow(1 - t, 3);
    const DUR = 1200;
    const runs = els.map(el => {
      const to = +el.dataset.ticker, txt = String(to);
      // largura travada no valor final (numerais tabulares) e o valor final lido por leitores de tela
      el.classList.add('ix-tick');
      el.innerHTML = `<span class="ix-tick-end">${txt}</span><span class="ix-tick-v" aria-hidden="true">${reduce ? txt : '0'}</span>`;
      return { el, to, v: el.lastChild, done: reduce };
    });
    if (reduce || !('IntersectionObserver' in window)) { runs.forEach(r => { r.v.textContent = r.to; }); return; }
    const play = r => {
      const t0 = performance.now();
      const step = now => {
        const k = Math.min(1, (now - t0) / DUR);
        r.v.textContent = Math.round(r.to * easeOut(k));
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      play(runs.find(r => r.el === e.target));
    }), { threshold: 0.6 });
    runs.forEach(r => io.observe(r.el));
  })();

  /* ---------- Tilt Card (port do Spell UI): só com mouse; fica num wrapper interno, longe do que o GSAP anima ---------- */
  (() => {
    const mq = matchMedia('(hover:hover) and (pointer:fine)'), rm = matchMedia('(prefers-reduced-motion: reduce)');
    if (!mq.matches || rm.matches) return;
    const MAX = 4; // graus
    // área realmente visível do quadro (o GSAP recorta com clip-path inset)
    const visible = el => {
      const r = el.getBoundingClientRect(), cp = getComputedStyle(el).clipPath;
      const m = /^inset\(([^)]*)\)/.exec(cp || '');
      if (!m) return r;
      const v = m[1].trim().split(/\s+/).map((x, i) => parseFloat(x) * (x.endsWith('%') ? (i % 2 ? r.width : r.height) / 100 : 1));
      const [t, rt = t, b = t, l = rt] = v;
      return { left: r.left + l, top: r.top + t, width: r.width - l - rt, height: r.height - t - b };
    };
    document.querySelectorAll('.ix-cat-frame, .ix-exp-img').forEach(host => {
      const inner = document.createElement('span');
      inner.className = 'ix-tilt';
      const glare = document.createElement('i');
      glare.className = 'ix-tilt-glare'; glare.setAttribute('aria-hidden', 'true');
      while (host.firstChild) inner.appendChild(host.firstChild);
      inner.appendChild(glare); host.appendChild(inner);
      let raf = 0, ev = null;
      const frame = () => {
        raf = 0; if (!ev) return;
        const r = visible(host);
        const x = Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width)), y = Math.max(0, Math.min(1, (ev.clientY - r.top) / r.height));
        inner.style.setProperty('--ry', ((x - 0.5) * 2 * MAX).toFixed(2) + 'deg');
        inner.style.setProperty('--rx', ((0.5 - y) * 2 * MAX).toFixed(2) + 'deg');
        inner.style.setProperty('--gx', (x * 100).toFixed(1) + '%');
        inner.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
      };
      host.addEventListener('pointerenter', e => { if (e.pointerType !== 'mouse') return; inner.classList.add('is-on'); });
      host.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; ev = e; if (!raf) raf = requestAnimationFrame(frame); });
      host.addEventListener('pointerleave', () => {
        ev = null; inner.classList.remove('is-on');
        ['--rx', '--ry'].forEach(k => inner.style.removeProperty(k));
      });
    });
  })();

  /* ---------- Movimento ---------- */
  LX.onReady((gsap, ScrollTrigger) => {
    if (!gsap) return;
    const mm = gsap.matchMedia();

    // Manifesto: palavras clareiam
    const man = document.querySelector('[data-manifesto]');
    if (man) {
      const s = SplitText.create(man, { type: 'words', wordsClass: 'w' });
      gsap.fromTo(s.words, { opacity: 0.14 }, { opacity: 1, ease: 'none', stagger: 0.1,
        scrollTrigger: { trigger: man, start: 'top 82%', end: 'bottom 55%', scrub: 0.6 } });
    }

    const pinBase = { anticipatePin: 1, invalidateOnRefresh: true };

    // A casa: fotos trocam por clip-path (computador e celular)
    const casa = (endPct, scrub) => {
      const figs = gsap.utils.toArray('.ix-casa-fig');
      gsap.set(figs.slice(1), { clipPath: 'inset(100% 0 0 0)' });
      const tl = gsap.timeline({ defaults: { ease: 'none' },
        scrollTrigger: { ...pinBase, trigger: '.ix-casa', start: 'top top', end: '+=' + endPct + '%', pin: '.ix-casa-pin', scrub } });
      figs.slice(1).forEach(f => {
        tl.to(f, { clipPath: 'inset(0% 0 0 0)', duration: 1 })
          .fromTo(f.querySelector('img'), { scale: 1.25 }, { scale: 1, duration: 1 }, '<');
      });
      tl.to({}, { duration: 0.4 });
    };

    // Um dia no hotel: 4 cenas, fundo muda de cor
    const dia = (endPct, scrub, mobile) => {
      const sec = document.querySelector('[data-dia]');
      const scenes = gsap.utils.toArray('.ix-scene');
      const clock = sec.querySelector('[data-clock]');
      const pin = sec.querySelector('.ix-dia-pin');
      const bg = ['#fbf7ee', '#f4e7c9', '#e8b27a', '#06202e'];
      const fg = ['#102c3c', '#102c3c', '#102c3c', '#fbf7ee'];
      gsap.set(pin, { backgroundColor: bg[0], color: fg[0] });
      gsap.set(scenes.slice(1), { autoAlpha: 0 });
      const glow = sec.querySelector('.ix-dia-glow'), stars = sec.querySelector('.ix-dia-stars');
      gsap.set([glow, stars], { opacity: 0 });
      const t = gsap.timeline({ defaults: { ease: 'none' },
        scrollTrigger: { ...pinBase, trigger: sec, start: 'top top', end: '+=' + endPct + '%', pin, scrub } });
      scenes.forEach((sc, i) => {
        const at = i * 2;
        if (i > 0) {
          t.to(scenes[i - 1], { autoAlpha: 0, scale: mobile ? 1 : 0.96, duration: 0.7 }, at - 0.4)
           .fromTo(sc, { autoAlpha: 0, scale: mobile ? 1 : 1.06 }, { autoAlpha: 1, scale: 1, duration: 0.8 }, at - 0.4)
           .to(pin, i < 3 ? { backgroundColor: bg[i], color: fg[i], duration: 1 } : { backgroundColor: '#3f5169', color: fg[i], duration: 0.7 }, at - 0.6);
        }
        if (i === 3) t.to(pin, { backgroundColor: bg[3], duration: 0.8 }, at + 0.1);
        t.add(() => {}, at + 1.4);
      });
      // céu: o horizonte esquenta até o fim de tarde, esfria e as estrelas aparecem
      t.to(glow, { opacity: 0.35, duration: 1.2 }, 1.2).to(glow, { opacity: 1, duration: 1.6 }, 2.6)
       .to(glow, { opacity: 0.4, duration: 1.2 }, 4.4).to(stars, { opacity: 1, duration: 1 }, 4.9);
      // sol: percorre o arco junto com a rolagem (mesma linha do tempo, então nunca descola das horas)
      const sun = sec.querySelector('.ix-sun'), sg = sec.querySelector('.ix-sun-glow'), arcPath = sec.querySelector('.ix-sunarc path:not(.ix-sunarc-h)');
      const L = arcPath.getTotalLength();
      const cols = ['#f2c46b', '#ee9a3c', '#e0713a'];
      const mix = (a, b, k) => { const h = x => [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16)); const A = h(a), B = h(b); return '#' + A.map((v, j) => Math.round(v + (B[j] - v) * k).toString(16).padStart(2, '0')).join(''); };
      const place = tt => {
        const f = Math.max(0, Math.min(1, tt / 6.2)), pt = arcPath.getPointAtLength(L * f);
        sun.setAttribute('cx', pt.x); sun.setAttribute('cy', pt.y); sg.setAttribute('cx', pt.x); sg.setAttribute('cy', pt.y);
        const moon = f > 0.86; sun.classList.toggle('is-moon', moon);
        sun.style.fill = moon ? '' : f < 0.5 ? mix(cols[0], cols[1], f / 0.5) : mix(cols[1], cols[2], (f - 0.5) / 0.36);
        sg.style.opacity = moon ? 0.35 : 1;
      };
      place(0);
      const label = () => {
        const p = t.progress() * t.duration();
        const el = scenes[Math.max(0, Math.min(scenes.length - 1, Math.floor((p + 0.2) / 2)))];
        if (clock.textContent !== el.dataset.time) clock.textContent = el.dataset.time;
      };
      t.eventCallback('onUpdate', () => { label(); place(t.time()); });
    };

    // Galeria horizontal: pin + scrub
    const galeria = (maxPct, scrub) => {
      const track = document.querySelector('.ix-gal-track');
      const dist = () => track.scrollWidth - innerWidth;
      const len = () => maxPct ? Math.min(dist(), innerHeight * maxPct / 100) : dist();
      gsap.to(track, { x: () => -dist(), ease: 'none',
        scrollTrigger: { ...pinBase, trigger: '.ix-galeria', start: 'center center', end: () => '+=' + len(), pin: true, scrub } });
    };

    mm.add('(min-width: 901px)', () => {
      casa(2 * 70, 0.6);

      // Coleção: a foto abre de ~60% da largura até quase a tela inteira (clip-path)
      gsap.utils.toArray('.ix-cat').forEach((cat, i) => {
        const fr = cat.querySelector('.ix-cat-frame'), img = fr.querySelector('img');
        const left = i % 2 === 1;
        const from = left ? 'inset(11vh 36vw 11vh 4vw)' : 'inset(11vh 4vw 11vh 36vw)';
        gsap.set(fr, { clipPath: from });
        gsap.timeline({ defaults: { ease: 'none' },
          scrollTrigger: { ...pinBase, trigger: cat, start: 'top top', end: '+=100%', pin: true, scrub: 0.6 } })
          .to(fr, { clipPath: 'inset(1.5vh 1vw 1.5vh 1vw)', ease: 'power2.inOut', duration: 1 })
          .fromTo(img, { scale: 1.16 }, { scale: 1, duration: 1 }, 0)
          .to(cat, { '--o': 1, duration: 0.6 }, 0.25)
          .to({}, { duration: 0.35 });
      });

      dia(4 * 90, 0.6, false);
      galeria(0, 0.6);
    });

    mm.add('(max-width: 900px)', () => {
      casa(3 * 50, true);

      // Coleção: a foto cresce de 80% a 100% da largura enquanto passa pela tela (sem pin)
      gsap.utils.toArray('.ix-cat').forEach(cat => {
        const fr = cat.querySelector('.ix-cat-frame'), img = fr.querySelector('img');
        gsap.set(fr, { clipPath: 'inset(0 10% 0 10%)' });
        const st = { trigger: cat, start: 'top 85%', end: 'top 20%', scrub: 0.6, invalidateOnRefresh: true };
        gsap.to(fr, { clipPath: 'inset(0 0% 0 0%)', ease: 'none', scrollTrigger: st });
        gsap.fromTo(img, { scale: 1.14 }, { scale: 1, ease: 'none', scrollTrigger: { ...st } });
      });

      dia(200, true, true);
      galeria(200, true);
    });

    // Experiências: entrada discreta
    gsap.utils.toArray('.ix-exp-img').forEach(el => {
      gsap.from(el, { clipPath: 'inset(0 0 100% 0)', duration: 1.4, ease: 'expo.inOut', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
    });
  });
})();
