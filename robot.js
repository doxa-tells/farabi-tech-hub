/* Farabi Tech Hub: 3D-маскот с головой в форме буквы A (Three.js r147) */
(function () {
  if (!window.THREE) { window.__botFail = 1; return; }
  var started = false; setTimeout(function () { if (!started) window.__botFail = 1; }, 0);   // сцена не собралась: шторка её не ждёт
  var T = THREE, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var lite = matchMedia('(max-width: 860px)').matches || matchMedia('(pointer: coarse)').matches;   // телефон: без дорогого преломления, меньше пикселей

  /* ---------- материалы ---------- */
  var M = {
    violet: new T.MeshPhysicalMaterial({ color: 0x2f20e4, roughness: .28, metalness: 0, clearcoat: 1, clearcoatRoughness: .08, envMapIntensity: .16 }),
    accent: new T.MeshPhysicalMaterial({ color: 0x000000, roughness: .1, clearcoat: 1, clearcoatRoughness: .04, envMapIntensity: .1 }),
    frameV: new T.MeshPhysicalMaterial({ color: 0x2f20e4, roughness: .28, metalness: 0, clearcoat: 1, clearcoatRoughness: .08, envMapIntensity: .16 }),
    ghostC: new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .55 }),
    ghostM: new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .3 }),
    white: new T.MeshPhysicalMaterial({ color: 0xdcd9ea, roughness: .42, clearcoat: .6, clearcoatRoughness: .25, envMapIntensity: .42 }),
    dark: new T.MeshPhysicalMaterial({ color: 0x000000, roughness: .08, metalness: 0, clearcoat: 1, clearcoatRoughness: .03, envMapIntensity: .08 }),
    glow: new T.MeshBasicMaterial({ color: 0xffffff }),
    glowV: new T.MeshStandardMaterial({ color: 0x8f88ff, emissive: 0x6c63ff, emissiveIntensity: 2.2 }),
    metal: new T.MeshPhysicalMaterial({ color: 0x3a2bea, roughness: .22, metalness: .35, clearcoat: 1, clearcoatRoughness: .08, envMapIntensity: .45 }),
    rimM: new T.MeshPhysicalMaterial({ color: 0x6c63ff, roughness: .2, metalness: .6, clearcoat: 1, envMapIntensity: .6 }),
    steel: new T.MeshPhysicalMaterial({ color: 0xc8c8d4, roughness: .3, metalness: 1, envMapIntensity: 1.1 }),
    rubber: new T.MeshStandardMaterial({ color: 0x0b0914, roughness: .85 }),
    tick: new T.MeshBasicMaterial({ color: 0x2a2640, transparent: true, opacity: .9, depthWrite: false }),   // прозрачный материал не попадает в проход преломления: шкала не двоится
    ped: new T.MeshPhysicalMaterial({ color: 0xc6c2dc, roughness: .5, clearcoat: .4, envMapIntensity: .3 }),
    beam: new T.MeshBasicMaterial({ color: 0x8f88ff, transparent: true, opacity: .07, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }),
    bubble: new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0, transmission: .9, thickness: .1, ior: 1.33, transparent: true, opacity: .9, envMapIntensity: 1.5 }),
    glass: new T.MeshPhysicalMaterial({ color: 0xf6f4ff, transmission: 1, thickness: .45, ior: 1.42, roughness: .02, clearcoat: 1, clearcoatRoughness: .02, envMapIntensity: 1.35, specularIntensity: 1 }),
    glassBack: new T.MeshBasicMaterial({ color: 0xbdb6ff, transparent: true, opacity: .10, side: T.BackSide, depthWrite: false })
  };

  /* ---------- геометрия ---------- */
  function roundPoly(pts) {            // [[x,y,r],...]
    var s = new T.Shape(), n = pts.length;
    for (var i = 0; i < n; i++) {
      var p = pts[i], a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
      var ax = a[0] - p[0], ay = a[1] - p[1], bx = b[0] - p[0], by = b[1] - p[1];
      var la = Math.hypot(ax, ay), lb = Math.hypot(bx, by), r = Math.min(p[2] || 0, la / 2, lb / 2);
      var sx = p[0] + ax / la * r, sy = p[1] + ay / la * r, ex = p[0] + bx / lb * r, ey = p[1] + by / lb * r;
      if (i === 0) s.moveTo(sx, sy); else s.lineTo(sx, sy);
      if (r > 0) s.quadraticCurveTo(p[0], p[1], ex, ey);
    }
    s.closePath(); return s;
  }
  function ext(shape, depth, bevel) {
    var g = new T.ExtrudeGeometry(shape, { depth: depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 5, curveSegments: 18 });
    g.translate(0, 0, -depth / 2); return g;
  }
  function frameShape(m) {             // m = -1 | 1 (зеркало по X)
    var s = new T.Shape();
    s.moveTo(0, 1.1325);
    s.quadraticCurveTo(.123 * m, 1.1325, .246 * m, .915);       // скруглённая вершина
    s.lineTo(1.142 * m, -.672);                                  // к нижнему углу
    s.quadraticCurveTo(1.3 * m, -.95, .98 * m, -.95);
    s.lineTo(.40 * m, -.95);
    s.quadraticCurveTo(.32 * m, -.95, .32 * m, -.87);            // вырез между «ножками»
    s.lineTo(.32 * m, -.72);
    s.lineTo(.78 * m, -.72);
    s.quadraticCurveTo(.9 * m, -.72, .841 * m, -.616);           // внутренний контур
    s.lineTo(.1485 * m, .599);
    s.quadraticCurveTo(.074 * m, .73, 0, .73);
    s.closePath(); return s;
  }
  function mesh(g, mat, x, y, z) { var o = new T.Mesh(g, mat); o.position.set(x || 0, y || 0, z || 0); return o; }

  function aShape() {                 // цельный контур буквы A со скруглёнными углами
    return roundPoly([[0, 1.35, .46], [1.3, -.95, .34], [.32, -.95, .09], [.32, -.72, .05], [.9, -.72, .13], [0, .86, .2], [-.9, -.72, .13], [-.32, -.72, .05], [-.32, -.95, .09], [-1.3, -.95, .34]]);
  }
  function buildHead(frameMat) {
    var g = new T.Group(), core = new T.Group(); frameMat = frameMat || M.violet;
    var fr = aShape();
    var fg = new T.ExtrudeGeometry(fr, { depth: .9, bevelEnabled: true, bevelThickness: .12, bevelSize: .1, bevelSegments: 10, curveSegments: 32 }); fg.translate(0, 0, -.45);
    var F = mesh(fg, frameMat);
    var tri = [[0, .86, .32], [-.9, -.72, .16], [.9, -.72, .16]];
    core.add(mesh(ext(roundPoly(tri), .8, .04), M.dark));
    var plate = mesh(ext(roundPoly(tri), .06, .02), M.white, 0, -.01, .49); plate.scale.set(.9, .9, 1); core.add(plate);
    core.add(mesh(ext(roundPoly([[-.38, 0, .09], [.38, 0, .09], [.62, -.5, .12], [-.62, -.5, .12]]), .05, .02), M.dark, 0, 0, .58));
    var eyeG = new T.SphereGeometry(.085, 24, 16), eyes = new T.Group();
    [-.22, .22].forEach(function (x) { var e = mesh(eyeG, M.glow, x, -.25, 0); e.scale.set(1, 1.55, .45); eyes.add(e); });
    eyes.position.z = .64; core.add(eyes);
    var gC = new T.Group(), gM = new T.Group();
    [-.22, .22].forEach(function (x) { [gC, gM].forEach(function (gr, i) { var e = mesh(eyeG, i ? M.ghostM : M.ghostC, x, -.25, 0); e.scale.set(1, 1.55, .3); gr.add(e); }); });
    gC.position.z = gM.position.z = .63; gC.visible = gM.visible = false; core.add(gC, gM);
    var bar = mesh(new T.BoxGeometry(1.1, .035, .02), M.glow, 0, -.25, .65); bar.visible = false; core.add(bar);
    core.add(mesh(ext(roundPoly([[0, .5, .05], [-.16, .2, .05], [.16, .2, .05]]), .04, .015), M.glowV, 0, 0, .56));
    for (var i = 0; i < 3; i++) core.add(mesh(new T.BoxGeometry(.5 - i * .12, .035, .03), M.glowV, 0, -.45 + i * .22, -.45));
    var seam = new T.PointLight(0x8f88ff, 0, 6); seam.position.set(0, 0, .2); core.add(seam);
    g.add(F, core);
    return {
      g: g, eyes: eyes, seam: seam,
      open: function (a) { seam.intensity = 0; },
      lit: function (k) { eyes.scale.y = Math.max(.02, k); },
      glitch: function (t, seed) {                          // короткий белый сбой: строки развёртки и лёгкий сдвиг глаз
        var c = (t + seed) % 5.2, on = c > 4.98 && !reduce, n = Math.floor(t * 30);
        var rnd = function (k) { var x = Math.sin(n * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
        gC.visible = gM.visible = bar.visible = on;
        if (!on) { eyes.position.x = 0; eyes.scale.x = 1; return; }
        var dx = (rnd(1) - .5) * .07; eyes.position.x = dx; eyes.scale.x = .9 + rnd(3) * .3; eyes.scale.y *= .55 + rnd(4) * .5;
        gC.position.x = dx + .07; gM.position.x = dx - .11; gC.scale.y = gM.scale.y = .25 + rnd(7) * .3;
        bar.position.y = -.44 + rnd(8) * .4; bar.scale.set(.5 + rnd(9) * .5, .5, 1);
      }
    };
  }
  function buildBody() {
    var b = new T.Group();
    b.add(mesh(new T.CylinderGeometry(.14, .16, .34, 24), M.dark, 0, -.86, 0));
    b.add(mesh(new T.CapsuleGeometry(.5, .32, 12, 32), M.white, 0, -1.56, 0));
    b.add(mesh(ext(roundPoly([[-.26, .17, .08], [.26, .17, .08], [.26, -.17, .08], [-.26, -.17, .08]]), .05, .02), M.dark, 0, -1.5, .47));
    [-1, 1].forEach(function (m) {
      var c = mesh(new T.BoxGeometry(.05, .22, .03), M.glow, m * .055, -1.5, .515); c.rotation.z = m * .5; b.add(c);
      var arm = new T.Group(); arm.position.set(m * .66, -1.3, 0);
      arm.add(mesh(new T.CapsuleGeometry(.1, .36, 8, 20), M.white, 0, -.26, 0));
      arm.add(mesh(new T.SphereGeometry(.135, 24, 16), M.violet, 0, -.58, 0));
      arm.rotation.z = m * .16; b.add(arm); if (m > 0) b.userData.arm = arm;
      b.add(mesh(new T.CapsuleGeometry(.12, .2, 8, 20), M.white, m * .22, -2.2, 0));
      var f = mesh(new T.SphereGeometry(.17, 24, 16), M.violet, m * .22, -2.44, .05); f.scale.set(1.15, .6, 1.5); b.add(f);
    });
    return b;
  }
  function buildCoin() {
    var c = new T.Group(), disc = mesh(new T.CylinderGeometry(1.05, 1.05, .16, 128), M.metal); disc.rotation.x = Math.PI / 2; c.add(disc);
    c.add(mesh(new T.TorusGeometry(1.05, .085, 24, 128), M.rimM));
    var ag = new T.ExtrudeGeometry(aShape(), { depth: .05, bevelEnabled: false, curveSegments: 40 }); ag.translate(0, .08, 0);
    [-1, 1].forEach(function (side) {                       // гладкая выпуклая буква, без фасок
      var a = mesh(ag, M.white); a.scale.set(.47, .47, 1);
      if (side > 0) a.position.z = .082; else { a.rotation.y = Math.PI; a.position.z = -.082; }
      c.add(a);
    });
    return c;
  }

  if (lite) {
    M.glass = new T.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: .17, roughness: .05, clearcoat: 1, clearcoatRoughness: .03, envMapIntensity: 1.5, depthWrite: false });
    M.bubble = new T.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: .45, roughness: 0, envMapIntensity: 1.5, depthWrite: false });
  }

  /* ---------- сцена ---------- */
  function stage(canvas, fov, z, bg) {
    var r = new T.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, preserveDrawingBuffer: false });
    r.setPixelRatio(Math.min(devicePixelRatio || 1, lite ? 1.5 : 2));
    r.outputEncoding = T.sRGBEncoding; r.toneMapping = T.NoToneMapping;
    var sc = new T.Scene(), pm = new T.PMREMGenerator(r); if (bg != null) sc.background = new T.Color(bg);
    sc.environment = pm.fromScene(new T.RoomEnvironment(), .04).texture;
    var key = new T.DirectionalLight(0xffffff, .58); key.position.set(4, 6, 8); sc.add(key);
    var fill = new T.DirectionalLight(0xffffff, .2); fill.position.set(-5, 3, 7); sc.add(fill);
    sc.add(new T.HemisphereLight(0xffffff, 0x6c63ff, .26));
    var rim = new T.DirectionalLight(0x8f88ff, .6); rim.position.set(-6, 2, -4); sc.add(rim);
    var cam = new T.PerspectiveCamera(fov, 1, Math.max(1, z - 7), z + 14); cam.position.set(0, 0, z);   // узкий диапазон глубины: без полос и ряби
    function size() { var w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
    size(); if (window.ResizeObserver) new ResizeObserver(size).observe(canvas);
    var on = true; new IntersectionObserver(function (e) { on = e[0].isIntersecting; }).observe(canvas);
    return { r: r, sc: sc, cam: cam, size: size, visible: function () { return on; } };
  }
  function ease(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }
  function seg(x, a, b) { return ease((x - a) / (b - a)); }

  var c1 = document.getElementById('gl1'), c2 = document.getElementById('gl2');
  var S1, S2;
  try { S1 = stage(c1, 30, 10.2); S2 = stage(c2, 30, 19.6, 0xffffff); S2.cam.position.y = .3; } catch (e) { return; }
  document.documentElement.classList.add('gl');

  /* первый экран: голова-машина на постаменте */
  var h1 = buildHead(M.frameV), root1 = new T.Group();
  h1.g.position.y = .8; h1.g.scale.setScalar(1.12);
  root1.add(h1.g);
  var HY = -1.62;                                          // люк: отдельный объект заметно ниже головы
  root1.add(mesh(new T.CylinderGeometry(1.5, 1.62, .26, 96), M.dark, 0, HY - .13, 0));
  root1.add(mesh(new T.CylinderGeometry(1.66, 1.7, .1, 96), M.steel, 0, HY - .2, 0));
  var hole1 = mesh(new T.CircleGeometry(1.18, 72), M.dark, 0, HY + .002, 0); hole1.rotation.x = -Math.PI / 2; root1.add(hole1);
  var ring1 = mesh(new T.TorusGeometry(1.22, .035, 12, 96), M.glowV, 0, HY + .01, 0); ring1.rotation.x = Math.PI / 2; root1.add(ring1);
  root1.scale.setScalar(.8); root1.position.y = .22; S1.sc.add(root1);   // голова и люк меньше и ближе друг к другу

  /* капсула-инкубатор: стекло с преломлением, стальные пояса, свет снизу, пузырьки */
  var h2 = buildHead(), body = buildBody(), bot = new T.Group(), coin = buildCoin(), cap = new T.Group();
  bot.add(h2.g, body); bot.scale.setScalar(.82); coin.visible = false;
  cap.add(mesh(new T.CylinderGeometry(2.05, 2.05, 6, 96, 1, true), M.glass));
  cap.add(mesh(new T.CylinderGeometry(2.0, 2.0, 6, 64, 1, true), M.glassBack));
  [1, -1].forEach(function (sg) {
    cap.add(mesh(new T.CylinderGeometry(2.26, 2.26, .5, 96), M.white, 0, sg * 3.42, 0));
    cap.add(mesh(new T.CylinderGeometry(2.28, 2.28, .07, 96), M.rubber, 0, sg * 3.14, 0));
    cap.add(mesh(new T.CylinderGeometry(2.13, 2.13, .26, 96), M.steel, 0, sg * 2.98, 0));
    cap.add(mesh(new T.CylinderGeometry(2.3, 2.34, .16, 96), M.steel, 0, sg * 3.74, 0));
    for (var i = 0; i < 16; i++) { var an = i / 16 * Math.PI * 2; var bolt = mesh(new T.CylinderGeometry(.045, .045, .05, 10), M.rubber, Math.cos(an) * 2.14, sg * 2.98, Math.sin(an) * 2.14); bolt.rotation.set(Math.PI / 2, 0, -an + Math.PI / 2); cap.add(bolt); }
    cap.add(mesh(new T.CylinderGeometry(.62, .62, 4, 48), M.white, 0, sg * 5.8, 0));
  });
  var rg = mesh(new T.TorusGeometry(1.93, .05, 12, 96), M.glowV, 0, -2.8, 0); rg.rotation.x = Math.PI / 2; cap.add(rg);
  var floor = mesh(new T.CircleGeometry(1.98, 72), M.dark, 0, -2.84, 0); floor.rotation.x = -Math.PI / 2; cap.add(floor);
  var uplight = new T.PointLight(0x7b72ff, 2.2, 7); uplight.position.set(0, -2.5, .6); cap.add(uplight);
  cap.add(mesh(new T.CylinderGeometry(1.2, 1.9, 5.6, 48, 1, true), M.beam));
  for (var k = 0; k < 13; k++) {                                   // мерная шкала на стекле
    var an2 = -.62, tk = mesh(new T.BoxGeometry(k % 4 === 0 ? .34 : .18, .018, .01), M.tick, Math.sin(an2) * 2.09, -2.2 + k * .36, Math.cos(an2) * 2.09); tk.rotation.y = an2; cap.add(tk);
  }
  var bubbles = [];
  for (var bI = 0; bI < 16; bI++) {
    var rr = .035 + (bI * 37 % 10) / 10 * .05, bb = mesh(new T.SphereGeometry(rr, 14, 10), M.bubble);
    bb.userData = { a: bI * 2.4, r: .5 + (bI * 53 % 10) / 10 * 1.15, sp: .35 + (bI * 17 % 10) / 10 * .5, ph: bI * .61 }; bubbles.push(bb); cap.add(bb);
  }
  S2.sc.add(cap, bot, coin);

  /* статичный рендер для подвала (прозрачный фон) */
  (function () {
    var img = document.getElementById('botShot'); if (!img) return;
    var bg = S2.sc.background; S2.sc.background = null; S2.r.setClearColor(0x000000, 0);
    cap.visible = false; body.visible = false; h2.open(0); bot.position.set(0, -.17, 0); bot.rotation.y = -.35;   // в подвале только голова, без тела
    S2.r.setSize(640, 600, false); S2.cam.aspect = 640 / 600; var nr = S2.cam.near, fr2 = S2.cam.far; S2.cam.near = 1; S2.cam.far = 40; S2.cam.position.z = 6.2; S2.cam.position.y = 0; S2.cam.updateProjectionMatrix();
    S2.r.render(S2.sc, S2.cam);
    try { img.src = c2.toDataURL('image/png'); img.hidden = false; var fb = document.getElementById('botShotFb'); if (fb) fb.style.display = 'none'; } catch (e) {}
    cap.visible = true; body.visible = true; S2.sc.background = bg; S2.cam.near = nr; S2.cam.far = fr2; S2.cam.position.z = 19.6; S2.cam.position.y = .3; S2.size();
  })();

  /* ---------- взаимодействие ---------- */
  var mx = 0, my = 0, p = 0, hp = 0, ps = 0, hs = 0, hub = document.getElementById('hub'), pct = document.getElementById('pct'), pbar = document.getElementById('pbar'), pst = document.getElementById('pstage');
  addEventListener('pointermove', function (e) { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  function prog() {
    hp = Math.max(0, Math.min(1, scrollY / Math.max(420, innerHeight * .88)));
    if (!hub) return; var r = hub.getBoundingClientRect(), vh = innerHeight;
    p = Math.max(0, Math.min(1, (-r.top + vh * .35) / Math.max(1, r.height - vh * .6)));
    if (pct) { var n = Math.round(p * 100); pct.textContent = n < 10 ? '0' + n : n; }
    if (pbar) pbar.style.transform = 'scaleX(' + p + ')';
    if (pst) { var nm = p < .3 ? 'Загрузка' : p < .5 ? 'Инкубация' : p < .78 ? 'Акселерация' : 'Компания'; if (pst.textContent !== nm) pst.textContent = nm; }
  }
  addEventListener('scroll', prog, { passive: true }); prog(); ps = p; hs = hp;

  /* капсула сначала стоит по центру экрана (под люком), потом сдвигается на своё место слева */
  var stick = c2.parentElement, cards = hub ? hub.querySelector('.col') : null, dx = 0, lastK = -1;
  function measure() {
    dx = 0; lastK = -1; if (!stick) return;
    stick.style.transform = 'none';
    if (innerWidth > 860 && !reduce) { var b = stick.getBoundingClientRect(); dx = innerWidth / 2 - (b.left + b.width / 2); }
  }
  function slideTo(k) {
    k = k * k * (3 - 2 * k); if (Math.abs(k - lastK) < .0005) return; lastK = k;
    if (stick) stick.style.transform = dx ? 'translate3d(' + (dx * (1 - k)).toFixed(1) + 'px,0,0)' : 'none';
    if (cards) cards.style.opacity = dx ? k.toFixed(3) : '';
  }
  measure(); addEventListener('resize', measure);

  var t0 = performance.now(), last = t0, ry = 0, rx = 0, idle = 0, mxs = 0;
  function frame(now) {
    var t = (now - t0) / 1000, dt = Math.min(.05, (now - last) / 1000); last = now;
    var kS = reduce ? 1 : 1 - Math.pow(.03, dt);          // сглаживание прокрутки: без рывков от колеса мыши
    ps += (p - ps) * kS; hs += (hp - hs) * kS; mxs += (mx - mxs) * (reduce ? 1 : .06);
    if (S1.visible()) {
      var intro = t - 1.5, a, spin = 0, lit = 1;
      if (intro < 2.4) { a = 0; spin = (1 - seg(intro, 0, 2.0)) * Math.PI * 2; lit = seg(intro, 2.0, 2.4); }
      else { var c = (intro - 2.4) % 11; a = 0; spin = seg(c, 8.2, 10.2) * Math.PI * 2; lit = 1; }
      if (reduce) { a = 0; spin = 0; lit = 1; }
      if (window.__open != null) { a = window.__open; spin = .5; lit = 0; }
      var blink = (t % 4.3) > 4.18 ? .1 : 1;
      h1.open(a); h1.lit(lit * blink); if (lit > .9) h1.glitch(t, 0);
      ry += (mx * .55 - ry) * .06; rx += (my * .18 - rx) * .06;
      var sink = ease(hs);                                   // при скролле голова проваливается в постамент
      h1.g.rotation.y = ry * (1 - sink) + spin + sink * sink * Math.PI * 5;   // закручивается всё быстрее
      h1.g.rotation.x = rx * (1 - sink); h1.g.rotation.z = Math.sin(sink * Math.PI) * .25;
      h1.g.position.y = (.8 + Math.sin(t * 1.3) * .06) * (1 - sink) + (HY - .2) * sink;
      h1.g.scale.setScalar(Math.max(.001, 1.12 * (1 - .93 * sink)));
      ring1.material.emissiveIntensity = 2.2 + sink * 4; ring1.scale.setScalar(1 + .04 * Math.sin(t * 3) * (1 - sink));
      S1.r.render(S1.sc, S1.cam);
    }
    if (S2.visible()) {
      var q = seg(ps, .5, .94), flt = reduce ? 0 : Math.sin(t * 1.2) * .1;
      var ent = seg(ps, .07, .3);                             // робот выпадает из трубы в капсулу, когда она уже в кадре по центру
      slideTo(seg(ps, .31, .47));                             // после приземления капсула плавно уезжает влево, справа проявляются карточки
      var w = 1 - seg(q, 0, .35), th = q * Math.PI * 3;       // th: полтора оборота; на q=.5 голова ровно ребром к камере
      bot.position.y = (-.2 + ps * 1.5) * (1 - q) + .1 * q + flt + (1 - ent) * 4.6;
      bot.rotation.y = (Math.sin(ps * Math.PI * 2) * .55 + mxs * .25) * w + th;
      bot.rotation.z = Math.sin(t * .8) * .04 * w;
      var bk = seg(q, 0, .32); body.scale.setScalar(Math.max(.001, 1 - bk)); body.position.y = bk * .9;
      if (body.userData.arm) body.userData.arm.rotation.z = .16 + (reduce ? 0 : Math.max(0, Math.sin(t * 2.2)) * .9 * (1 - bk));
      h2.open(0); h2.lit(((t % 3.7) > 3.58 ? .1 : 1) * (1 - seg(q, .15, .42))); if (q < .1) h2.glitch(t, 1.7);
      h2.g.scale.z = 1 - .82 * seg(q, .2, .5);                 // голова сплющивается в диск
      h2.g.position.y = -.1 * seg(q, .1, .5);
      var swap = q >= .5; bot.visible = !swap; coin.visible = swap;
      var kI = seg(q, .9, 1); idle = kI > 0 ? idle + dt * .8 * kI : idle * (1 - Math.min(1, dt * 6));
      coin.position.y = .1 + flt; coin.rotation.y = th + idle; coin.rotation.x = Math.sin(t * .9) * .06 * kI;
      bot.scale.setScalar(.82 * (.22 + .78 * seg(ps, .08, .3)) * (1 + .08 * seg(q, .2, .5)));
      coin.scale.setScalar(1.0 + .28 * seg(q, .5, 1));
      rg.material.emissiveIntensity = 2.2 + Math.sin(t * 2) * .5 + q * 1.5; uplight.intensity = 2.2 + q * 2;
      for (var i2 = 0; i2 < bubbles.length; i2++) { var u = bubbles[i2].userData, yy = ((t * u.sp + u.ph * 6) % 5.6) - 2.8;
        bubbles[i2].position.set(Math.cos(u.a + t * .3) * u.r, yy, Math.sin(u.a + t * .3) * u.r * .8); }
      S2.r.render(S2.sc, S2.cam);
    }
    if (!window.__botReady) window.__botReady = 1;
    requestAnimationFrame(frame);
  }
  addEventListener('fth:open', function () { t0 = performance.now() - 1300; });   // сборка маскота начинается, когда шторка открылась
  started = true; requestAnimationFrame(frame);
})();
