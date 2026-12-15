// Версия 9, первый экран: красно-белый шнур, завязанный в узел. При прокрутке первого экрана узел распутывается в ровный шнур.
// Узел у каждого посетителя свой (случайное зерно при загрузке, нигде не хранится). Только canvas и WebGL: без сети, без хранилища, без вставки HTML.
import * as THREE from './vendor/three.module.min.js';

const hero = document.querySelector('.v9-hero'), stage = hero && hero.querySelector('.v9-knot'), canvas = stage && stage.querySelector('canvas');
if (canvas) main();

function main() {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const seed = crypto.getRandomValues(new Uint32Array(1))[0];
  const rand = (s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; })(seed);
  const hash = (i, j) => { let h = Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(seed, 144665) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296 * 2 - 1; };
  const vnoise = (x, k) => { const i = Math.floor(x), f = x - i, s = f * f * (3 - 2 * f); return hash(i, k) * (1 - s) + hash(i + 1, k) * s; };
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = t => t * t * (3 - 2 * t), lerp = (a, b, t) => a + (b - a) * t;

  // форма узла у этого посетителя: торический узел, поворот, место разреза и неровность шнура
  const [P, Q] = [[2, 3], [2, 3], [3, 4], [2, 5]][Math.floor(rand() * 4)];
  const spin = rand() * Math.PI * 2, tilt = (rand() - 0.5) * 0.7, wob = 0.18 + rand() * 0.22, phase = rand() * Math.PI * 2;

  // постоянные шнура и разметка кадра: объявлены до flat(), которая может сработать сразу
  const M = 820, R = 12, PITCH = 1.25, A = 0.135, RAD = 0.148;
  let lay, base, len = 1;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' }); }
  catch { return flat(); }
  if (!renderer.getContext()) return flat();
  stage.classList.add('v9-knot--on');
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1.6, 1, 80);
  cam.position.set(0, 0, 24);

  // мягкое окружение без внешних файлов: светлая комната из пары панелей
  { const room = new THREE.Scene(), box = new THREE.Mesh(new THREE.SphereGeometry(10, 24, 12), new THREE.MeshBasicMaterial({ color: 0xf2ece2, side: THREE.BackSide }));
    room.add(box);
    for (const [x, y, z, s, c] of [[-4, 6, 5, 6, 0xffffff], [6, 2, 3, 4, 0xfff2df], [0, -6, 2, 8, 0xd9cdb8]]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(s, s), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide })); p.position.set(x, y, z); p.lookAt(0, 0, 0); room.add(p); }
    const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(room, 0.04).texture; scene.environmentIntensity = 0.55; pm.dispose(); }
  scene.add(new THREE.HemisphereLight(0xffffff, 0xcbbca4, 0.9));
  const key = new THREE.DirectionalLight(0xfff1e2, 2.4); key.position.set(-7, 10, 14); key.castShadow = true;
  Object.assign(key.shadow.camera, { left: -16, right: 16, top: 10, bottom: -10, near: 1, far: 40 });
  key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.03; key.shadow.radius = 4;
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xdfe8ff, 0.5); fill.position.set(9, -3, 6); scene.add(fill);
  // тень шнура на бумаге за ним
  const paper = new THREE.Mesh(new THREE.PlaneGeometry(80, 40), new THREE.ShadowMaterial({ opacity: 0.11, color: 0x3b2a1a }));
  paper.position.z = -1.1; paper.receiveShadow = true; scene.add(paper);

  // фактура пряжи: косые волокна, карта нормалей рисуется здесь же
  const fiber = (() => {
    const W = 128, H = 64, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), img = x.createImageData(W, H), h = new Float32Array(W * H);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const u = i / W, v = j / H; h[j * W + i] = 0.6 * Math.sin((u * 5 + v * 3) * Math.PI * 2) + 0.25 * Math.sin((u * 23 + v * 7) * Math.PI * 2 + hash(i >> 3, j >> 3)) + 0.15 * hash(i, j); }
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const a = h[j * W + (i + 1) % W] - h[j * W + (i + W - 1) % W], b = h[((j + 1) % H) * W + i] - h[((j + H - 1) % H) * W + i], l = Math.hypot(a, b, 1.2), k = (j * W + i) * 4;
      img.data[k] = (-a / l * 0.5 + 0.5) * 255; img.data[k + 1] = (-b / l * 0.5 + 0.5) * 255; img.data[k + 2] = (1.2 / l * 0.5 + 0.5) * 255; img.data[k + 3] = 255; }
    x.putImageData(img, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.NoColorSpace; t.anisotropy = 4; return t;
  })();
  const yarn = (color, sheen) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.74, metalness: 0, sheen: 1, sheenColor: sheen, sheenRoughness: 0.55, normalMap: fiber, normalScale: new THREE.Vector2(0.7, 0.7) });

  // геометрия: осевая линия -> две пряди, скрученные вокруг неё; трубки строим сами, в готовые буферы
  const C = new Float32Array((M + 1) * 3);
  const strand = (mat, k) => {
    const g = new THREE.BufferGeometry(), n = (M + 1) * (R + 1);
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage));
    const uv = new Float32Array(n * 2); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    const idx = new Uint32Array(M * R * 6); let q = 0;
    for (let i = 0; i < M; i++) for (let j = 0; j < R; j++) { const a = i * (R + 1) + j, b = a + R + 1; idx.set([a, b, a + 1, b, b + 1, a + 1], q); q += 6; }
    g.setIndex(new THREE.BufferAttribute(idx, 1));
    const mesh = new THREE.Mesh(g, mat); mesh.castShadow = true; mesh.frustumCulled = false; mesh.userData.k = k; scene.add(mesh); return mesh;
  };
  const strands = [strand(yarn(0xc4141f, 0xff6a5e), 0), strand(yarn(0xf3eee5, 0xffffff), 1)];

  // разметка сцены под размер экрана: где узел, где концы шнура, где ляжет ровный шнур
  const layout = () => {
    const w = stage.clientWidth, h = stage.clientHeight, a = w / Math.max(1, h), hh = Math.tan(THREE.MathUtils.degToRad(15)) * cam.position.z, hw = hh * a;
    const wide = a >= 1.05;
    lay = frame(hw, hh, wide);
    base = knotPoints(); len = arc(base);
  };
  // кадр: на широком экране узел справа от текста, на узком — под текстом; шнур входит снизу и уходит вправо, мимо текста
  function frame(hw, hh, wide) {
    return wide ? { kx: hw * 0.45, ky: hh * 0.04, s: Math.min(1.75, hw / 5.6), xl: hw * 0.08, yl: -hh * 1.35, yr: -hh * 0.3, ys: -hh * 0.93, th: 1, hw }
                : { kx: hw * 0.42, ky: -hh * 0.6, s: Math.min(0.6, hw / 5.6), xl: -hw * 0.5, yl: -hh * 1.5, yr: -hh * 0.82, ys: -hh * 0.92, th: 0.62, hw };
  }
  // контрольные точки завязанного шнура: левый конец, узел, правый конец
  function knotPoints() {
    const pts = [], L = lay.hw + 6, K = new THREE.Vector3(lay.kx, lay.ky, 0), sep = 1.2;
    const raw = s => { const t = s * Math.PI * 2 + phase, r = Math.cos(Q * t) + 1.7; const v = new THREE.Vector3(r * Math.cos(P * t), r * Math.sin(P * t), -Math.sin(Q * t) * 1.35);
      v.applyAxisAngle(new THREE.Vector3(0, 0, 1), spin).applyAxisAngle(new THREE.Vector3(1, 0, 0), tilt);
      v.add(new THREE.Vector3(vnoise(s * 7, 1), vnoise(s * 7, 2), vnoise(s * 7, 3)).multiplyScalar(wob)); return v; };
    let low = 0, ly = Infinity; for (let i = 0; i < 360; i++) { const y = raw(i / 360).y; if (y < ly) { ly = y; low = i / 360; } }
    const local = s => { const v = raw((s + low) % 1); v.x += (s - 0.5) * sep; return v.multiplyScalar(lay.s).add(K); };
    const k0 = local(0), k1 = local(1), lead = (from, to, n, out) => { for (let i = 0; i < n; i++) { const t = i / n, e = t * t * (3 - 2 * t); out.push(new THREE.Vector3(lerp(from.x, to.x, t), lerp(from.y, to.y, e), lerp(from.z, to.z, e))); } };
    lead(new THREE.Vector3(lay.xl, lay.yl, 0), k0, 40, pts);
    for (let i = 0; i <= 220; i++) pts.push(local(i / 220));
    const tail = []; lead(k1, new THREE.Vector3(L, lay.yr, 0), 40, tail); pts.push(...tail.slice(1), new THREE.Vector3(L, lay.yr, 0));
    return new THREE.CatmullRomCurve3(pts, false, 'centripetal').getSpacedPoints(M);
  }
  const arc = pts => { let s = 0; for (let i = 1; i < pts.length; i++) s += pts[i].distanceTo(pts[i - 1]); return s; };

  // осевая линия при распутывании p: сначала выпрямляются концы, последним отпускает середина узла
  const tmp = new THREE.Vector3(), rot = new THREE.Quaternion(), yAxis = new THREE.Vector3(0, 1, 0), K = new THREE.Vector3();
  function center(p, t) {
    const L = len / 2, ang = calm ? 0 : Math.sin(t * 0.00042) * 0.22 + Math.sin(t * 0.00027) * 0.1;
    K.set(lay.kx, lay.ky, 0);
    for (let i = 0; i <= M; i++) {
      const u = i / M, f = 1 - Math.abs(2 * u - 1), w = ease(clamp((p - 0.42 * f) / 0.58));
      tmp.copy(base[i]);
      // узел чуть дышит, пока не распутан
      if (ang) { rot.setFromAxisAngle(yAxis, ang * (1 - w) * f); tmp.sub(K).applyQuaternion(rot).add(K); }
      const sx = lerp(-L, L, u) * 0.92, lift = Math.sin(Math.PI * w) * 0.9 * f;
      C[i * 3] = lerp(tmp.x, sx, w); C[i * 3 + 1] = lerp(tmp.y, lay.ys, w); C[i * 3 + 2] = lerp(tmp.z, 0, w) + lift;
    }
  }
  // параллельный перенос рамки вдоль линии: без перекрутов на прямых участках
  const T = new Float32Array((M + 1) * 3), N = new Float32Array((M + 1) * 3), B = new Float32Array((M + 1) * 3);
  function frames(src, Tt, Nn, Bb) {
    for (let i = 0; i <= M; i++) { const a = Math.max(0, i - 1) * 3, b = Math.min(M, i + 1) * 3; let x = src[b] - src[a], y = src[b + 1] - src[a + 1], z = src[b + 2] - src[a + 2], l = Math.hypot(x, y, z) || 1; Tt[i * 3] = x / l; Tt[i * 3 + 1] = y / l; Tt[i * 3 + 2] = z / l; }
    let nx = 0, ny = 0, nz = 1;
    for (let i = 0; i <= M; i++) { const o = i * 3, tx = Tt[o], ty = Tt[o + 1], tz = Tt[o + 2], d = nx * tx + ny * ty + nz * tz; nx -= tx * d; ny -= ty * d; nz -= tz * d; let l = Math.hypot(nx, ny, nz);
      if (l < 1e-5) { nx = -ty; ny = tx; nz = 0; l = Math.hypot(nx, ny) || 1; } nx /= l; ny /= l; nz /= l;
      Nn[o] = nx; Nn[o + 1] = ny; Nn[o + 2] = nz; Bb[o] = ty * nz - tz * ny; Bb[o + 1] = tz * nx - tx * nz; Bb[o + 2] = tx * ny - ty * nx; }
  }
  const S = new Float32Array((M + 1) * 3), sT = new Float32Array((M + 1) * 3), sN = new Float32Array((M + 1) * 3), sB = new Float32Array((M + 1) * 3);
  function build(p, t) {
    center(p, t); frames(C, T, N, B);
    const step = len / M;
    for (const mesh of strands) {
      const k = mesh.userData.k, pos = mesh.geometry.attributes.position.array, nor = mesh.geometry.attributes.normal.array, uv = mesh.geometry.attributes.uv.array;
      for (let i = 0; i <= M; i++) { const o = i * 3, th = (i * step) / (PITCH * lay.th) * Math.PI * 2 + k * Math.PI, c = Math.cos(th) * A * lay.th, s = Math.sin(th) * A * lay.th;
        S[o] = C[o] + N[o] * c + B[o] * s; S[o + 1] = C[o + 1] + N[o + 1] * c + B[o + 1] * s; S[o + 2] = C[o + 2] + N[o + 2] * c + B[o + 2] * s; }
      frames(S, sT, sN, sB);
      for (let i = 0; i <= M; i++) { const o = i * 3;
        for (let j = 0; j <= R; j++) { const ph = j / R * Math.PI * 2, c = Math.cos(ph), s = Math.sin(ph), v = (i * (R + 1) + j), q = v * 3;
          const nx = sN[o] * c + sB[o] * s, ny = sN[o + 1] * c + sB[o + 1] * s, nz = sN[o + 2] * c + sB[o + 2] * s;
          nor[q] = nx; nor[q + 1] = ny; nor[q + 2] = nz; const rr = RAD * lay.th; pos[q] = S[o] + nx * rr; pos[q + 1] = S[o + 1] + ny * rr; pos[q + 2] = S[o + 2] + nz * rr;
          uv[v * 2] = (i * step) / 0.55; uv[v * 2 + 1] = j / R; } }
      mesh.geometry.attributes.position.needsUpdate = mesh.geometry.attributes.normal.needsUpdate = mesh.geometry.attributes.uv.needsUpdate = true;
    }
  }

  // размер, прокрутка, указатель
  const size = () => { const w = stage.clientWidth, h = stage.clientHeight; renderer.setPixelRatio(Math.min(devicePixelRatio, w < 700 ? 1.5 : 2)); renderer.setSize(w, h, false); cam.aspect = w / Math.max(1, h); cam.updateProjectionMatrix(); layout(); dirty = true; };
  // на телефоне сцена не закрепляется: узел распутывается, пока первый экран уходит вверх
  const goal = () => { if (calm) return 0; const r = hero.getBoundingClientRect(), run = r.height - stage.clientHeight; return run > 40 ? clamp(-r.top / run) : clamp(-r.top / r.height); };
  let p = goal(), want = p, dirty = true, on = true, px = 0, py = 0, mx = 0, my = 0;
  new ResizeObserver(size).observe(stage);
  addEventListener('scroll', () => { want = goal(); }, { passive: true });
  if (!calm && matchMedia('(pointer: fine)').matches) addEventListener('pointermove', e => { mx = (e.clientX / innerWidth - 0.5); my = (e.clientY / innerHeight - 0.5); }, { passive: true });
  new IntersectionObserver(e => { on = e[0].isIntersecting; if (on) tick(performance.now()); }).observe(stage);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(performance.now()); });
  size();

  let raf = 0;
  function tick(now) {
    cancelAnimationFrame(raf);
    if (!on || document.hidden) return;
    const dp = want - p; p += Math.abs(dp) < 0.0005 ? dp : dp * 0.14;
    px += (mx - px) * 0.05; py += (my - py) * 0.05;
    cam.position.x = px * 1.2; cam.position.y = -py * 0.8; cam.lookAt(0, 0, 0);
    const idle = !calm && p < 0.995;
    if (idle || dirty || Math.abs(dp) > 0) { build(p, now); dirty = false; }
    renderer.render(scene, cam);
    if (!calm) raf = requestAnimationFrame(tick);
  }
  tick(performance.now());

  // без WebGL: тот же узел плоским рисунком на canvas
  function flat() {
    stage.classList.add('v9-knot--flat');
    const draw = () => {
      const w = stage.clientWidth, h = stage.clientHeight, d = Math.min(devicePixelRatio, 2); canvas.width = w * d; canvas.height = h * d;
      const x = canvas.getContext('2d'); if (!x) return; x.scale(d, d);
      // та же разметка, что у 3D: половина высоты кадра на глубине шнура = tg(15°) * 24
      const hh = 6.43, hw = hh * w / h, sc = h / (2 * hh);
      lay = frame(hw, hh, w / h >= 1.05);
      const pts = knotPoints(); const P2 = v => [w / 2 + v.x * sc, h / 2 - v.y * sc];
      x.lineCap = x.lineJoin = 'round';
      for (const [col, wd, dash] of [['rgba(59,42,26,0.12)', 10, []], ['#d8232c', 7, []], ['#f3eee5', 3.5, [7, 9]]]) { x.beginPath(); x.strokeStyle = col; x.lineWidth = wd; x.setLineDash(dash);
        pts.forEach((v, i) => { const [a, b] = P2(v); const o = col.startsWith('rgba') ? 6 : 0; i ? x.lineTo(a + o, b + o) : x.moveTo(a + o, b + o); }); x.stroke(); }
    };
    new ResizeObserver(draw).observe(stage);
  }
}
