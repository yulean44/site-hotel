/* Abertura 3D do Hotel Vila Nova do Príncipe (Three.js)
   Fotos reais + mapas de profundidade (Depth Anything V2). Cada foto vira uma malha plana subdividida,
   deslocada pelo mapa de profundidade no vertex shader; a câmera perspectiva avança e faz um leve arco,
   então o que está perto realmente se afasta do fundo (paralaxe 3D de verdade).
   Extras: poeira dourada (dia) / vaga-lumes (noite), reflexo ondulando na água da piscina-noite,
   transição por dissolve guiado pela profundidade. Fallback: imagem estática.
   Uso: <div data-hero3d><img class="hero3d-fallback"><canvas></canvas></div> */
(async () => {
  const host = document.querySelector('[data-hero3d]');
  if (!host) return;
  const canvas = host.querySelector('canvas');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stat = () => host.classList.add('is-static');
  if (!canvas || reduce) return stat();

  // Primeiro desenho com a foto estática (LCP); só depois do evento load, e com o navegador ocioso,
  // baixa Three.js e as texturas. O visual é o mesmo: o canvas entra em fade sobre a foto quando fica pronto.
  await new Promise(ok => {
    const idle = () => (window.requestIdleCallback ? requestIdleCallback(ok, { timeout: 1500 }) : setTimeout(ok, 300));
    document.readyState === 'complete' ? idle() : addEventListener('load', idle, { once: true });
  });

  let THREE;
  try { THREE = await import('./assets/vendor/three.module.min.js'); } catch (e) { console.warn(e); return stat(); }

  const Q = new URLSearchParams(location.search);          // ?h3dscene=2&h3dt=1.5 congela uma cena (teste)
  const FREEZE = Q.has('h3dt'), NOADAPT = Q.has('h3dt') || Q.get('h3d') === 'hq';
  const mobile = innerWidth < 800;
  const BASE = 'assets/images/profundidade/';
  // focus: ponto da foto para onde a câmera caminha; dir: 1 aproxima, -1 afasta; sway: balanço lateral
  // str: força do relevo (menor onde há objetos finos); dust: nível das partículas
  const SCENES = [
    { k: 'piscina-dia',   focus: [0.52, 0.55], dir: 1,  sway: 1,  str: 0.75, dust: 1.0 },
    { k: 'fachada',       focus: [0.40, 0.45], dir: 1,  sway: -1, str: 0.8,  dust: 0.8 },
    { k: 'sala',          focus: [0.45, 0.60], dir: 1,  sway: 1,  str: 0.55, dust: 0.5 },
    { k: 'restaurante',   focus: [0.50, 0.50], dir: 1,  sway: -1, str: 0.8,  dust: 0.4 },
    { k: 'predio',        focus: [0.50, 0.42], dir: -1, sway: 1,  str: 0.9,  dust: 0.8 },
    { k: 'piscina-noite', focus: [0.50, 0.40], dir: 1,  sway: -1, str: 0.8,  dust: 1.0, night: true },
  ];
  const DUR = 6.5, FADE = 1.4;
  const FOV = 30, DIST = 0.5 / Math.tan(FOV * Math.PI / 360);   // altura visível no plano z=0 é 1
  const RELIEF = 0.2, OVERSCAN = 1.05, ZOOM = 0.1;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' });
  } catch (e) { console.warn(e); return stat(); }
  const caps = renderer.capabilities;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.autoClear = false;
  renderer.setClearColor(0x0b1424, 1);
  const maxAniso = caps.getMaxAnisotropy();
  const maxTex = Math.min(caps.maxTextureSize, mobile ? 2560 : 4096);

  // qualidade: 0 máxima, 1 média, 2 mínima (reduz subdivisão, partículas e resolução)
  const SEGS = mobile ? [160, 112, 72] : [256, 176, 112];
  const PARTS = mobile ? [120, 70, 30] : [260, 150, 60];
  const DPR = mobile ? 2 : 1.75;
  let level = (caps.maxTextureSize < 4096 || caps.maxVertexTextures < 4) ? 1 : 0;

  // ---------- shaders ----------
  const vert = /* glsl */`
    uniform sampler2D uD; uniform float uRelief, uLod, uTexel;
    varying vec2 vUv; varying float vH;
    void main(){
      vUv = uv;
      // profundidade suavizada (5 amostras em mip mais borrado): evita rasgar lustres, madeiras e bordas
      float d = textureLod(uD, uv, uLod).r * 0.4
              + textureLod(uD, uv + vec2(uTexel, 0.0), uLod).r * 0.15
              + textureLod(uD, uv - vec2(uTexel, 0.0), uLod).r * 0.15
              + textureLod(uD, uv + vec2(0.0, uTexel), uLod).r * 0.15
              + textureLod(uD, uv - vec2(0.0, uTexel), uLod).r * 0.15;
      vH = d;
      vec3 p = position; p.z = (d - 0.35) * uRelief;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
    }`;
  const frag = /* glsl */`
    uniform sampler2D uC, uD; uniform vec2 uRes;
    uniform float uMix, uTime, uWater, uIsB;
    varying vec2 vUv; varying float vH;
    void main(){
      vec2 uv = vUv;
      float dep = texture2D(uD, uv).r;
      // reflexo na água: só metade inferior e onde a profundidade é média/baixa; bem sutil
      float wm = uWater * smoothstep(0.55, 0.30, uv.y) * (1.0 - smoothstep(0.30, 0.65, dep));
      float wv = 0.0;
      if (wm > 0.0) {
        wv = sin(uv.y * 190.0 + uTime * 1.5 + sin(uv.x * 26.0 + uTime * 0.7) * 2.0);
        uv.x += wv * 0.0012 * wm;
        uv.y += cos(uv.x * 130.0 - uTime * 1.1) * 0.0006 * wm;
      }
      // onde a malha estica (salto de profundidade), usa mip mais suave para esconder o esticado
      float g = fwidth(vH);
      float bias = clamp(g * 70.0 - 0.6, 0.0, 2.5);
      vec3 col = texture2D(uC, uv, bias).rgb;
      col *= 1.0 + wv * 0.035 * wm;
      vec2 s = gl_FragCoord.xy / uRes;
      float vg = smoothstep(1.25, 0.35, length((s - 0.5) * vec2(1.1, 1.0)));
      col *= mix(0.66, 1.0, vg);                         // vinheta (valor em espaço linear)
      float a = 1.0;
      if (uIsB > 0.5) a = smoothstep(0.0, 1.0, clamp(uMix * 1.6 - (1.0 - dep) * 0.6, 0.0, 1.0));
      gl_FragColor = vec4(col, a);
      #include <colorspace_fragment>
    }`;

  const pvert = /* glsl */`
    attribute vec4 aSeed; attribute float aSize;
    uniform float uTime, uNight, uAmt, uPr, uAspect;
    varying float vA; varying vec3 vCol;
    void main(){
      float t = uTime;
      float W = uAspect * 1.15, H = 1.15;
      // poeira de dia: sobe devagar em diagonal; vaga-lume de noite: vagueia em torno do ponto
      vec2 dust = vec2(fract(aSeed.x + t * (0.004 + aSeed.w * 0.006)) - 0.5,
                       fract(aSeed.y + t * (0.006 + aSeed.w * 0.010)) - 0.5);
      dust.x += sin(t * 0.3 + aSeed.z * 20.0) * 0.015;
      vec2 fly = vec2(aSeed.x - 0.5, (aSeed.y - 0.5) * 0.8 - 0.06)
               + vec2(sin(t * 0.35 * (0.6 + aSeed.w) + aSeed.z * 30.0), cos(t * 0.28 * (0.6 + aSeed.w) + aSeed.z * 17.0)) * 0.035;
      vec2 xy = mix(dust, fly, uNight) * vec2(W, H);
      vec3 p = vec3(xy, 0.05 + aSeed.z * 0.16);
      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      gl_Position = projectionMatrix * mv;
      gl_PointSize = aSize * uPr * (1.8 / -mv.z) * mix(1.0, 0.9, uNight);
      float tw = mix(0.5 + 0.5 * sin(t * (0.5 + aSeed.w * 1.2) + aSeed.z * 40.0),
                     pow(0.5 + 0.5 * sin(t * (1.0 + aSeed.w * 2.0) + aSeed.z * 40.0), 2.0), uNight);
      // de dia concentra a poeira no feixe de sol (canto superior direito)
      float beam = mix(clamp(0.25 + (xy.x / W + xy.y / H) * 1.1, 0.0, 1.0), 1.0, uNight);
      // some perto das bordas do campo
      float edge = smoothstep(0.5, 0.42, abs(xy.x / W)) * smoothstep(0.5, 0.42, abs(xy.y / H));
      vA = tw * beam * edge * uAmt * mix(0.55, 0.9, uNight);
      vCol = mix(vec3(1.0, 0.86, 0.55), vec3(1.0, 0.68, 0.32), uNight);
    }`;
  const pfrag = /* glsl */`
    varying float vA; varying vec3 vCol;
    void main(){
      float r = length(gl_PointCoord - 0.5) * 2.0;
      float a = exp(-r * r * 3.5) * step(r, 1.0);
      gl_FragColor = vec4(vCol * a * vA, 1.0);          // aditivo
    }`;

  // ---------- cena Three ----------
  const cams = [0, 1].map(() => new THREE.PerspectiveCamera(FOV, 1, 0.05, 20));
  const geoms = {};
  const getGeom = n => geoms[n] || (geoms[n] = new THREE.PlaneGeometry(1, 1, n, n));
  const mkMat = isB => new THREE.ShaderMaterial({
    vertexShader: vert, fragmentShader: frag, transparent: isB, depthTest: false, depthWrite: false,
    uniforms: { uC: { value: null }, uD: { value: null }, uRes: { value: new THREE.Vector2(1, 1) },
      uRelief: { value: 0 }, uLod: { value: 2 }, uTexel: { value: 0.002 }, uMix: { value: 0 }, uTime: { value: 0 },
      uWater: { value: 0 }, uIsB: { value: isB ? 1 : 0 } },
  });
  const slots = [0, 1].map(i => {
    const sc = new THREE.Scene(), mat = mkMat(i === 1), mesh = new THREE.Mesh(getGeom(SEGS[level]), mat);
    mesh.frustumCulled = false; mesh.visible = false; sc.add(mesh);
    return { sc, mat, mesh, cam: cams[i] };
  });

  const MAXP = PARTS[0];
  const pgeo = new THREE.BufferGeometry();
  const seeds = new Float32Array(MAXP * 4), sizes = new Float32Array(MAXP);
  for (let i = 0; i < MAXP; i++) {
    for (let j = 0; j < 4; j++) seeds[i * 4 + j] = Math.random();
    sizes[i] = 2.5 + Math.pow(Math.random(), 2.2) * 5.5;
  }
  pgeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(MAXP * 3), 3));
  pgeo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 4));
  pgeo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  pgeo.setDrawRange(0, PARTS[level]);
  const pmat = new THREE.ShaderMaterial({
    vertexShader: pvert, fragmentShader: pfrag, transparent: true, depthTest: false, depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uNight: { value: 0 }, uAmt: { value: 0 }, uPr: { value: 1 }, uAspect: { value: 1.6 } },
  });
  const points = new THREE.Points(pgeo, pmat); points.frustumCulled = false;
  const pscene = new THREE.Scene(); pscene.add(points);

  // ---------- texturas ----------
  const loadImg = src => new Promise((ok, no) => { const i = new Image(); i.decoding = 'async'; i.onload = () => ok(i); i.onerror = no; i.src = src; });
  const mkTex = (img, color) => {
    let src = img;
    if (Math.max(img.width, img.height) > maxTex) {
      const c = document.createElement('canvas'), s = maxTex / Math.max(img.width, img.height);
      c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); src = c;
    }
    const t = new THREE.Texture(src);
    t.colorSpace = color ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    t.generateMipmaps = true;
    t.minFilter = THREE.LinearMipmapLinearFilter;      // mipmap + anisotropia: nítido sem serrilhar
    t.magFilter = THREE.LinearFilter;
    t.anisotropy = maxAniso;
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    t.needsUpdate = true;
    return t;
  };
  const scenes = SCENES.map(s => ({ ...s, ready: false }));
  const load = s => s.loading || (s.loading = Promise.all([loadImg(BASE + s.k + '.webp'), loadImg(BASE + s.k + '-d.webp')]).then(([c, d]) => {
    s.c = mkTex(c, true); s.d = mkTex(d, false); s.size = [c.width, c.height]; s.dsize = [d.width, d.height]; s.ready = true;
  }));
  // libera da memória da placa de vídeo a cena que já passou (importante no iPhone)
  const free = s => { if (!s.ready) return; s.c.dispose(); s.d.dispose(); s.c.image = s.d.image = null; s.c = s.d = null; s.ready = false; s.loading = null; };

  // ---------- tamanho ----------
  let W = 1, Hh = 1, dpr = 1;
  const resize = () => {
    dpr = Math.min(devicePixelRatio || 1, DPR) * (level === 2 ? 0.8 : 1);
    W = Math.max(1, host.clientWidth); Hh = Math.max(1, host.clientHeight);
    renderer.setPixelRatio(dpr); renderer.setSize(W, Hh, false);
    const bw = Math.round(W * dpr), bh = Math.round(Hh * dpr);
    cams.forEach(c => { c.aspect = W / Hh; c.updateProjectionMatrix(); });
    slots.forEach(s => s.mat.uniforms.uRes.value.set(bw, bh));
    pmat.uniforms.uPr.value = dpr * Math.min(1.2, Math.max(0.7, Hh / 900));
    pmat.uniforms.uAspect.value = W / Hh;
  };
  addEventListener('resize', resize, { passive: true }); resize();

  // ponteiro e giroscópio (celular) movem levemente a câmera
  let px = 0, py = 0, tx = 0, ty = 0;
  addEventListener('pointermove', e => { tx = (e.clientX / innerWidth - 0.5) * 2; ty = (e.clientY / innerHeight - 0.5) * 2; }, { passive: true });
  addEventListener('deviceorientation', e => { if (e.gamma != null) { tx = Math.max(-1, Math.min(1, e.gamma / 25)); ty = Math.max(-1, Math.min(1, (e.beta - 45) / 25)); } }, { passive: true });

  // coloca a foto na malha (cobre a tela, como object-fit: cover) e a câmera na pose do instante t
  const setup = (slot, s) => {
    const aspect = W / Hh, ia = s.size[0] / s.size[1];
    const [pw, ph] = aspect > ia ? [aspect, aspect / ia] : [ia, 1];
    slot.mesh.scale.set(pw * OVERSCAN, ph * OVERSCAN, 1);
    slot.pw = pw * OVERSCAN; slot.ph = ph * OVERSCAN;
    const u = slot.mat.uniforms;
    u.uC.value = s.c; u.uD.value = s.d;
    u.uRelief.value = RELIEF * s.str;
    const segs = SEGS[level];
    u.uTexel.value = 0.6 / segs;
    u.uLod.value = Math.max(0, Math.log2(Math.max(s.dsize[0], s.dsize[1]) / segs) - 0.5);
    u.uWater.value = s.night ? 1 : 0;
    slot.mesh.geometry = getGeom(segs);
    slot.s = s;
  };
  const pose = (slot, tt) => {
    const s = slot.s, cam = slot.cam;
    const e0 = Math.min(1, Math.max(0, tt)), e = e0 * e0 * (3 - 2 * e0);
    const ee = s.dir > 0 ? e : 1 - e, c = ZOOM * ee;
    // câmera avança ao longo do raio até o ponto de foco (o foco fica parado na tela)
    const fx = (s.focus[0] - 0.5) * slot.pw, fy = (0.5 - s.focus[1]) * slot.ph, k = c / DIST;
    const bx = fx * k, by = fy * k;
    // arco lateral + ponteiro
    const ox = s.sway * (e - 0.5) * 0.075 + px * 0.045;
    const oy = Math.sin(Math.PI * e) * 0.012 * s.sway + py * 0.03;
    cam.position.set(bx + ox, by + oy, DIST - c);
    cam.lookAt(bx, by, 0);
  };

  // ---------- laço ----------
  let idx = Math.max(0, Math.min(scenes.length - 1, +(Q.get('h3dscene') || 0))), start = 0, running = true, visible = true, raf = 0;
  let amt = 0, night = 0, bound = [null, null];
  let last = 0, acc = 0, nfr = 0, warm = 0, simT = 0;
  const frame = now => {
    raf = 0;
    if (!running || !visible) return;
    if (!scenes[idx].ready) { raf = requestAnimationFrame(frame); return; }
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 0.016; last = now; simT += dt;
    // adaptação automática: FPS < 40 por 2s reduz subdivisão, partículas e resolução
    if (!NOADAPT && level < 2) {
      warm += dt;
      if (warm > 3) { acc += dt; nfr++; if (acc >= 2) { if (nfr / acc < 40) { level++; applyLevel(); } acc = 0; nfr = 0; warm = 2; } }
    }
    const nextI = (idx + 1) % scenes.length;
    if (!FREEZE && (now - start) / 1000 >= DUR && scenes[nextI].ready) {
      const old = scenes[idx]; idx = nextI; start = now - FADE * 1000;
      host.dataset.scene = scenes[idx].k;
      // ao trocar, a cena B virou A: só libera a antiga depois de reatribuir as texturas
      bound = [null, null]; setTimeout(() => free(old), 0); load(scenes[(idx + 1) % scenes.length]);
    }
    const t = FREEZE ? +Q.get('h3dt') : (now - start) / 1000;
    const a = scenes[idx], b = scenes[(idx + 1) % scenes.length];
    if (!b.ready) load(b);
    const fadeStart = DUR - FADE;
    let mixAB = 0, tB = 0;
    if (t > fadeStart && b.ready) { mixAB = Math.min(1, (t - fadeStart) / FADE); tB = (t - fadeStart) / DUR; }
    px += (tx - px) * 0.05; py += (ty - py) * 0.05;

    if (bound[0] !== a) { setup(slots[0], a); bound[0] = a; }
    const showB = mixAB > 0 && b.ready;
    if (showB && bound[1] !== b) { setup(slots[1], b); bound[1] = b; }
    slots[0].mesh.visible = true; slots[1].mesh.visible = showB;
    pose(slots[0], Math.min(1, t / DUR)); if (showB) pose(slots[1], tB);
    slots.forEach(sl => { sl.mat.uniforms.uTime.value = simT; sl.mat.uniforms.uMix.value = mixAB; });

    // partículas: poeira de dia, vaga-lumes de noite; transição suave entre cenas
    const tgtAmt = a.dust * (1 - mixAB) + b.dust * mixAB * (showB ? 1 : 0), tgtNight = ((a.night ? 1 : 0) * (1 - mixAB) + (b.night && showB ? 1 : 0) * mixAB);
    amt += (tgtAmt - amt) * 0.08; night += (tgtNight - night) * 0.08;
    const pu = pmat.uniforms; pu.uTime.value = simT; pu.uAmt.value = amt; pu.uNight.value = night;

    renderer.clear();
    renderer.render(slots[0].sc, slots[0].cam);
    if (showB) renderer.render(slots[1].sc, slots[1].cam);
    points.position.set(0, 0, 0);
    renderer.render(pscene, slots[showB && mixAB > 0.5 ? 1 : 0].cam);
    raf = requestAnimationFrame(frame);
  };
  const applyLevel = () => {
    pgeo.setDrawRange(0, PARTS[level]);
    bound = [null, null];                       // refaz a malha com menos subdivisão
    resize();
  };
  const go = () => { if (!raf && running && visible) { last = 0; raf = requestAnimationFrame(frame); } };
  // pausa fora da tela e com a aba escondida (bateria)
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; go(); }).observe(host);
  document.addEventListener('visibilitychange', () => { running = !document.hidden; go(); });
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); stat(); });

  load(scenes[idx]).then(() => {
    host.classList.add('is-ready'); host.dataset.scene = scenes[idx].k;
    start = performance.now(); go();
    load(scenes[(idx + 1) % scenes.length]);
  }).catch(() => stat());
})();
