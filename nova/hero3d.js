/* Abertura 3D do Hotel Vila Nova do Príncipe
   Fotos reais + mapas de profundidade (Depth Anything V2) renderizados em WebGL.
   A câmera "entra" em cada cena: o que está perto cresce e se desloca mais que o fundo,
   criando profundidade real. Nítido em qualquer tela porque usa as fotos originais, não vídeo.
   Uso: <div data-hero3d><canvas></canvas><img class="hero3d-fallback" ...></div> */
(() => {
  const host = document.querySelector('[data-hero3d]');
  if (!host) return;
  const canvas = host.querySelector('canvas');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gl = canvas && canvas.getContext('webgl', { antialias: false, alpha: false, premultipliedAlpha: false, powerPreference: 'high-performance' });
  if (!gl || reduce) { host.classList.add('is-static'); return; }

  const BASE = 'assets/images/profundidade/';
  // foco: ponto da foto para onde a câmera caminha; dir: 1 aproxima, -1 afasta; sway: balanço lateral
  const SCENES = [
    { k: 'piscina-dia',   focus: [0.52, 0.55], dir: 1,  sway: 1,  str: 0.75 },
    { k: 'fachada',       focus: [0.40, 0.45], dir: 1,  sway: -1, str: 0.8 },
    { k: 'sala',          focus: [0.45, 0.60], dir: 1,  sway: 1,  str: 0.55 },
    { k: 'restaurante',   focus: [0.50, 0.50], dir: 1,  sway: -1, str: 0.8 },
    { k: 'predio',        focus: [0.50, 0.42], dir: -1, sway: 1,  str: 0.9 },
    { k: 'piscina-noite', focus: [0.50, 0.40], dir: 1,  sway: -1, str: 0.8 },
  ];
  const DUR = 6.5, FADE = 1.4;

  const vs = `attribute vec2 p; varying vec2 v; void main(){ v = p*0.5+0.5; v.y = 1.0-v.y; gl_Position = vec4(p,0.,1.); }`;
  const fs = `precision highp float;
  varying vec2 v;
  uniform sampler2D cA, dA, cB, dB;
  uniform vec2 res, sizeA, sizeB, focA, focB, ptr;
  uniform float tA, tB, mixAB, dirA, dirB, swayA, swayB, strA, strB;
  vec2 cover(vec2 uv, vec2 img){
    float rs = res.x/res.y, ri = img.x/img.y;
    vec2 s = rs > ri ? vec2(1.0, ri/rs) : vec2(rs/ri, 1.0);
    return (uv-0.5)*s + 0.5;
  }
  vec4 scene(sampler2D c, sampler2D d, vec2 img, vec2 foc, float t, float dir, float sway, float st){
    vec2 uv = cover(v, img);
    float e = t*t*(3.0-2.0*t);                         // suaviza início e fim
    float z = (dir > 0.0 ? mix(0.0, 0.11, e) : mix(0.11, 0.0, e));
    vec2 cam = (vec2(sway*(e-0.5)*0.022, 0.0) + ptr*0.008)*st;
    // marcha de paralaxe: procura a profundidade correta em poucas iterações
    float depth = texture2D(d, uv).r;
    vec2 q = uv;
    for (int i = 0; i < 4; i++){
      float s = 1.0 + z*(0.5 + depth*0.6*st);
      q = foc + (uv - foc)/s - cam*(depth - 0.35);
      depth = texture2D(d, q).r;
    }
    q = clamp(q, 0.001, 0.999);
    return texture2D(c, q);
  }
  void main(){
    vec4 a = scene(cA, dA, sizeA, focA, tA, dirA, swayA, strA);
    vec4 b = scene(cB, dB, sizeB, focB, tB, dirB, swayB, strB);
    // transição: o que está perto aparece primeiro (dissolve guiado pela profundidade)
    float dep = texture2D(dB, cover(v, sizeB)).r;
    float m = smoothstep(0.0, 1.0, clamp(mixAB*1.6 - (1.0-dep)*0.6, 0.0, 1.0));
    vec3 col = mix(a.rgb, b.rgb, m);
    // vinheta suave
    float vg = smoothstep(1.25, 0.35, length((v-0.5)*vec2(1.1,1.0)));
    gl_FragColor = vec4(col*mix(0.82,1.0,vg), 1.0);
  }`;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(o); return o; };
  let prog;
  try {
    prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(prog); gl.useProgram(prog);
  } catch (e) { console.warn(e); host.classList.add('is-static'); return; }
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(prog, n);
  const u = Object.fromEntries(['cA','dA','cB','dB','res','sizeA','sizeB','focA','focB','ptr','tA','tB','mixAB','dirA','dirB','swayA','swayB','strA','strB'].map(n => [n, U(n)]));
  [['cA',0],['dA',1],['cB',2],['dB',3]].forEach(([n,i]) => gl.uniform1i(u[n], i));

  const maxTex = Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE), innerWidth < 800 ? 2560 : 4096);
  const loadImg = src => new Promise((ok, no) => { const i = new Image(); i.decoding = 'async'; i.onload = () => ok(i); i.onerror = no; i.src = src; });
  const tex = img => {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    let src = img;
    if (Math.max(img.width, img.height) > maxTex) {
      const c = document.createElement('canvas'), s = maxTex / Math.max(img.width, img.height);
      c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); src = c;
    }
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  };
  // libera da memória da placa de vídeo a cena que já passou (importante no iPhone)
  const free = s => { if (!s.ready) return; gl.deleteTexture(s.c); gl.deleteTexture(s.d); s.ready = false; s.loading = null; };
  const scenes = SCENES.map(s => ({ ...s, ready: false }));
  const load = async s => {
    if (s.loading) return s.loading;
    s.loading = Promise.all([loadImg(BASE + s.k + '.webp'), loadImg(BASE + s.k + '-d.webp')]).then(([c, d]) => {
      s.c = tex(c); s.d = tex(d); s.size = [c.width, c.height]; s.ready = true;
    });
    return s.loading;
  };

  // tamanho do canvas (DPR limitado para manter fluidez no celular)
  const resize = () => {
    const dpr = Math.min(devicePixelRatio || 1, innerWidth < 800 ? 2 : 1.75);
    const w = Math.round(host.clientWidth * dpr), h = Math.round(host.clientHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
    gl.uniform2f(u.res, w, h);
  };
  addEventListener('resize', resize, { passive: true }); resize();

  // ponteiro e giroscópio (celular) movem levemente a câmera
  let px = 0, py = 0, tx = 0, ty = 0;
  addEventListener('pointermove', e => { tx = (e.clientX / innerWidth - 0.5) * 2; ty = (e.clientY / innerHeight - 0.5) * 2; }, { passive: true });
  addEventListener('deviceorientation', e => { if (e.gamma != null) { tx = Math.max(-1, Math.min(1, e.gamma / 25)); ty = Math.max(-1, Math.min(1, (e.beta - 45) / 25)); } }, { passive: true });

  let idx = 0, start = 0, running = true, visible = true, raf = 0;
  const bind = (s, unitC, unitD) => { gl.activeTexture(gl.TEXTURE0 + unitC); gl.bindTexture(gl.TEXTURE_2D, s.c); gl.activeTexture(gl.TEXTURE0 + unitD); gl.bindTexture(gl.TEXTURE_2D, s.d); };
  const frame = now => {
    raf = 0;
    if (!running || !visible) return;
    if ((now - start) / 1000 >= DUR && scenes[(idx + 1) % scenes.length].ready) {
      const old = scenes[idx]; idx = (idx + 1) % scenes.length; start = now - (FADE * 1000);
      host.dataset.scene = scenes[idx].k; free(old); load(scenes[(idx + 1) % scenes.length]);
    }
    const t = (now - start) / 1000;
    const a = scenes[idx], b = scenes[(idx + 1) % scenes.length];
    if (!b.ready) load(b);
    const fadeStart = DUR - FADE;
    let mixAB = 0, tB = 0;
    if (t > fadeStart && b.ready) { mixAB = Math.min(1, (t - fadeStart) / FADE); tB = (t - fadeStart) / DUR; }
    px += (tx - px) * 0.05; py += (ty - py) * 0.05;
    bind(a, 0, 1); bind(b.ready ? b : a, 2, 3);
    gl.uniform2f(u.sizeA, a.size[0], a.size[1]); gl.uniform2f(u.sizeB, (b.ready ? b : a).size[0], (b.ready ? b : a).size[1]);
    gl.uniform2f(u.focA, a.focus[0], a.focus[1]); gl.uniform2f(u.focB, b.focus[0], b.focus[1]);
    gl.uniform1f(u.tA, Math.min(1, t / DUR)); gl.uniform1f(u.tB, tB);
    gl.uniform1f(u.dirA, a.dir); gl.uniform1f(u.dirB, b.dir);
    gl.uniform1f(u.swayA, a.sway); gl.uniform1f(u.swayB, b.sway);
    gl.uniform1f(u.strA, a.str); gl.uniform1f(u.strB, b.str);
    gl.uniform1f(u.mixAB, mixAB); gl.uniform2f(u.ptr, px, py);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    raf = requestAnimationFrame(frame);
  };
  const go = () => { if (!raf && running && visible) raf = requestAnimationFrame(frame); };
  // pausa fora da tela e com a aba escondida (bateria)
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; go(); }).observe(host);
  document.addEventListener('visibilitychange', () => { running = !document.hidden; go(); });

  load(scenes[0]).then(() => {
    host.classList.add('is-ready'); host.dataset.scene = scenes[0].k;
    start = performance.now(); go();
    load(scenes[1]);
  }).catch(() => host.classList.add('is-static'));
})();
