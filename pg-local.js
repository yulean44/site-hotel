/* Localização: mapa MapLibre GL nas cores do site, com fallback para o iframe do Google */
(function () {
  var box = document.getElementById('lc-map');
  if (!box) return;
  var frame = box.parentNode;
  var LAT = parseFloat(box.dataset.lat), LNG = parseFloat(box.dataset.lng);
  var STYLE = 'https://tiles.openfreemap.org/styles/positron';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var CREAM = '#fbf7ee', CREAM2 = '#f3ecdf', CREAM3 = '#e9e0cf', NAVY = '#0b3347', TEXT = '#5f6b6c';
  var done = false, failed = false, map = null, timer = null;

  function fallback() {
    if (failed || done) return;
    failed = true;
    clearTimeout(timer);
    try { if (map) map.remove(); } catch (e) {}
    var ns = frame.querySelector('noscript');
    var src = '';
    if (ns) { var m = /src="([^"]+)"/.exec(ns.textContent || ns.innerHTML); if (m) src = m[1].replace(/&amp;/g, '&'); }
    if (!src) src = 'https://www.google.com/maps?q=' + LAT + ',' + LNG + '&output=embed';
    box.remove();
    var f = document.createElement('iframe');
    f.className = 'lc-map-iframe';
    f.title = 'Mapa do Hotel Vila Nova do Príncipe';
    f.loading = 'lazy';
    f.referrerPolicy = 'no-referrer-when-downgrade';
    f.src = src;
    frame.appendChild(f);
  }

  function hasWebGL() {
    try { var c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; }
  }

  function load(src, cb) { var s = document.createElement('script'); s.src = src; s.onload = cb; s.onerror = fallback; document.head.appendChild(s); }

  function recolor(style) {
    style.layers.forEach(function (l) {
      var id = l.id, t = l.type, p = (l.paint = l.paint || {});
      function set(k, v) { p[k] = v; }
      if (t === 'background') { set('background-color', CREAM); return; }
      if (t === 'fill' || t === 'fill-extrusion') {
        var c = CREAM2;
        if (/water/.test(id)) c = NAVY;
        else if (/park|wood|forest|grass|green|landcover|nature|garden/.test(id)) c = '#e7ecd9';
        else if (/building/.test(id)) { c = CREAM3; if (t === 'fill-extrusion') set('fill-extrusion-opacity', 0.9); }
        else if (/aeroway|airport/.test(id)) c = CREAM3;
        else if (/residential|landuse/.test(id)) c = CREAM2;
        if (t === 'fill-extrusion') set('fill-extrusion-color', c);
        else { set('fill-color', c); if (/water/.test(id)) set('fill-opacity', 0.82); }
        if (p['fill-outline-color'] !== undefined) delete p['fill-outline-color'];
        return;
      }
      if (t === 'line') {
        if (/water/.test(id)) { set('line-color', NAVY); set('line-opacity', 0.7); }
        else if (/boundary|admin/.test(id)) { set('line-color', '#a88b63'); set('line-opacity', 0.5); }
        else if (/casing/.test(id)) set('line-color', '#d8cdb7');
        else if (/rail|transit/.test(id)) set('line-color', '#d8cdb7');
        else if (/path|pedestrian|track|footway/.test(id)) set('line-color', '#d8cdb7');
        else if (/building/.test(id)) set('line-color', '#d8cdb7');
        else set('line-color', '#fffdf8');
        return;
      }
      if (t === 'symbol') {
        set('text-color', TEXT); set('text-halo-color', CREAM); set('text-halo-width', 1.4);
        return;
      }
    });
    return style;
  }

  function buildPin() {
    var el = document.createElement('button');
    el.type = 'button';
    el.className = 'lc-pin';
    el.setAttribute('aria-label', 'Hotel Vila Nova do Príncipe: abrir detalhes');
    el.innerHTML = '<span class="lc-pin-pulse"></span><span class="lc-pin-drop"><span class="lc-pin-body"></span><span class="lc-pin-logo"><img src="assets/images/logo-hotel-vila-nova.png" alt="" width="28" height="28"></span></span>';
    return el;
  }

  function popupNode() {
    var d = document.createElement('div');
    d.innerHTML = '<p class="lc-pop-name">Hotel Vila Nova do Príncipe</p><p class="lc-pop-addr">Praça da Catedral, 129<br>Centro, Caetité, Bahia</p>' +
      '<a class="lc-pop-btn" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent('Praça da Catedral, 129 - Centro - Caetité - Bahia - Hotel Vila Nova do Príncipe') + '">Como chegar</a>';
    return d;
  }

  function init() {
    if (failed) return;
    var s = document.createElement('link'); s.rel = 'stylesheet'; s.href = 'assets/vendor/maplibre-gl.css'; document.head.appendChild(s);
    load('assets/vendor/maplibre-gl.js', function () {
      if (failed) return;
      timer = setTimeout(fallback, 8000);
      fetch(STYLE).then(function (r) { if (!r.ok) throw new Error('style'); return r.json(); }).then(function (style) {
        if (failed) return;
        recolor(style);
        map = new maplibregl.Map({
          container: box, style: style, center: [LNG, LAT],
          zoom: reduce ? 16.5 : 13, pitch: reduce ? 45 : 0, bearing: 0,
          cooperativeGestures: true, attributionControl: false, fadeDuration: reduce ? 0 : 300,
          locale: { 'CooperativeGesturesHandler.WindowsHelpText': 'Use Ctrl + rolagem para ampliar o mapa', 'CooperativeGesturesHandler.MacHelpText': 'Use ⌘ + rolagem para ampliar o mapa', 'CooperativeGesturesHandler.MobileHelpText': 'Use dois dedos para mover o mapa' }
        });
        map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'bottom-right');
        map.addControl(new maplibregl.AttributionControl({ compact: true }), 'bottom-right');
        map.on('error', function (e) { if (!done && e && e.error && !/glyph|sprite/i.test(String(e.error.message))) fallback(); });
        var pin = buildPin();
        var popup = new maplibregl.Popup({ anchor: 'bottom', offset: [0, -66], closeButton: true, maxWidth: '300px' }).setDOMContent(popupNode());
        var marker = new maplibregl.Marker({ element: pin, anchor: 'bottom' }).setLngLat([LNG, LAT]).setPopup(popup).addTo(map);
        pin.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); marker.togglePopup(); } });
        pin.addEventListener('click', function (e) { if (e.detail === 0) e.stopPropagation(); });
        popup.on('open', function () { map.easeTo({ center: [LNG, LAT], offset: [0, 100], duration: reduce ? 0 : 500, essential: true }); });
        map.once('load', function () {
          done = true; clearTimeout(timer);
          var at = box.querySelector('.maplibregl-ctrl-attrib'); if (at) { at.removeAttribute('open'); at.classList.remove('maplibregl-compact-show'); }
          pin.classList.add('is-in');
          if (!reduce) map.flyTo({ center: [LNG, LAT], zoom: 16.5, pitch: 45, duration: 3200, essential: false, curve: 1.3 });
        });
      }).catch(fallback);
    });
  }

  if (!hasWebGL()) { fallback(); return; }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) { io.disconnect(); init(); }
    }, { rootMargin: '200px 0px', threshold: 0.1 });
    io.observe(frame);
  } else init();
})();
